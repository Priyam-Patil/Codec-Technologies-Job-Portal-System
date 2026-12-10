// Runtime-only isolation lets independent test runs use their own local servers.
// This suite must never accept a production API mutation target.
function localOrigin(value, fallback) {
  const url = new URL(value || fallback);
  if (url.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(url.hostname) || url.username || url.password || url.pathname !== '/' || url.search || url.hash)
    throw new Error('E2E audit requires an isolated local HTTP origin');
  return url.origin;
}
export const auditApi = localOrigin(process.env.JOB_PORTAL_AUDIT_API, 'http://127.0.0.1:5102');
export const auditUi = localOrigin(process.env.JOB_PORTAL_AUDIT_UI, 'http://127.0.0.1:5176');
