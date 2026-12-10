import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../../app.js';
import Job from '../../models/Job.js';
import JobReport from '../../models/JobReport.js';
import User from '../../models/User.js';
import Company from '../../models/Company.js';
import jwt from 'jsonwebtoken';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcrypt';
import { mkdir, writeFile } from 'node:fs/promises';
import { discoverApiEndpoints, endpointKey } from '../../scripts/discover-api-endpoints.js';

let mongo, server, base, job, company, recruiterToken;
let admin = true, unavailable = false;
const endpoints=await discoverApiEndpoints(), evidence=new Map();
process.env.JWT_SECRET = randomBytes(32).toString('hex');
delete process.env.RESEND_API_KEY; delete process.env.EMAIL_FROM;
async function request(path, identity, method = 'GET', body, headers = {}) {
  const response = await fetch(base + path, { method, headers: {
    ...(identity ? { 'x-test-identity': identity } : {}), ...headers,
    ...(body ? { 'Content-Type': 'application/json' } : {}),
  }, body: body ? JSON.stringify(body) : undefined });
  const key=endpointKey(endpoints,method,new URL(path,base).pathname);
  if(key)evidence.set(key,[...new Set([...(evidence.get(key)||[]),response.status])].sort());
  return { status: response.status, body: await response.json() };
}
before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri('insiderjobs_admin_isolated'));
  await Promise.all([Job.init(), JobReport.init(), User.init(), Company.init()]);
  company = await Company.create({ name: 'Isolated recruiter', email: 'recruiter@example.test', password: 'unused', image: 'https://example.test/logo.png' });
  recruiterToken = jwt.sign({ id: company.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  job = await Job.create({ title: 'Moderation fixture', description: '<p>React</p>', location: 'Remote', category: 'Programming', level: 'Junior', salary: 100, date: Date.now(), companyId: company._id });
  await User.create({ _id: 'candidate', name: 'Candidate', email: 'candidate@example.test', image: 'https://example.test/a.png', resume: 'https://example.test/test.pdf', skills: ['React'], savedJobs: [job._id] });
  const app = createApp({
    identityMiddleware(req, res, next) {
      // Explicit identity seam: this is isolated API integration, not live Clerk.
      req.auth = Object.assign(() => ({ userId: req.headers['x-test-identity'] || null, tokenType: 'session_token' }), { [Symbol.for('@clerk/express.auth')]: true }); next();
    },
    adminIdentityLookup: async id => {
      if (unavailable) throw new Error('Service unavailable');
      return { id, privateMetadata: { role: ['administrator','peer-administrator'].includes(id) && admin ? 'admin' : 'candidate' }, publicMetadata: { role: 'admin' } };
    },
  });
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
}, { timeout: 180000 });
after(async () => {
  await mkdir(new URL('../../../.qa/',import.meta.url),{recursive:true});
  await writeFile(new URL('../../../.qa/admin-integration-endpoints.json',import.meta.url),JSON.stringify({discovered:endpoints.length,results:Object.fromEntries(evidence)},null,2));
  await new Promise(resolve => server?.close(resolve)); await mongoose.disconnect(); await mongo?.stop();
});

test('all admin routes deny anonymous, ordinary candidates and recruiter JWTs', async () => {
  for (const [path, method, body] of [
    ['/api/admin/statistics', 'GET'], ['/api/admin/jobs', 'GET'], ['/api/admin/reports', 'GET'],
    ['/api/admin/accounts/candidates', 'GET'], ['/api/admin/accounts/recruiters', 'GET'],
    ['/api/admin/accounts/candidates/candidate/moderation', 'PUT', { status:'Suspended', reason:'test', confirm:true }],
    [`/api/admin/jobs/${job.id}/moderation`, 'PUT', { status: 'Blocked', reason: 'test' }],
    [`/api/admin/reports/${job.id}`, 'PUT', { status: 'Resolved', resolution: 'test' }],
  ]) {
    assert.equal((await request(path, null, method, body)).status, 401);
    assert.equal((await request(path, 'candidate', method, body)).status, 403);
    assert.equal((await request(path, null, method, body, { token: recruiterToken })).status, 401);
  }
});
test('private metadata role is rechecked, public role cannot grant access, failure denies access', async () => {
  assert.equal((await request('/api/admin/statistics', 'administrator')).status, 200);
  admin = false;
  assert.equal((await request('/api/admin/statistics', 'administrator')).status, 403);
  admin = true; unavailable = true;
  assert.equal((await request('/api/admin/jobs', 'administrator')).status, 503);
  unavailable = false;
});
test('authenticated job reporting persists and repeated reports do not duplicate', async () => {
  const path = `/api/jobs/${job.id}/report`;
  assert.equal((await request(path, null, 'POST', { reason: 'Suspicious' })).status, 401);
  assert.equal((await request(path, 'candidate', 'POST', { reason: '' })).status, 400);
  const responses = await Promise.all(Array.from({ length: 4 }, () => request(path, 'candidate', 'POST', { reason: 'Suspicious listing' })));
  assert.ok(responses.every(result => [200, 409].includes(result.status)));
  assert.equal(await JobReport.countDocuments({ jobId: job.id }), 1);
  assert.equal((await JobReport.findOne({ jobId: job.id })).reason, 'Suspicious listing');
});
test('moderation blocks every public/candidate discovery and apply path, survives recruiter edits', async () => {
  const result = await request(`/api/admin/jobs/${job.id}/moderation`, 'administrator', 'PUT', { status: 'Blocked', reason: 'Investigating fraud' });
  assert.equal(result.status, 200);
  assert.equal((await Job.findById(job.id).select('+moderatedBy')).moderatedBy, 'administrator');
  assert.equal((await request('/api/jobs')).body.jobs.length, 0);
  assert.equal((await request('/api/jobs/' + job.id)).status, 404);
  assert.equal((await request('/api/users/saved-jobs', 'candidate')).body.jobs.length, 0);
  assert.equal((await request('/api/users/recommendations', 'candidate')).body.recommendations.length, 0);
  assert.equal((await request('/api/users/recommendations?jobId=' + job.id, 'candidate')).status, 404);
  assert.equal((await request('/api/users/saved-jobs/' + job.id, 'candidate', 'PUT')).status, 404);
  assert.equal((await request('/api/users/apply', 'candidate', 'POST', { jobId: job.id })).status, 404);
  assert.equal((await request(`/api/jobs/${job.id}/report`, 'candidate', 'POST', { reason: 'repeat' })).status, 404);
  const edited = await request(`/api/company/jobs/${job.id}`, null, 'PUT', { title: 'Updated owned job', moderationStatus: 'Approved' }, { token: recruiterToken });
  assert.equal(edited.status, 200); assert.equal((await Job.findById(job.id)).moderationStatus, 'Blocked');
  const analytics = await request('/api/company/analytics', null, 'GET', null, { token: recruiterToken });
  assert.equal(analytics.body.analytics.activeJobs, 0);
});
test('admin lists expose only necessary fields, pages and filters validate, reports resolve persistently', async () => {
  assert.equal((await request('/api/admin/jobs?page=bad', 'administrator')).status, 400);
  assert.equal((await request('/api/admin/reports?status=bad', 'administrator')).status, 400);
  const listings = await request('/api/admin/jobs?status=Blocked', 'administrator');
  assert.equal(listings.body.jobs.length, 1); assert.equal(listings.body.jobs[0].companyId.email, undefined);
  const reports = await request('/api/admin/reports?status=Open', 'administrator');
  assert.equal(reports.body.reports.length, 1); assert.equal(reports.body.reports[0].reporterId, undefined);
  const id = reports.body.reports[0]._id;
  assert.equal((await request('/api/admin/reports/' + id, 'administrator', 'PUT', { status: 'Resolved', resolution: 'Listing blocked' })).status, 200);
  assert.equal((await JobReport.findById(id).select('+reviewedBy')).reviewedBy, 'administrator');
  const stats = await request('/api/admin/statistics', 'administrator');
  assert.equal(stats.body.statistics.blockedJobs, 1); assert.equal(stats.body.statistics.openReports, 0);
  assert.match(stats.body.success.toString(), /true/);
});
test('restoring moderation preserves recruiter visibility, malformed decisions are rejected', async () => {
  await Job.updateOne({ _id: job.id }, { $set: { visible: false } });
  assert.equal((await request(`/api/admin/jobs/${job.id}/moderation`, 'administrator', 'PUT', { status: 'Approved', reason: 'Verified' })).status, 200);
  assert.equal((await request('/api/jobs/' + job.id)).status, 404);
  await Job.updateOne({ _id: job.id }, { $set: { visible: true } });
  const publicJob = await request('/api/jobs/' + job.id);
  assert.equal(publicJob.status, 200); assert.equal(publicJob.body.job.moderatedBy, undefined);
  assert.equal(publicJob.body.job.moderationReason, undefined);
  assert.equal((await request(`/api/admin/jobs/${job.id}/moderation`, 'administrator', 'PUT', { status: 'Deleted', reason: 'bad' })).status, 400);
});

test('candidate moderation is confirmed, private, persistent and cannot suspend administrators', async () => {
  const path='/api/admin/accounts/candidates/candidate/moderation';
  assert.equal((await request(path,'administrator','PUT',{status:'Suspended',reason:'Review'})).status,400);
  assert.equal((await request('/api/admin/accounts/candidates/administrator/moderation','administrator','PUT',{status:'Suspended',reason:'test',confirm:true})).status,403);
  assert.equal((await request(path,'administrator','PUT',{status:'Suspended',reason:'Review',confirm:true})).status,200);
  assert.equal((await request('/api/users/user','candidate')).status,403);
  assert.equal((await request('/api/admin/statistics','candidate')).status,403);
  assert.equal((await request('/api/admin/accounts/candidates?status=Suspended','administrator')).body.accounts[0].email,undefined);
  assert.equal((await request('/api/admin/accounts/candidates?status=bad','administrator')).status,400);
  assert.equal((await request('/api/admin/accounts/unknown','administrator')).status,400);
  assert.equal((await request(path,'administrator','PUT',{status:'Active',reason:'Review resolved',confirm:true})).status,200);
  assert.equal((await request('/api/users/user','candidate')).status,200);
  const stored=await User.findById('candidate').select('+moderationHistory');
  assert.deepEqual(stored.moderationHistory.map(item=>item.status),['Suspended','Active']);
  assert.equal(stored.moderationHistory[0].actor,'administrator');
  const profile=(await request('/api/users/user','candidate')).body.user;
  assert.equal(profile.moderationHistory,undefined);assert.equal(profile.moderatedBy,undefined);
});
test('recruiter suspension blocks existing JWTs and new login; restoration preserves owned jobs', async () => {
  const password='Isolated-test-only-password-123';
  await Company.updateOne({_id:company.id},{$set:{password:await bcrypt.hash(password,10)}});
  const path='/api/admin/accounts/recruiters/'+company.id+'/moderation';
  assert.equal((await request(path,'administrator','PUT',{status:'Suspended',reason:'Account review',confirm:true})).status,200);
  assert.equal((await request('/api/company/list-jobs',null,'GET',null,{token:recruiterToken})).status,403);
  assert.equal((await request('/api/company/login',null,'POST',{email:company.email,password})).status,403);
  const account=(await request('/api/admin/accounts/recruiters','administrator')).body.accounts[0];
  assert.equal(account.password,undefined);assert.equal(account.email,undefined);
  assert.equal((await request(path,'administrator','PUT',{status:'Active',reason:'Review resolved',confirm:true})).status,200);
  assert.equal((await request('/api/company/list-jobs',null,'GET',null,{token:recruiterToken})).status,200);
  assert.equal((await request('/api/company/login',null,'POST',{email:company.email,password})).status,200);
  assert.ok(await Job.exists({_id:job.id}));
  const publicJob=(await request('/api/jobs/'+job.id)).body.job;
  assert.equal(publicJob.moderationHistory,undefined);
  assert.equal((await Job.findById(job.id).select('+moderationHistory')).moderationHistory.length,2);
});

test('admin decisions reject malformed or missing targets and protect peer administrators',async()=>{
  const missing=new mongoose.Types.ObjectId().toString();
  for(const [path,body,status] of [
    ['/api/admin/jobs/'+missing+'/moderation',{status:'Blocked',reason:'Fixture review'},404],
    ['/api/admin/jobs/invalid/moderation',{status:'Blocked',reason:'Fixture review'},400],
    ['/api/admin/reports/'+missing,{status:'Resolved',resolution:'Reviewed'},404],
    ['/api/admin/reports/'+missing,{status:'Invalid',resolution:'Reviewed'},400],
    ['/api/admin/accounts/recruiters/'+missing+'/moderation',{status:'Suspended',reason:'Review',confirm:true},404],
    ['/api/admin/accounts/candidates/missing-candidate/moderation',{status:'Suspended',reason:'Review',confirm:true},404],
    ['/api/admin/accounts/unknown/'+missing+'/moderation',{status:'Suspended',reason:'Review',confirm:true},400],
  ])assert.equal((await request(path,'administrator','PUT',body)).status,status,path);
  await User.create({_id:'peer-administrator',name:'Peer administrator',email:'peer@example.test',image:'https://example.test/peer.png'});
  assert.equal((await request('/api/admin/accounts/candidates/peer-administrator/moderation','administrator','PUT',{status:'Suspended',reason:'Denied',confirm:true})).status,403);
  assert.equal((await User.findById('peer-administrator')).moderationStatus,'Active');
});
