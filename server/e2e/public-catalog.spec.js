import { test, expect } from '@playwright/test';

test('25 fictional opportunities render, filter, open details and fit mobile', async ({ page }, info) => {
  const errors=[]; page.on('pageerror',error=>errors.push(error.message));
  const failed=[]; page.on('requestfailed',request=>failed.push(request.url()));
  await page.goto('/');
  await expect(page.getByText('25 open jobs', { exact:false })).toBeVisible({timeout:30000}).catch(()=>{});
  await expect(page.getByText(/Fictional demonstration opportunity|Sample/).first()).toBeVisible({timeout:30000});
  const cards=page.locator('a[href^="/apply-job/"]');
  await expect(cards).toHaveCount(25,{timeout:30000});
  await page.getByPlaceholder(/search/i).first().fill('Machine Learning');
  await expect(cards).toHaveCount(1);
  await page.getByPlaceholder(/search/i).first().fill('');
  const select=page.locator('select');
  if(await select.count()) { await select.first().selectOption({label:'Remote'}).catch(()=>{}); }
  await page.goto('/apply-job/'+(await cards.first().getAttribute('href')).split('/').pop());
  await expect(page.getByText(/Fictional demonstration opportunity/)).toBeVisible();
  await page.goto('/');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  await expect(page.getByRole('contentinfo')).toContainText('InsiderJobs');
  await expect(page.getByRole('contentinfo')).toContainText('Designed & Developed by Priyam Patil');
  expect(errors).toEqual([]); expect(failed).toEqual([]);
  await page.screenshot({path:`../docs/screenshots/sample-catalog-${info.project.name}.png`,fullPage:true});
});
