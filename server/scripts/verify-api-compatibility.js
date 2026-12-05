// Read-only release gate. No dotenv import, credentials, writes, or automatic deployment.
const input = process.argv[2];
let base;
try {
  base = new URL(input);
  if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash || base.pathname !== '/') throw new Error();
  if (base.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)) throw new Error();
} catch {
  console.error('Usage: node scripts/verify-api-compatibility.js <HTTPS API origin or local HTTP origin>');
  process.exit(1);
}
const checks = [
  ['/health', 200, data => data.success === true && data.database === 'connected'],
  ['/api/jobs', 200, data => data.success === true && Array.isArray(data.jobs)],
  ['/api/users/user', 401],
  ['/api/users/recommendations', 401],
  ['/api/users/saved-jobs', 401],
  ['/api/users/applications', 401],
  ['/api/users/resume', 401],
  ['/api/company/company', 401],
  ['/api/company/applicants', 401],
  ['/api/company/list-jobs', 401],
  ['/api/company/analytics', 401],
];
let failed = 0;
for (const [path, expected, validate] of checks) {
  let result;
  try {
    const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(15000), headers: { Accept: 'application/json' }, redirect: 'error' });
    let data;
    try { data = await response.json(); } catch { /* Report only the contract, never raw server data. */ }
    const pass = response.status === expected && typeof data?.success === 'boolean' && (!validate || validate(data));
    result = { path, expected, status: response.status, json: !!data, result: pass ? 'PASS' : 'FAIL', ...(path === '/api/jobs' && Array.isArray(data?.jobs) ? { jobs: data.jobs.length } : {}) };
    if (!pass) failed++;
  } catch {
    failed++;
    result = { path, expected, result: 'FAIL', reason: 'Request failed, timed out, or redirected; inspect hosting configuration.' };
  }
  console.log(JSON.stringify(result));
}
console.log(JSON.stringify({ checks: checks.length, passed: checks.length - failed, failed, scope: 'Anonymous read-only route compatibility/readiness only. Authenticated functionality requires separate E2E verification.' }));
if (failed) process.exitCode = 1;
