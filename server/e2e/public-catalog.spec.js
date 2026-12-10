import { test, expect } from '@playwright/test';

test('public catalog matches all 25 database records across pagination and filters', async ({ page, request }) => {
  const api = `http://127.0.0.1:${Number(process.env.INSIDERJOBS_PUBLIC_API_PORT || 5104)}`;
  expect((await request.get(`${api}/health`)).ok()).toBe(true);
  const response = await request.get(`${api}/api/jobs`);
  expect(response.status()).toBe(200);
  const { jobs } = await response.json();
  expect(jobs).toHaveLength(25);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByText('25 jobs matching your search')).toBeVisible();
  const listing = page.locator('#job-list');
  const titles = listing.getByRole('heading', { level: 4 });
  const pages = page.getByRole('navigation', { name: 'Job pages' });
  const seen = [];
  for (let index = 1; index <= 5; index++) {
    await expect(pages.getByText(`${index} / 5`, { exact: true })).toBeVisible();
    await expect(titles).toHaveCount(index === 5 ? 1 : 6);
    seen.push(...await titles.allTextContents());
    if (index < 5) await pages.getByRole('button', { name: 'Next' }).click();
  }
  expect(seen.map(title => title.trim()).sort()).toEqual(jobs.map(job => job.title).sort());
  await page.getByPlaceholder('Search roles').fill('Machine Learning');
  await expect(titles).toHaveCount(1);
  await listing.getByRole('button', { name: 'Learn more' }).click();
  await expect(page).toHaveURL(/\/apply-job\//);
  await expect(page.getByText(/Fictional demonstration opportunity/).first()).toBeVisible();
  await page.goto('/');
  await page.getByRole('checkbox', { name: 'Remote', exact: true }).check();
  await expect(page.getByText(`${jobs.filter(job => job.location === 'Remote').length} jobs matching your search`)).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.getByText('25 jobs matching your search')).toBeVisible();
  expect((await page.getByRole('contentinfo').innerText()).split('\n').filter(Boolean)).toEqual(['InsiderJobs', 'Designed & Developed by Priyam Patil']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  expect(errors).toEqual([]);
});
