import { defineConfig } from '@playwright/test';
import base from './playwright.polish.local.config.js';
const url = `http://127.0.0.1:${Number(process.env.INSIDERJOBS_PUBLIC_UI_PORT || 5178)}`;
export default defineConfig({ ...base, globalSetup: undefined, testMatch: ['public-catalog.spec.js'],
  use: { ...base.use, baseURL: url },
  webServer: { command: 'node scripts/demo.js --public', url, reuseExistingServer: false, timeout: 90000 },
  reporter: [['list'], ['json', { outputFile: '../.qa/public-catalog-results.json' }]] });
