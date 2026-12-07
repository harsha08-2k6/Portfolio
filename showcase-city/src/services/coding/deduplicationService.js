const VALID_DIFFICULTIES = new Set(['Easy', 'Medium', 'Hard', 'Unknown']);

export function normalizeDifficulty(value) {
  if (!value) return 'Unknown';
  const s = String(value).trim().toLowerCase();
  if (s === 'easy' || s === 'basic' || s === 'school') return 'Easy';
  if (s === 'medium' || s === 'moderate') return 'Medium';
  if (s === 'hard' || s === 'difficult') return 'Hard';
  const capitalized = s.charAt(0).toUpperCase() + s.slice(1);
  return VALID_DIFFICULTIES.has(capitalized) ? capitalized : 'Unknown';
}

export function sanitizeText(value, maxLen = 160) {
  return String(value ?? '')
    .split('')
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 32 && code !== 127 && ch !== '<' && ch !== '>';
    })
    .join('')
    .trim()
    .slice(0, maxLen);
}

export function normalizeUrl(url) {
  if (!url) return '';
  try {
    const parsed = new URL(String(url).trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '').toLowerCase();
  } catch {
    return '';
  }
}

function normalizeTitleForComparison(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function makeRecordKey(record) {
  return `${record.platform}::${record.problemId}`;
}

/**
 * Deduplicates normalized problem records without merging uncertain title matches.
 * - Same platform + problemId => always deduplicated (keeps earliest/verified record).
 * - Verified identical problemUrl across platforms => deduplicated.
 * - User-confirmed match pairs => deduplicated.
 * - Identical normalized title across different platforms without confirmed link => kept separate and surfaced as uncertainMatches.
 */
export function deduplicateRecords(allRecords, confirmedMatches = []) {
  const byPlatformKey = new Map();

  for (const rec of allRecords) {
    const key = makeRecordKey(rec);
    const existing = byPlatformKey.get(key);
    if (!existing) {
      byPlatformKey.set(key, rec);
    } else if (!existing.verified && rec.verified) {
      byPlatformKey.set(key, rec);
    }
  }

  const uniquePlatformRecords = Array.from(byPlatformKey.values());
  const parent = new Map(uniquePlatformRecords.map((r) => [makeRecordKey(r), makeRecordKey(r)]));

  const find = (x) => {
    let cur = x;
    while (parent.get(cur) !== cur) {
      parent.set(cur, parent.get(parent.get(cur)));
      cur = parent.get(cur);
    }
    return cur;
  };

  const union = (a, b) => {
    if (!parent.has(a) || !parent.has(b)) return;
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(rb, ra);
  };

  // 1. Merge records with identical verified per-problem URL across DIFFERENT platforms
  // (Never merge different problemIds on the same platform, and ignore profile/user URLs)
  const urlGroups = new Map();
  for (const rec of uniquePlatformRecords) {
    const normUrl = normalizeUrl(rec.problemUrl);
    if (!normUrl || normUrl.includes('/profile/') || normUrl.includes('/users/')) continue;
    const k = makeRecordKey(rec);
    const existing = urlGroups.get(normUrl);
    if (existing) {
      if (existing.platform !== rec.platform) {
        union(existing.key, k);
      }
    } else {
      urlGroups.set(normUrl, { platform: rec.platform, key: k });
    }
  }

  // 2. Merge user-confirmed cross-platform matches
  for (const pair of confirmedMatches) {
    if (Array.isArray(pair) && pair.length === 2) {
      union(pair[0], pair[1]);
    }
  }

  // Build deduplicated groups
  const groups = new Map();
  for (const rec of uniquePlatformRecords) {
    const root = find(makeRecordKey(rec));
    if (!groups.has(root)) {
      groups.set(root, []);
    }
    groups.get(root).push(rec);
  }

  const uniqueProblems = [];
  for (const group of groups.values()) {
    // Prefer verified/non-Unknown difficulty representation
    const sorted = [...group].sort((a, b) => {
      if (a.verified !== b.verified) return a.verified ? -1 : 1;
      if ((a.difficulty === 'Unknown') !== (b.difficulty === 'Unknown')) {
        return a.difficulty === 'Unknown' ? 1 : -1;
      }
      return 0;
    });
    const primary = sorted[0];
    uniqueProblems.push({
      ...primary,
      platforms: [...new Set(group.map((g) => g.platform))],
      mergedCount: group.length,
    });
  }

  // Detect uncertain cross-platform title matches (NOT auto-merged)
  const titleBuckets = new Map();
  for (const rec of uniqueProblems) {
    const normTitle = normalizeTitleForComparison(rec.problemName);
    if (!normTitle || normTitle.length < 4) continue;
    if (!titleBuckets.has(normTitle)) titleBuckets.set(normTitle, []);
    titleBuckets.get(normTitle).push(rec);
  }

  const uncertainMatches = [];
  for (const [normTitle, recs] of titleBuckets.entries()) {
    if (recs.length > 1) {
      uncertainMatches.push({
        normalizedTitle: normTitle,
        records: recs,
      });
    }
  }

  return {
    totalPlatformSolves: uniquePlatformRecords.length,
    uniqueProblems,
    uncertainMatches,
  };
}
