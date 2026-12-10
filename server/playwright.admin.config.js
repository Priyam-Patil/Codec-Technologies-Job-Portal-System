import audit from './playwright.audit.config.js';
import { defineConfig } from '@playwright/test';
process.env.JOB_PORTAL_LIVE_ONLY = '1';
export default defineConfig({ ...audit,
  testMatch: ['admin.spec.js'],
  projects: [audit.projects[0], audit.projects[2]],
  reporter: [['list'], ['json', { outputFile: '../.qa/admin-browser-results.json' }]],
});
