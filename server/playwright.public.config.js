import { defineConfig } from '@playwright/test';
import base from './playwright.polish.local.config.js';
export default defineConfig({ ...base, globalSetup: undefined, testMatch: ['public-catalog.spec.js'], projects: [base.projects[0], base.projects[1]], reporter: [['list'], ['json', { outputFile: '../.qa/public-catalog-results.json' }]] });
