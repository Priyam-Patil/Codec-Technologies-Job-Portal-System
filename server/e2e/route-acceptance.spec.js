import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import {signInCandidate} from './browser-helpers.js';

test('direct navigation and refresh cover every application route with the appropriate role',async({browser},info)=>{
  test.setTimeout(180000);
  const session=JSON.parse(await fs.readFile(new URL('../../.qa/audit-session.json',import.meta.url)));
  if(!/^mongodb:\/\/127\.0\.0\.1:\d+\/insiderjobs_demo$/.test(session.mongoUri))throw Error('Disposable local database required');
  const guest=await browser.newContext(info.project.use),candidate=await browser.newContext(info.project.use),recruiter=await browser.newContext(info.project.use);
  const publicPage=await guest.newPage(),person=await candidate.newPage(),employer=await recruiter.newPage(),errors=[];
  for(const page of [publicPage,person,employer])page.on('pageerror',error=>errors.push(error.message));
  try{
    for(const [path,text] of [['/','Make your next move.'],['/candidate-login','Sign in to open your career hub.'],['/unknown-route','Page not found'],['/apply-job/'+session.jobs[0].id,'Full Stack Developer']]){
      await publicPage.goto(path,{waitUntil:'domcontentloaded'});await expect(publicPage.getByText(text,{exact:true}).first()).toBeVisible();await publicPage.reload({waitUntil:'domcontentloaded'});await expect(publicPage.getByText(text,{exact:true}).first()).toBeVisible();
      console.log('Verified public route '+path.replace(/[a-f0-9]{24}/g,':id'));
    }
    await person.goto('/');await signInCandidate(person,session.users[0]);
    for(const [path,text] of [['/career','A career that fits your skills.'],['/applications','Your Resume'],['/admin','Administrator access required']]){
      await person.goto(path,{waitUntil:'domcontentloaded'});await expect(person.getByText(text,{exact:!path.includes('admin')}).first()).toBeVisible();await person.reload({waitUntil:'domcontentloaded'});await expect(person.getByText(text,{exact:!path.includes('admin')}).first()).toBeVisible();
      console.log('Verified candidate route '+path);
    }
    await employer.goto('/');await employer.getByRole('button',{name:'Recruiter Login',exact:true}).click();
    try{await employer.getByLabel('Recruiter email').fill(session.recruiter.email);await employer.getByLabel('Recruiter password').fill(session.recruiter.password);}catch{throw Error('Credential entry unavailable; sensitive details suppressed');}
    await employer.getByRole('dialog').getByRole('button',{name:'Login',exact:true}).click();
    const password=employer.getByLabel('Recruiter password');if(await password.isVisible())await password.fill('').catch(()=>{});
    await expect(employer.getByRole('heading',{name:'Manage Jobs',exact:true})).toBeVisible();
    for(const [path,text] of [['/dashboard','Your hiring, at a glance.'],['/dashboard/analytics','Your hiring, at a glance.'],['/dashboard/add-job','Job Title'],['/dashboard/manage-jobs','Manage Jobs'],['/dashboard/view-applications','No Applications Found'],['/dashboard/edit-job/'+session.jobs[0].id,'Edit job']]){
      await employer.goto(path,{waitUntil:'domcontentloaded'});await expect(employer.getByText(text,{exact:true}).first()).toBeVisible();await employer.reload({waitUntil:'domcontentloaded'});await expect(employer.getByText(text,{exact:true}).first()).toBeVisible();
      console.log('Verified recruiter route '+path.replace(/[a-f0-9]{24}/g,':id'));
      expect(await employer.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    }
    expect(errors).toEqual([]);
  }finally{await Promise.all([guest,candidate,recruiter].map(async context=>{await context.unrouteAll({behavior:'ignoreErrors'});await context.close();}));}
});
