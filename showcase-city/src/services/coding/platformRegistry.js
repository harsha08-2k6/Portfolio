export const PLATFORMS = [
  {
    id: 'leetcode',
    name: 'LeetCode',
    username: 'kl_2400030361',
    profileUrl: 'https://leetcode.com/u/kl_2400030361/',
    color: '#FFA116',
    shortCode: 'LC',
    supportsAutoSync: true,
    apiNote: 'Unofficial GraphQL endpoint (browser CORS may block direct requests)',
  },
  {
    id: 'codeforces',
    name: 'Codeforces',
    username: 'kl2400030361',
    profileUrl: 'https://codeforces.com/profile/kl2400030361',
    color: '#318CE7',
    shortCode: 'CF',
    supportsAutoSync: true,
    apiNote: 'Official Codeforces public REST API',
  },
  {
    id: 'codechef',
    name: 'CodeChef',
    username: 'kl_2400030361',
    profileUrl: 'https://www.codechef.com/users/kl_2400030361',
    color: '#9C6B3F',
    shortCode: 'CC',
    supportsAutoSync: false,
    apiNote: 'No public browser-accessible API; manual CSV/JSON import supported',
  },
  {
    id: 'smart_interviews_hive',
    name: 'Smart Interviews Hive',
    group: 'Smart Interviews',
    username: 'harsha08_2k6',
    profileUrl: 'https://hive.smartinterviews.in/profile/harsha08_2k6',
    color: '#34D399',
    shortCode: 'HV',
    supportsAutoSync: false,
    apiNote: 'Smart Interviews Hive source; manual CSV/JSON import supported',
  },
  {
    id: 'hackerrank',
    name: 'HackerRank',
    username: 'kl_2400030361',
    profileUrl: 'https://www.hackerrank.com/profile/kl_2400030361',
    color: '#00EA64',
    shortCode: 'HR',
    supportsAutoSync: false,
    apiNote: 'Browser CORS blocked on public endpoint; manual CSV/JSON import supported',
  },
];

export const PLATFORM_MAP = Object.fromEntries(PLATFORMS.map((p) => [p.id, p]));

export const DEFAULT_CF_THRESHOLDS = {
  easyMax: 1199,
  mediumMax: 1699,
};
