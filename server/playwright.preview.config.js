import { defineConfig } from '@playwright/test';

function previewOrigin(name, prefix) {
  let url;
  try { url = new URL(process.env[name]); } catch { throw new Error(`Provide an explicit ${name} for the read-only preview audit`); }
  if (url.protocol !== 'https:' || !url.hostname.startsWith(prefix) || !url.hostname.endsWith('.vercel.app') || url.username || url.password || url.pathname !== '/' || url.search || url.hash)
    throw new Error(`${name} must identify the intended InsiderJobs preview origin`);
  return url.origin;
}
const ui = previewOrigin('JOB_PORTAL_PREVIEW_UI', 'codec-technologies-job-portal-system-client-');
previewOrigin('JOB_PORTAL_PREVIEW_API', 'job-portal-working-server-');
export default defineConfig({
  testDir: './e2e', testMatch: ['hosted-readonly.spec.js'], workers: 1, retries: 0, timeout: 90000,
  expect: { timeout: 20000 }, outputDir: '../.qa/hosted-readonly-artifacts',
  reporter: [['list'], ['json', { outputFile: '../.qa/hosted-readonly-results.json' }]],
  use: { baseURL: ui, browserName: 'chromium', channel: 'chrome', headless: true, trace: 'off', video: 'off', screenshot: 'only-on-failure', actionTimeout: 20000 },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 1000 } } },
    { name: 'tablet', use: { viewport: { width: 820, height: 1180 }, hasTouch: true } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
});
