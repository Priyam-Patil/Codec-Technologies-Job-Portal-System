import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const api = new URL(process.env.JOB_PORTAL_PREVIEW_API).origin;
const ui = new URL(process.env.JOB_PORTAL_PREVIEW_UI).origin;
let jobs;

test.beforeEach(async ({ page }) => {
  const forbidden = [], errors = [], failed = [], consoleErrors = [], origins = new Set();
  // Safety interlock, not a success-response mock. Every passing test must have
  // zero intercepted writes. All successful API responses come from Vercel/MongoDB.
  await page.route(api + '/**', async route => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(route.request().method())) {
      forbidden.push(route.request().method() + ' ' + new URL(route.request().url()).pathname);
      return route.abort('blockedbyclient');
    }
    await route.continue();
  });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error' && !/Failed to load resource:.*status of (?:401|404)\b/.test(message.text())) consoleErrors.push(message.text());
  });
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname === '/api/jobs') origins.add(url.origin);
  });
  page.on('requestfailed', request => {
    if (request.url().startsWith(api + '/') && !request.failure()?.errorText?.includes('ERR_ABORTED')) failed.push(new URL(request.url()).pathname);
  });
  const response = page.waitForResponse(item => item.url() === api + '/api/jobs' && item.request().method() === 'GET');
  await page.goto('/');
  const actual = await response;
  expect(actual.status()).toBe(200);
  const data = await actual.json();
  expect(data.success).toBe(true); expect(Array.isArray(data.jobs)).toBe(true); expect(data.jobs.length).toBeGreaterThan(0);
  jobs = data.jobs;
  await expect(page.getByText(`${jobs.length} jobs matching your search`, { exact: true })).toBeVisible();
  page.__readonlyEvidence = { forbidden, errors, failed, consoleErrors, origins };
});
test.afterEach(async ({ page }) => {
  if (!page.__readonlyEvidence) return;
  const { forbidden, errors, failed, consoleErrors, origins } = page.__readonlyEvidence;
  expect(forbidden, 'No application mutation request may be attempted').toEqual([]);
  expect(errors, 'No uncaught browser exception').toEqual([]);
  expect(consoleErrors, 'No unexpected console error; asserted HTTP401/404 probes are expected').toEqual([]);
  expect(failed, 'No failed API transport').toEqual([]);
  expect([...origins], 'Use only the matching backend, never Render or localhost').toEqual([api]);
});
async function count(page, value) {
  await expect(page.getByText(`${value} jobs matching your search`, { exact: true })).toBeVisible();
  if (!value) await expect(page.getByRole('heading', { name: 'No matching opportunities yet' })).toBeVisible();
}
async function clear(page) { await page.getByRole('button', { name: 'Clear filters', exact: true }).click(); await count(page, jobs.length); }

test('actual hosted jobs, categories and locations render; refresh persists and layout fits', async ({ page }, info) => {
  await expect(page.getByRole('heading', { name: `${jobs.length} opportunities to explore`, exact: true })).toBeVisible();
  const aside = page.locator('aside');
  for (const field of ['category', 'location']) {
    const value = jobs.find(job => job[field])?.[field]; expect(value).toBeTruthy();
    await expect(aside.getByLabel(value, { exact: true })).toBeVisible();
  }
  await expect(page.getByRole('alert')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.reload(); await count(page, jobs.length);
  await page.screenshot({ path: fileURLToPath(new URL(`../../.qa/hosted-${info.project.name}-jobs.png`, import.meta.url)), fullPage: true });
});
test('title and location search, no-result state and clear controls use actual records', async ({ page }) => {
  const sample = jobs.at(-1);
  await page.getByLabel('Job title', { exact: true }).fill(sample.title);
  await count(page, jobs.filter(job => job.title.toLowerCase().includes(sample.title.toLowerCase())).length);
  await page.getByLabel('Location search', { exact: true }).fill(sample.location);
  await count(page, jobs.filter(job => job.title.toLowerCase().includes(sample.title.toLowerCase()) && job.location.toLowerCase().includes(sample.location.toLowerCase())).length);
  await page.getByLabel('Job title', { exact: true }).fill('nonexistent-readonly-query-' + Date.now());
  await count(page, 0); await clear(page);
});
test('category and location checkboxes filter actual API records', async ({ page }) => {
  const sample = jobs.at(-1), aside = page.locator('aside');
  await aside.getByLabel(sample.category, { exact: true }).check();
  await count(page, jobs.filter(job => job.category === sample.category).length);
  await aside.getByLabel(sample.location, { exact: true }).check();
  await count(page, jobs.filter(job => job.category === sample.category && job.location === sample.location).length);
  await clear(page);
});
test('salary and experience filters agree with actual job fields', async ({ page }) => {
  const sample = jobs.find(job => Number.isFinite(job.salary) && job.level);
  expect(sample).toBeTruthy();
  await page.getByLabel('Experience level', { exact: true }).selectOption(sample.level);
  await page.getByLabel('Min salary', { exact: true }).fill(String(sample.salary));
  await page.getByLabel('Max salary', { exact: true }).fill(String(sample.salary));
  await count(page, jobs.filter(job => job.level === sample.level && job.salary === sample.salary).length);
  await clear(page);
});
test('schema-backed filter availability matches legacy data; signed-out hide-applied does not hide jobs', async ({ page }, info) => {
  for (const [field, label] of [['jobType', 'Job type'], ['workMode', 'Work mode']]) {
    const values = [...new Set(jobs.map(job => job[field]).filter(Boolean))].sort();
    const select = page.getByLabel(label, { exact: true });
    expect(await select.locator('option').allTextContents()).toEqual(['All', ...values]);
    if (values.length) {
      await select.selectOption(values[0]); await count(page, jobs.filter(job => job[field] === values[0]).length); await clear(page);
    } else info.annotations.push({ type: 'data limitation', description: `No hosted records contain ${field}; availability verified, selecting a nonempty value is not exercised.` });
  }
  await page.getByLabel('Hide jobs I applied to', { exact: true }).check(); await count(page, jobs.length); await clear(page);
});
test('pagination, actual job details and signed-out application gate work without writes', async ({ page }) => {
  const pages = Math.ceil(jobs.length / 6);
  if (pages > 1) {
    const pagination = page.getByRole('navigation', { name: 'Job pages' });
    await pagination.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(pagination.getByText(`2 / ${pages}`, { exact: true })).toBeVisible();
    await pagination.getByRole('button', { name: 'Previous', exact: true }).click();
    await expect(pagination.getByText(`1 / ${pages}`, { exact: true })).toBeVisible();
  }
  const sample = jobs.at(-1), detail = page.waitForResponse(response => response.url() === api + '/api/jobs/' + sample._id);
  await page.getByRole('button', { name: 'Learn more', exact: true }).first().click();
  expect((await detail).status()).toBe(200);
  await expect(page).toHaveURL(ui + '/apply-job/' + sample._id);
  await expect(page.getByRole('heading', { name: sample.title, exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Apply Now', exact: true }).filter({ visible: true }).first().click();
  await expect(page.getByText('Login to apply for jobs', { exact: true })).toBeVisible();
});
test('candidate/admin/recruiter route guards and missing-page navigation remain protected', async ({ page }) => {
  for (const route of ['/career', '/applications', '/admin']) {
    await page.goto(route); await expect(page).toHaveURL(/\/candidate-login\?next=/);
    await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible();
  }
  for (const route of ['/dashboard', '/dashboard/analytics', '/dashboard/manage-jobs', '/dashboard/add-job', '/dashboard/view-applications']) {
    await page.goto(route); await expect(page).toHaveURL(ui + '/');
  }
  await page.goto('/missing-readonly-page'); await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await page.getByRole('link', { name: 'Explore jobs', exact: true }).click(); await expect(page).toHaveURL(ui + '/');
});
test('recruiter required validation and candidate sign-in modal render without submitting credentials', async ({ page }) => {
  await page.getByRole('button', { name: 'Recruiter Login', exact: true }).click();
  const dialog = page.getByRole('dialog'); await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Login', exact: true }).click();
  expect(await page.getByLabel('Recruiter email').evaluate(node => node.validity.valueMissing)).toBe(true);
  await page.keyboard.press('Escape'); await expect(dialog).toHaveCount(0);
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page.getByRole('heading', { name: /Sign in/i })).toBeVisible();
  await page.keyboard.press('Escape');
});
test('actual cross-origin authorization preflight and private admin GETs reject anonymous access', async ({ page }) => {
  const outcomes = await page.evaluate(async api => {
    const result = [];
    for (const path of ['/api/users/user', '/api/admin/statistics', '/api/admin/jobs', '/api/admin/reports']) {
      const response = await fetch(api + path, { headers: { Authorization: 'Bearer invalid-readonly-test-token' } });
      const body = await response.json(); result.push({ path, status: response.status, success: body.success, hasPrivateData: !!(body.user || body.jobs || body.reports || body.statistics) });
    }
    return result;
  }, api);
  for (const result of outcomes) { expect(result.status).toBe(401); expect(result.success).toBe(false); expect(result.hasPrivateData).toBe(false); }
});
