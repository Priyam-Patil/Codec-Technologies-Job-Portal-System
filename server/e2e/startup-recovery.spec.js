import { test, expect } from '@playwright/test';

// Local UI fault-injection regression. Successful jobs responses always come
// from the real public API through a test-only CORS relay. These cases do not
// prove production CORS or a provider cold start; no job data is synthesized.
const api = process.env.STARTUP_TEST_API;
if (!api || !/^https:\/\/[a-z0-9.-]+$/.test(api)) throw new Error('Provide an explicit public read-only STARTUP_TEST_API origin');
async function relayJobs(route) {
  const response = await route.fetch();
  await route.fulfill({ response, headers: { ...response.headers(), 'access-control-allow-origin': 'http://127.0.0.1:5187' } });
}
test.beforeEach(async ({ page, baseURL }) => {
  if (!['127.0.0.1', 'localhost'].includes(new URL(baseURL).hostname)) throw new Error('Fault-injection UI must be local');
  await page.route(api + '/**', route => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(route.request().method())) return route.abort('blockedbyclient');
    return route.continue();
  });
});

test('pending initial read never shows zero jobs; real data appears automatically', async ({ page }) => {
  await page.route(api + '/api/jobs', async route => {
    await new Promise(resolve => setTimeout(resolve, 1500)); await relayJobs(route);
  });
  const responsePromise = page.waitForResponse(r => r.url() === api + '/api/jobs' && r.status() === 200);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Find your next opportunity', exact: true })).toBeVisible();
  await expect(page.locator('#job-list')).toContainText('Loading opportunities');
  const response = await responsePromise;
  const data = await response.json(); expect(data.success).toBe(true);
  await expect(page.getByRole('heading', { name: `${data.jobs.length} opportunities to explore`, exact: true })).toBeVisible();
});

test('transient transport failures recover without Retry; success uses real upstream jobs', async ({ page }) => {
  let calls = 0;
  await page.route(api + '/api/jobs', route => ++calls <= 2 ? route.abort('connectionrefused') : relayJobs(route));
  const response = page.waitForResponse(r => r.url() === api + '/api/jobs' && r.status() === 200);
  await page.goto('/');
  await expect(page.getByRole('status').filter({ hasText: 'Reconnecting automatically' })).toBeVisible();
  const data = await (await response).json(); expect(data.success).toBe(true);
  await expect(page.getByRole('heading', { name: `${data.jobs.length} opportunities to explore`, exact: true })).toBeVisible();
  expect(calls).toBe(3); await expect(page.getByRole('button', { name: 'Retry', exact: true })).toHaveCount(0);
});

test('exhausted retries show an honest error without zero count and manual Retry recovers', async ({ page }) => {
  let calls = 0, fail = true;
  await page.route(api + '/api/jobs', route => { calls++; return fail ? route.abort('connectionrefused') : relayJobs(route); });
  await page.goto('/');
  await expect(page.locator('.panel[role="alert"]')).toContainText('Cannot reach the API', { timeout: 25000 });
  expect(calls).toBe(5);
  await expect(page.getByRole('heading', { name: 'Find your next opportunity', exact: true })).toBeVisible();
  await expect(page.getByText('0 jobs matching your search', { exact: true })).toHaveCount(0);
  fail = false; const response = page.waitForResponse(r => r.url() === api + '/api/jobs' && r.status() === 200);
  await page.getByRole('button', { name: 'Retry', exact: true }).click();
  const data = await (await response).json(); expect(data.success).toBe(true);
  await expect(page.getByRole('heading', { name: `${data.jobs.length} opportunities to explore`, exact: true })).toBeVisible();
  expect(calls).toBe(6);
});

test('a request beyond the unchanged 15-second timeout recovers automatically', async ({ page }) => {
  let calls = 0;
  await page.route(api + '/api/jobs', async route => {
    if (++calls === 1) {
      await new Promise(resolve => setTimeout(resolve, 17000));
      await route.abort('timedout').catch(() => {});
    } else await relayJobs(route);
  });
  const response = page.waitForResponse(r => r.url() === api + '/api/jobs' && r.status() === 200);
  await page.goto('/');
  await expect(page.getByRole('status').filter({ hasText: 'Reconnecting automatically' })).toBeVisible({ timeout: 20000 });
  const data = await (await response).json(); expect(data.success).toBe(true);
  await expect(page.getByRole('heading', { name: `${data.jobs.length} opportunities to explore`, exact: true })).toBeVisible();
  expect(calls).toBe(2);
  await expect(page.getByRole('button', { name: 'Retry', exact: true })).toHaveCount(0);
});
