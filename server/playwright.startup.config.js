import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const api = new URL(process.env.STARTUP_TEST_API);
if (api.protocol !== 'https:' || api.username || api.password || api.pathname !== '/' || api.search || api.hash)
  throw new Error('Provide STARTUP_TEST_API as an explicit HTTPS public jobs service origin');

// Controlled local recovery tests, never an authenticated production mutation suite.
export default defineConfig({
  testDir: './e2e', testMatch: 'startup-recovery.spec.js', workers: 1, retries: 0, timeout: 60000,
  expect: { timeout: 20000 }, outputDir: path.join(root, '.qa/startup-regression-artifacts'),
  reporter: [['list'], ['json', { outputFile: path.join(root, '.qa/startup-regression-results.json') }]],
  use: { baseURL: 'http://127.0.0.1:5187', browserName: 'chromium', channel: 'chrome', headless: true, trace: 'off', video: 'off' },
  webServer: {
    command: 'node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5187 --strictPort',
    cwd: path.join(root, 'client'), url: 'http://127.0.0.1:5187', reuseExistingServer: false,
    env: { VITE_BACKEND_URL: api.origin },
  },
});
