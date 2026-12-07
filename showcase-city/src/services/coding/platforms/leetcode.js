/**
 * LeetCode adapter: attempts the unofficial public GraphQL endpoint directly from the browser.
 * Because LeetCode does not send Access-Control-Allow-Origin headers for browser origins,
 * direct browser calls typically fail with a CORS TypeError and fall back cleanly to Manual Import.
 */
export async function fetchLeetCodeData(username) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  const query = `
    query userProblemsSolved($username: String!) {
      matchedUser(username: $username) {
        username
        submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
          }
        }
      }
    }
  `;

  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { username } }),
      signal: controller.signal,
    });

    if (res.status === 429) {
      const err = new Error('LeetCode rate limited');
      err.code = 'RATE_LIMITED';
      throw err;
    }

    if (!res.ok) {
      throw new Error(`LeetCode HTTP ${res.status}`);
    }

    const json = await res.json();
    const acNums = json?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;
    if (!Array.isArray(acNums)) {
      throw new Error('Unexpected LeetCode GraphQL response');
    }

    // Aggregate-only response (no individual problem list from this query)
    const counts = Object.fromEntries(acNums.map((item) => [item.difficulty, item.count]));
    return {
      aggregateOnly: true,
      counts: {
        total: counts.All ?? 0,
        easy: counts.Easy ?? 0,
        medium: counts.Medium ?? 0,
        hard: counts.Hard ?? 0,
      },
      records: [],
    };
  } catch (err) {
    const corsBlocked = new Error(
      'Browser CORS blocks direct requests to leetcode.com/graphql without a backend. Use CSV/JSON manual import.'
    );
    corsBlocked.code = err?.code === 'RATE_LIMITED' ? 'RATE_LIMITED' : 'CORS_OR_UNAVAILABLE';
    throw corsBlocked;
  } finally {
    clearTimeout(timer);
  }
}
