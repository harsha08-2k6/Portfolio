export async function fetchSmartInterviewsHiveData() {
  const err = new Error('Smart Interviews Hive does not expose a public JSON API. Use CSV/JSON manual import.');
  err.code = 'MANUAL_IMPORT_ONLY';
  throw err;
}
