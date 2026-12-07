import { DEFAULT_CF_THRESHOLDS } from '../platformRegistry.js';

const CF_API_BASE = 'https://codeforces.com/api';

export function mapCodeforcesRatingToDifficulty(rating, thresholds = DEFAULT_CF_THRESHOLDS) {
  if (typeof rating !== 'number' || Number.isNaN(rating)) {
    return { difficulty: 'Unknown', estimated: false };
  }
  if (rating <= thresholds.easyMax) return { difficulty: 'Easy', estimated: true };
  if (rating <= thresholds.mediumMax) return { difficulty: 'Medium', estimated: true };
  return { difficulty: 'Hard', estimated: true };
}

async function fetchJsonWithTimeout(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (res.status === 429) {
      const err = new Error('Codeforces API rate limit exceeded');
      err.code = 'RATE_LIMITED';
      throw err;
    }
    if (!res.ok) {
      throw new Error(`Codeforces HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchCodeforcesData(username, thresholds = DEFAULT_CF_THRESHOLDS) {
  const [infoJson, statusJson] = await Promise.all([
    fetchJsonWithTimeout(`${CF_API_BASE}/user.info?handles=${encodeURIComponent(username)}`),
    fetchJsonWithTimeout(`${CF_API_BASE}/user.status?handle=${encodeURIComponent(username)}&from=1&count=1000`),
  ]);

  if (infoJson?.status !== 'OK' || statusJson?.status !== 'OK') {
    throw new Error(infoJson?.comment || statusJson?.comment || 'Codeforces API returned error');
  }

  const userInfo = infoJson.result?.[0] || {};
  const submissions = Array.isArray(statusJson.result) ? statusJson.result : [];

  // Keep earliest accepted submission per unique problem (contestId + index)
  const solvedMap = new Map();

  for (const sub of submissions) {
    if (sub?.verdict !== 'OK' || !sub.problem) continue;
    const contestId = sub.problem.contestId ?? 'gym';
    const index = sub.problem.index ?? '';
    const problemId = `${contestId}${index}`;
    const solvedAt = sub.creationTimeSeconds
      ? new Date(sub.creationTimeSeconds * 1000).toISOString()
      : null;

    const existing = solvedMap.get(problemId);
    if (!existing || (solvedAt && existing.solvedAt && solvedAt < existing.solvedAt)) {
      const { difficulty, estimated } = mapCodeforcesRatingToDifficulty(
        sub.problem.rating,
        thresholds
      );
      const problemUrl =
        typeof sub.problem.contestId === 'number'
          ? `https://codeforces.com/problemset/problem/${sub.problem.contestId}/${index}`
          : '';

      solvedMap.set(problemId, {
        platform: 'codeforces',
        username,
        problemId,
        problemName: sub.problem.name || problemId,
        problemUrl,
        difficulty,
        difficultyEstimated: estimated,
        rating: sub.problem.rating ?? null,
        solvedAt,
        source: 'public_api',
        verified: true,
      });
    }
  }

  return {
    records: Array.from(solvedMap.values()),
    profileMeta: {
      rating: userInfo.rating ?? null,
      maxRating: userInfo.maxRating ?? null,
      rank: userInfo.rank ?? null,
    },
  };
}
