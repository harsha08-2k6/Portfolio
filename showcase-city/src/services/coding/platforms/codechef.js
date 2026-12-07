export async function fetchCodeChefData() {
  const err = new Error('CodeChef does not expose a public browser-accessible CORS API. Use CSV/JSON manual import.');
  err.code = 'MANUAL_IMPORT_ONLY';
  throw err;
}
