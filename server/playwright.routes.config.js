import base from './playwright.polish.local.config.js';
import {defineConfig} from '@playwright/test';
export default defineConfig({...base,testMatch:['route-acceptance.spec.js'],projects:[base.projects[0]],reporter:[['list'],['json',{outputFile:'../.qa/polish-routes-results.json'}]]});
