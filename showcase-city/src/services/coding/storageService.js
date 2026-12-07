import { DEFAULT_CF_THRESHOLDS } from './platformRegistry.js';
import codingSnapshots from '../../data/codingSnapshots.json';

const STORAGE_KEY = 'shvr_coding_tracker_v1';

export function isOwnerAdminMode() {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  const isLocal = host === 'localhost' || host === '127.0.0.1';
  if (!isLocal) return false;
  try {
    return new URLSearchParams(window.location.search).get('admin') === '1';
  } catch {
    return false;
  }
}

export function buildSeedStateFromSnapshot() {
  const platformMeta = {};
  const syncedRecords = {};
  const manualRecords = {};

  const snapshotPlatforms = codingSnapshots?.platforms || {};
  for (const [platformId, pData] of Object.entries(snapshotPlatforms)) {
    if (!pData) continue;
    syncedRecords[platformId] = Array.isArray(pData.records) ? pData.records : [];
    platformMeta[platformId] = {
      status: pData.status || 'connected',
      lastSuccessfulSync: pData.lastSuccessfulSync || codingSnapshots.generatedAt || null,
      lastAttemptedSync: pData.lastSuccessfulSync || codingSnapshots.generatedAt || null,
      error: null,
      profileMeta: pData.profileMeta || null,
    };
  }

  const snapshotManual = codingSnapshots?.manualRecords || {};
  for (const [platformId, recs] of Object.entries(snapshotManual)) {
    if (Array.isArray(recs) && recs.length > 0) {
      manualRecords[platformId] = recs;
    }
  }

  return {
    version: 1,
    snapshotGeneratedAt: codingSnapshots?.generatedAt || null,
    platformMeta,
    syncedRecords,
    manualRecords,
    confirmedMatches: [],
    settings: {
      cfThresholds: { ...DEFAULT_CF_THRESHOLDS },
    },
  };
}

export function loadTrackerState() {
  const seed = buildSeedStateFromSnapshot();
  const admin = isOwnerAdminMode();

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return seed;

    const mergedMeta = { ...seed.platformMeta };
    const mergedSynced = { ...seed.syncedRecords };

    // Keep live browser-synced records only if newer than the committed snapshot
    for (const [pid, meta] of Object.entries(parsed.platformMeta || {})) {
      const seedTs = seed.platformMeta[pid]?.lastSuccessfulSync
        ? Date.parse(seed.platformMeta[pid].lastSuccessfulSync)
        : 0;
      const localTs = meta?.lastSuccessfulSync ? Date.parse(meta.lastSuccessfulSync) : 0;
      if (localTs > seedTs && Array.isArray(parsed.syncedRecords?.[pid])) {
        mergedMeta[pid] = meta;
        mergedSynced[pid] = parsed.syncedRecords[pid];
      }
    }

    const mergedManual = { ...seed.manualRecords };
    if (admin && parsed.manualRecords && typeof parsed.manualRecords === 'object') {
      for (const [pid, recs] of Object.entries(parsed.manualRecords)) {
        if (Array.isArray(recs) && recs.length > 0) {
          mergedManual[pid] = recs;
        }
      }
    }

    return {
      version: 1,
      snapshotGeneratedAt: seed.snapshotGeneratedAt,
      platformMeta: mergedMeta,
      syncedRecords: mergedSynced,
      // Public visitors always see the committed owner manualRecords; local admin can stage non-empty edits
      manualRecords: mergedManual,
      confirmedMatches: admin && Array.isArray(parsed.confirmedMatches) ? parsed.confirmedMatches : seed.confirmedMatches,
      settings: {
        cfThresholds: {
          ...DEFAULT_CF_THRESHOLDS,
          ...(parsed.settings?.cfThresholds || {}),
        },
      },
    };
  } catch {
    return seed;
  }
}

export function saveTrackerState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearTrackerCache() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return buildSeedStateFromSnapshot();
}

export function exportSnapshotJson(state) {
  const payload = {
    generatedAt: new Date().toISOString(),
    platforms: { ...(codingSnapshots?.platforms || {}) },
    manualRecords: state.manualRecords || {},
  };
  const blob = new Blob([`${JSON.stringify(payload, null, 2)}\n`], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'codingSnapshots.json';
  a.click();
  URL.revokeObjectURL(url);
}
