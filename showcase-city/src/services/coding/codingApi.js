import { PLATFORMS, PLATFORM_MAP } from './platformRegistry.js';
import {
  normalizeDifficulty,
  normalizeUrl,
  sanitizeText,
  makeRecordKey,
} from './deduplicationService.js';
import { fetchCodeforcesData } from './platforms/codeforces.js';
import { fetchLeetCodeData } from './platforms/leetcode.js';
import { fetchCodeChefData } from './platforms/codechef.js';
import { fetchSmartInterviewsHiveData } from './platforms/smartInterviewsHive.js';
import { fetchHackerRankData } from './platforms/hackerrank.js';

const ADAPTERS = {
  codeforces: fetchCodeforcesData,
  leetcode: fetchLeetCodeData,
  codechef: fetchCodeChefData,
  smart_interviews_hive: fetchSmartInterviewsHiveData,
  hackerrank: fetchHackerRankData,
};

async function withBackoff(fn, maxRetries = 1) {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      if (
        attempt >= maxRetries ||
        err?.code === 'MANUAL_IMPORT_ONLY' ||
        err?.code === 'CORS_OR_UNAVAILABLE' ||
        err?.code === 'RATE_LIMITED'
      ) {
        throw err;
      }
      attempt += 1;
      await new Promise((r) => setTimeout(r, 600 * attempt));
    }
  }
}

let activeRefreshPromise = null;

export async function syncSinglePlatform(platformId, currentState) {
  const platform = PLATFORM_MAP[platformId];
  const adapter = ADAPTERS[platformId];
  if (!platform || !adapter) {
    return { platformId, ok: false, statePatch: null, error: 'Unknown platform' };
  }

  const attemptedAt = new Date().toISOString();
  const prevMeta = currentState.platformMeta?.[platformId] || {};

  try {
    const result = await withBackoff(() =>
      adapter(platform.username, currentState.settings?.cfThresholds)
    );

    const incoming = Array.isArray(result.records) ? result.records : [];
    const nextSynced =
      incoming.length > 0
        ? incoming
        : Array.isArray(currentState.syncedRecords?.[platformId])
        ? currentState.syncedRecords[platformId]
        : [];
    const completedAt = new Date().toISOString();

    return {
      platformId,
      ok: true,
      completedAt,
      syncedRecords: nextSynced,
      platformMeta: {
        ...prevMeta,
        status: 'connected',
        lastSuccessfulSync: completedAt,
        lastAttemptedSync: attemptedAt,
        error: null,
        profileMeta: result.profileMeta || (result.counts ? { aggregateCounts: result.counts } : prevMeta.profileMeta || null),
      },
    };
  } catch (err) {
    const hasCachedData =
      (currentState.syncedRecords?.[platformId]?.length || 0) > 0 ||
      (currentState.manualRecords?.[platformId]?.length || 0) > 0 ||
      (prevMeta.profileMeta?.totalReportedSolved || 0) > 0;

    let status = 'failed';
    if (hasCachedData && (err?.code === 'MANUAL_IMPORT_ONLY' || err?.code === 'CORS_OR_UNAVAILABLE')) {
      status = 'connected';
    } else if (err?.code === 'RATE_LIMITED') {
      status = 'rate_limited';
    } else if (err?.code === 'MANUAL_IMPORT_ONLY' || err?.code === 'CORS_OR_UNAVAILABLE') {
      status = 'manual_import_available';
    }

    return {
      platformId,
      ok: false,
      error: err?.message || 'Synchronization failed',
      // Preserve previously cached syncedRecords & lastSuccessfulSync!
      platformMeta: {
        ...prevMeta,
        status,
        lastAttemptedSync: attemptedAt,
        error: hasCachedData ? null : err?.message || 'Synchronization failed',
      },
    };
  }
}

export async function refreshAllPlatforms(currentState, onProgress) {
  if (activeRefreshPromise) {
    return activeRefreshPromise;
  }

  activeRefreshPromise = (async () => {
    const results = await Promise.allSettled(
      PLATFORMS.map(async (platform) => {
        onProgress?.(platform.id, 'syncing');
        const res = await syncSinglePlatform(platform.id, currentState);
        onProgress?.(platform.id, res.ok ? 'connected' : res.platformMeta?.status || 'failed');
        return res;
      })
    );

    const nextSyncedRecords = { ...(currentState.syncedRecords || {}) };
    const nextPlatformMeta = { ...(currentState.platformMeta || {}) };
    const succeededIds = [];
    const failedIds = [];

    for (const settled of results) {
      if (settled.status !== 'fulfilled' || !settled.value) continue;
      const res = settled.value;
      if (res.ok) {
        succeededIds.push(res.platformId);
        nextSyncedRecords[res.platformId] = res.syncedRecords;
        nextPlatformMeta[res.platformId] = res.platformMeta;
      } else {
        failedIds.push(res.platformId);
        nextPlatformMeta[res.platformId] = res.platformMeta;
      }
    }

    const nextState = {
      ...currentState,
      syncedRecords: nextSyncedRecords,
      platformMeta: nextPlatformMeta,
    };

    const outcome =
      succeededIds.length === 0
        ? 'failed'
        : failedIds.length === 0
        ? 'success'
        : 'partial';

    return {
      nextState,
      succeededIds,
      failedIds,
      outcome,
      completedAt: succeededIds.length > 0 ? new Date().toISOString() : null,
    };
  })();

  try {
    return await activeRefreshPromise;
  } finally {
    activeRefreshPromise = null;
  }
}

export async function syncAllPlatforms(currentState, onProgress) {
  const { nextState } = await refreshAllPlatforms(currentState, onProgress);
  return nextState;
}

function parseCsvRows(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const splitLine = (line) => {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };

  const headers = splitLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  return lines.slice(1).map((line) => {
    const cols = splitLine(line);
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] ?? '';
    });
    return obj;
  });
}

export function parseManualImport(fileText, fileName, platformId, existingRecords = []) {
  const platform = PLATFORM_MAP[platformId];
  if (!platform) {
    return { accepted: [], rejected: [], duplicates: [], error: 'Unknown platform selected.' };
  }

  const lowerName = String(fileName || '').toLowerCase();
  let rawRows;

  try {
    if (lowerName.endsWith('.json') || fileText.trim().startsWith('[') || fileText.trim().startsWith('{')) {
      const parsed = JSON.parse(fileText);
      rawRows = Array.isArray(parsed) ? parsed : Array.isArray(parsed.problems) ? parsed.problems : [];
    } else if (lowerName.endsWith('.csv')) {
      rawRows = parseCsvRows(fileText);
    } else {
      return {
        accepted: [],
        rejected: [],
        duplicates: [],
        error: 'Unsupported file format. Please upload a .csv or .json file.',
      };
    }
  } catch {
    return {
      accepted: [],
      rejected: [],
      duplicates: [],
      error: 'Malformed CSV or JSON file. Could not parse records.',
    };
  }

  const existingKeys = new Set(existingRecords.map((r) => makeRecordKey(r)));
  const seenInUpload = new Set();

  const accepted = [];
  const rejected = [];
  const duplicates = [];

  for (let i = 0; i < rawRows.length; i += 1) {
    const row = rawRows[i];
    if (!row || typeof row !== 'object') {
      rejected.push({ row: i + 1, reason: 'Invalid row structure' });
      continue;
    }

    const problemId = sanitizeText(row.problemId || row.problemid || row.id || row.slug || row.code, 80);
    const problemName = sanitizeText(
      row.problemName || row.problemname || row.name || row.title || problemId,
      140
    );

    if (!problemId && !problemName) {
      rejected.push({ row: i + 1, reason: 'Missing problemId and problemName' });
      continue;
    }

    const finalId = problemId || problemName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const problemUrl = normalizeUrl(row.problemUrl || row.problemurl || row.url || row.link || '');
    const difficulty = normalizeDifficulty(row.difficulty || row.level);

    let solvedAt = null;
    const rawDate = row.solvedAt || row.solvedat || row.date || row.timestamp;
    if (rawDate) {
      const d = new Date(rawDate);
      if (!Number.isNaN(d.getTime())) {
        solvedAt = d.toISOString();
      }
    }

    const record = {
      platform: platformId,
      username: platform.username,
      problemId: finalId,
      problemName,
      problemUrl,
      difficulty,
      difficultyEstimated: false,
      solvedAt,
      source: 'manual_import',
      verified: false,
    };

    const key = makeRecordKey(record);
    if (existingKeys.has(key) || seenInUpload.has(key)) {
      duplicates.push(record);
      continue;
    }

    seenInUpload.add(key);
    accepted.push(record);
  }

  return {
    accepted,
    rejected,
    duplicates,
    error: null,
  };
}
