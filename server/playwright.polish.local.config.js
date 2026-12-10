import base from './playwright.audit.config.js';
import { defineConfig } from '@playwright/test';
process.env.JOB_PORTAL_LIVE_ONLY = '1';
export default defineConfig({ ...base, webServer: undefined,
  testMatch: ['journeys.spec.js', 'edge-cases.spec.js', 'live-additional.spec.js', 'live-registration.spec.js', 'admin.spec.js'],
  reporter: [['list'], ['json', { outputFile: '../.qa/polish-browser-results.json' }]],
});
