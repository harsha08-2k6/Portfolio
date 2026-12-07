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

const MAX_CONCURRENT_REQUESTS = 2;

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

export async function syncSinglePlatform(platformId, currentState) {
  const platform = PLATFORM_MAP[platformId];
  const adapter = ADAPTERS[platformId];
  if (!platform || !adapter) return currentState;

  const attemptedAt = new Date().toISOString();
  const prevMeta = currentState.platformMeta?.[platformId] || {};

  try {
    const result = await withBackoff(() =>
      adapter(platform.username, currentState.settings?.cfThresholds)
    );

    const nextSynced = Array.isArray(result.records) ? result.records : [];
    return {
      ...currentState,
      syncedRecords: {
        ...currentState.syncedRecords,
        [platformId]: nextSynced,
      },
      platformMeta: {
        ...currentState.platformMeta,
        [platformId]: {
          ...prevMeta,
          status: 'connected',
          lastSuccessfulSync: attemptedAt,
          lastAttemptedSync: attemptedAt,
          error: null,
          profileMeta: result.profileMeta || null,
        },
      },
    };
  } catch (err) {
    const hasCachedData =
      (currentState.syncedRecords?.[platformId]?.length || 0) > 0 ||
      (currentState.manualRecords?.[platformId]?.length || 0) > 0 ||
      (prevMeta.profileMeta?.totalReportedSolved || 0) > 0;
    let status = 'failed';
    if (hasCachedData && (err?.code === 'MANUAL_IMPORT_ONLY' || err?.code === 'CORS_OR_UNAVAILABLE')) {
      // Preserve verified snapshot status
      status = 'connected';
    } else if (err?.code === 'RATE_LIMITED') {
      status = 'rate_limited';
    } else if (err?.code === 'MANUAL_IMPORT_ONLY' || err?.code === 'CORS_OR_UNAVAILABLE') {
      status = 'manual_import_available';
    }

    // Preserve previously cached syncedRecords & lastSuccessfulSync!
    return {
      ...currentState,
      platformMeta: {
        ...currentState.platformMeta,
        [platformId]: {
          ...prevMeta,
          status,
          lastAttemptedSync: attemptedAt,
          error: hasCachedData ? null : err?.message || 'Synchronization failed',
        },
      },
    };
  }
}

export async function syncAllPlatforms(currentState, onProgress) {
  let nextState = currentState;
  const queue = [...PLATFORMS];

  const worker = async () => {
    while (queue.length > 0) {
      const platform = queue.shift();
      if (!platform) break;
      onProgress?.(platform.id, 'syncing');
      nextState = await syncSinglePlatform(platform.id, nextState);
      onProgress?.(platform.id, nextState.platformMeta?.[platform.id]?.status || 'done');
    }
  };

  const workers = Array.from(
    { length: Math.min(MAX_CONCURRENT_REQUESTS, PLATFORMS.length) },
    () => worker()
  );
  await Promise.all(workers);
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
