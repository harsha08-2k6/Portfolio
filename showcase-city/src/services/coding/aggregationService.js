import { PLATFORMS } from './platformRegistry.js';
import { deduplicateRecords } from './deduplicationService.js';

const STALE_AFTER_MS = 60 * 60 * 1000; // 1 hour

export function aggregateCodingState(state) {
  const nowMs = Date.now();
  const allRecords = [];

  for (const p of PLATFORMS) {
    const synced = Array.isArray(state.syncedRecords?.[p.id]) ? state.syncedRecords[p.id] : [];
    const manual = Array.isArray(state.manualRecords?.[p.id]) ? state.manualRecords[p.id] : [];
    allRecords.push(...synced, ...manual);
  }

  const { totalPlatformSolves, uniqueProblems, uncertainMatches } = deduplicateRecords(
    allRecords,
    state.confirmedMatches || []
  );

  let easy = 0;
  let medium = 0;
  let hard = 0;
  let unknown = 0;
  let hasEstimatedDifficulty = false;

  for (const prob of uniqueProblems) {
    if (prob.difficulty === 'Easy') easy += 1;
    else if (prob.difficulty === 'Medium') medium += 1;
    else if (prob.difficulty === 'Hard') hard += 1;
    else unknown += 1;
    if (prob.difficultyEstimated) hasEstimatedDifficulty = true;
  }

  // Per-platform breakdown (and reconcile aggregate-only reported totals into Unknown)
  let extraAggregateUnknown = 0;
  const platformRows = PLATFORMS.map((platform) => {
    const synced = Array.isArray(state.syncedRecords?.[platform.id])
      ? state.syncedRecords[platform.id]
      : [];
    const manual = Array.isArray(state.manualRecords?.[platform.id])
      ? state.manualRecords[platform.id]
      : [];
    const combined = [...synced, ...manual];

    // Deduplicate within this platform
    const { uniqueProblems: platformUnique } = deduplicateRecords(combined, []);
    const meta = state.platformMeta?.[platform.id] || {};
    const reportedTotal = meta.profileMeta?.totalReportedSolved || 0;
    const effectiveTotal = Math.max(platformUnique.length, reportedTotal);
    const extraForPlatform = Math.max(0, reportedTotal - platformUnique.length);
    extraAggregateUnknown += extraForPlatform;

    let pEasy = 0;
    let pMedium = 0;
    let pHard = 0;
    let pUnknown = extraForPlatform;
    for (const r of platformUnique) {
      if (r.difficulty === 'Easy') pEasy += 1;
      else if (r.difficulty === 'Medium') pMedium += 1;
      else if (r.difficulty === 'Hard') pHard += 1;
      else pUnknown += 1;
    }

    const lastSuccessMs = meta.lastSuccessfulSync ? Date.parse(meta.lastSuccessfulSync) : 0;
    const isStale = lastSuccessMs > 0 && nowMs - lastSuccessMs > STALE_AFTER_MS;

    let status = meta.status || 'connected';
    if (effectiveTotal === 0 && !meta.lastSuccessfulSync) {
      status = 'not_connected';
    } else if (status === 'connected' && isStale) {
      status = 'stale';
    } else if (effectiveTotal > 0 && (status === 'manual_imported' || status === 'manual_import_available')) {
      status = 'connected';
    }

    const sourceLabel = effectiveTotal > 0 ? 'Profile Synced' : 'Pending Sync';

    return {
      ...platform,
      status,
      isStale,
      solvedCount: effectiveTotal > 0 ? effectiveTotal : null,
      easy: effectiveTotal > 0 ? pEasy : null,
      medium: effectiveTotal > 0 ? pMedium : null,
      hard: effectiveTotal > 0 ? pHard : null,
      unknown: effectiveTotal > 0 ? pUnknown : null,
      manualCount: manual.length,
      syncedCount: synced.length,
      lastSuccessfulSync: meta.lastSuccessfulSync || null,
      lastAttemptedSync: meta.lastAttemptedSync || null,
      error: meta.error || null,
      profileMeta: meta.profileMeta || null,
      sourceLabel,
    };
  });

  unknown += extraAggregateUnknown;
  const totalUniqueSolved = uniqueProblems.length + extraAggregateUnknown;
  const hasAnyData = totalUniqueSolved > 0;

  // Historical activity (only from records with real solvedAt timestamps)
  const datedRecords = uniqueProblems.filter((r) => Boolean(r.solvedAt));
  const dailyCounts = new Map();
  const monthlyCounts = new Map();

  for (const r of datedRecords) {
    const d = new Date(r.solvedAt);
    if (Number.isNaN(d.getTime())) continue;
    const dayKey = d.toISOString().slice(0, 10);
    const monthKey = d.toISOString().slice(0, 7);
    dailyCounts.set(dayKey, (dailyCounts.get(dayKey) || 0) + 1);
    monthlyCounts.set(monthKey, (monthlyCounts.get(monthKey) || 0) + 1);
  }

  const recentProblems = [...datedRecords]
    .sort((a, b) => Date.parse(b.solvedAt) - Date.parse(a.solvedAt))
    .slice(0, 8);

  const lastSuccessfulSync = platformRows
    .map((r) => r.lastSuccessfulSync)
    .filter(Boolean)
    .sort()
    .pop() || null;

  const anyStale = platformRows.some((r) => r.isStale);
  const connectedCount = platformRows.filter(
    (r) => r.status === 'connected' || r.status === 'stale' || r.status === 'manual_imported'
  ).length;

  return {
    hasAnyData,
    uniqueProblems,
    totalUniqueSolved: hasAnyData ? totalUniqueSolved : null,
    totalPlatformSolves: hasAnyData ? totalPlatformSolves + extraAggregateUnknown : null,
    easy: hasAnyData ? easy : null,
    medium: hasAnyData ? medium : null,
    hard: hasAnyData ? hard : null,
    unknown: hasAnyData ? unknown : null,
    hasEstimatedDifficulty,
    uncertainMatches,
    platformRows,
    connectedCount,
    totalPlatforms: PLATFORMS.length,
    lastSuccessfulSync,
    freshness: !lastSuccessfulSync ? 'never' : anyStale ? 'stale' : 'fresh',
    dailyCounts,
    monthlyCounts: Array.from(monthlyCounts.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6),
    recentProblems,
  };
}
