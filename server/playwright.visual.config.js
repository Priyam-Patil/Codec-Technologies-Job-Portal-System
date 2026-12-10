import base from './playwright.polish.local.config.js';
import {defineConfig} from '@playwright/test';
// Run on a fresh isolated demo: cumulative suites legitimately hit login throttling.
export default defineConfig({...base,testMatch:['polish-visual.spec.js'],reporter:[['list'],['json',{outputFile:'../.qa/polish-visual-results.json'}]]});
