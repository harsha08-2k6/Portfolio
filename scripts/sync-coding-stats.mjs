import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SNAPSHOT_PATH = path.resolve(__dirname, '../showcase-city/src/data/codingSnapshots.json');

const CF_HANDLE = 'kl2400030361';
const LC_USERNAME = 'kl_2400030361';
const CF_THRESHOLDS = { easyMax: 1199, mediumMax: 1699 };

function mapCfRating(rating) {
  if (typeof rating !== 'number' || Number.isNaN(rating)) {
    return { difficulty: 'Unknown', estimated: false };
  }
  if (rating <= CF_THRESHOLDS.easyMax) return { difficulty: 'Easy', estimated: true };
  if (rating <= CF_THRESHOLDS.mediumMax) return { difficulty: 'Medium', estimated: true };
  return { difficulty: 'Hard', estimated: true };
}

async function fetchCodeforces() {
  const [infoRes, statusRes] = await Promise.all([
    fetch(`https://codeforces.com/api/user.info?handles=${CF_HANDLE}`),
    fetch(`https://codeforces.com/api/user.status?handle=${CF_HANDLE}&from=1&count=1000`),
  ]);

  if (!infoRes.ok || !statusRes.ok) {
    throw new Error(`Codeforces HTTP ${infoRes.status}/${statusRes.status}`);
  }

  const infoJson = await infoRes.json();
  const statusJson = await statusRes.json();
  if (infoJson.status !== 'OK' || statusJson.status !== 'OK') {
    throw new Error('Codeforces API returned non-OK status');
  }

  const userInfo = infoJson.result?.[0] || {};
  const solvedMap = new Map();

  for (const sub of statusJson.result || []) {
    if (sub?.verdict !== 'OK' || !sub.problem) continue;
    const contestId = sub.problem.contestId ?? 'gym';
    const index = sub.problem.index ?? '';
    const problemId = `${contestId}${index}`;
    const solvedAt = sub.creationTimeSeconds
      ? new Date(sub.creationTimeSeconds * 1000).toISOString()
      : null;

    const existing = solvedMap.get(problemId);
    if (!existing || (solvedAt && existing.solvedAt && solvedAt < existing.solvedAt)) {
      const { difficulty, estimated } = mapCfRating(sub.problem.rating);
      solvedMap.set(problemId, {
        platform: 'codeforces',
        username: CF_HANDLE,
        problemId,
        problemName: sub.problem.name || problemId,
        problemUrl:
          typeof sub.problem.contestId === 'number'
            ? `https://codeforces.com/problemset/problem/${sub.problem.contestId}/${index}`
            : '',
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
    status: 'connected',
    lastSuccessfulSync: new Date().toISOString(),
    profileMeta: {
      rating: userInfo.rating ?? null,
      maxRating: userInfo.maxRating ?? null,
      rank: userInfo.rank ?? null,
    },
    records: Array.from(solvedMap.values()),
  };
}

async function fetchLeetCodeDifficulty(titleSlug) {
  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: 'query q($slug: String!) { question(titleSlug: $slug) { difficulty } }',
        variables: { slug: titleSlug },
      }),
    });
    if (!res.ok) return 'Unknown';
    const json = await res.json();
    return json?.data?.question?.difficulty || 'Unknown';
  } catch {
    return 'Unknown';
  }
}

async function fetchLeetCode() {
  const res = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `query lc($username: String!) {
        matchedUser(username: $username) {
          username
          submitStatsGlobal { acSubmissionNum { difficulty count } }
        }
        recentAcSubmissionList(username: $username, limit: 20) {
          id title titleSlug timestamp
        }
      }`,
      variables: { username: LC_USERNAME },
    }),
  });

  if (!res.ok) throw new Error(`LeetCode HTTP ${res.status}`);
  const json = await res.json();
  const acNums = json?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;
  const recent = json?.data?.recentAcSubmissionList || [];

  if (!Array.isArray(acNums)) {
    throw new Error('Unexpected LeetCode GraphQL response');
  }

  const counts = Object.fromEntries(acNums.map((x) => [x.difficulty, x.count]));
  const uniqueBySlug = new Map();

  for (const item of recent) {
    if (!item?.titleSlug) continue;
    const solvedAt = item.timestamp
      ? new Date(Number(item.timestamp) * 1000).toISOString()
      : null;
    if (!uniqueBySlug.has(item.titleSlug)) {
      uniqueBySlug.set(item.titleSlug, {
        platform: 'leetcode',
        username: LC_USERNAME,
        problemId: item.titleSlug,
        problemName: item.title || item.titleSlug,
        problemUrl: `https://leetcode.com/problems/${item.titleSlug}/`,
        difficulty: 'Unknown',
        difficultyEstimated: false,
        solvedAt,
        source: 'public_api',
        verified: true,
      });
    }
  }

  // Fetch exact difficulty for each unique problem slug
  const records = Array.from(uniqueBySlug.values());
  for (const rec of records) {
    rec.difficulty = await fetchLeetCodeDifficulty(rec.problemId);
  }

  return {
    status: 'connected',
    lastSuccessfulSync: new Date().toISOString(),
    aggregateCounts: {
      total: counts.All ?? records.length,
      easy: counts.Easy ?? 0,
      medium: counts.Medium ?? 0,
      hard: counts.Hard ?? 0,
    },
    records,
  };
}

async function main() {
  let existing = { manualRecords: {}, platforms: {} };
  try {
    const raw = await fs.readFile(SNAPSHOT_PATH, 'utf8');
    existing = JSON.parse(raw);
  } catch {
    // First run
  }

  const next = {
    generatedAt: new Date().toISOString(),
    platforms: { ...(existing.platforms || {}) },
    manualRecords: existing.manualRecords || {},
  };

  try {
    next.platforms.codeforces = await fetchCodeforces();
    console.log(`Codeforces synced: ${next.platforms.codeforces.records.length} problems`);
  } catch (err) {
    console.warn(`Codeforces sync failed (preserving cached snapshot): ${err.message}`);
  }

  try {
    next.platforms.leetcode = await fetchLeetCode();
    console.log(`LeetCode synced: ${next.platforms.leetcode.records.length} problems`);
  } catch (err) {
    console.warn(`LeetCode sync failed (preserving cached snapshot): ${err.message}`);
  }

  await fs.mkdir(path.dirname(SNAPSHOT_PATH), { recursive: true });
  await fs.writeFile(SNAPSHOT_PATH, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
  console.log(`Snapshot written to ${SNAPSHOT_PATH}`);
}

main();
