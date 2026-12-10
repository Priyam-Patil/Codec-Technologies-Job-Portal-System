import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {signInCandidate} from './browser-helpers.js';
import {auditApi} from './test-origins.js';

test('final light surfaces, banner contrast, exact footer and keyboard home navigation',async({page},info)=>{
  const session=JSON.parse(await fs.readFile(new URL('../../.qa/audit-session.json',import.meta.url)));
  if(!/^mongodb:\/\/127\.0\.0\.1:\d+\/insiderjobs_demo$/.test(session.mongoUri))throw Error('Disposable local database required');
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');await signInCandidate(page,session.users.find(user=>user.viewport===info.project.name));
  await page.getByRole('link',{name:'Career hub',exact:true}).click();
  await page.getByRole('button',{name:'Profile',exact:true}).click();
  const description=page.getByText('Keep your profile current, explore skill matches, and build your shortlist.',{exact:true});
  await expect(description).toHaveCSS('color','rgb(71, 85, 105)');
  const footer=page.getByRole('contentinfo');
  expect((await footer.innerText()).split('\n').map(s=>s.trim()).filter(Boolean)).toEqual(['InsiderJobs','Designed & Developed by Priyam Patil']);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.screenshot({path:fileURLToPath(new URL(`../../docs/screenshots/final-${info.project.name}-profile.png`,import.meta.url)),fullPage:true,animations:'disabled'});
  await page.getByRole('button',{name:/Open user menu/i}).click();await page.getByText('Sign out',{exact:true}).click();
  await expect(page.getByRole('button',{name:'Login',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Recruiter Login',exact:true}).click();
  try{await page.getByLabel('Recruiter email').fill(session.recruiter.email);await page.getByLabel('Recruiter password').fill(session.recruiter.password);}
  catch{throw Error('Credential entry unavailable; sensitive details suppressed');}
  const login=page.waitForResponse(response=>response.url()===auditApi+'/api/company/login' && response.request().method()==='POST');
  await page.getByRole('dialog').getByRole('button',{name:'Login',exact:true}).click();
  // Clear generated secrets before any subsequent failure snapshot is captured.
  const field=page.getByLabel('Recruiter password');
  if(await field.isVisible())await field.fill('').catch(()=>{});
  const response=await login;
  expect(response.status(),response.status()===429?'Login throttled: run visual acceptance in a fresh isolated demo; do not bypass the limiter':'Recruiter login HTTP status').toBe(200);
  await expect(page.getByRole('heading',{name:'Manage Jobs',exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Analytics',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Your hiring, at a glance.',exact:true})).toBeVisible();
  await expect(page.getByRole('link',{name:'Analytics',exact:true})).toHaveAttribute('aria-current','page');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.screenshot({path:fileURLToPath(new URL(`../../docs/screenshots/final-${info.project.name}-analytics.png`,import.meta.url)),fullPage:true,animations:'disabled'});
  const home=page.getByRole('link',{name:'InsiderJobs home',exact:true});await home.focus();await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/$/);await expect(footer).toContainText('Designed & Developed by Priyam Patil');
  expect(errors).toEqual([]);
});
