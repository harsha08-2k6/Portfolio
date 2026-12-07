export async function fetchHackerRankData() {
  const err = new Error('HackerRank profile endpoint blocks browser CORS requests. Use CSV/JSON manual import.');
  err.code = 'MANUAL_IMPORT_ONLY';
  throw err;
}
