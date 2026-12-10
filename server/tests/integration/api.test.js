import { test, before, after, mock } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { Webhook } from 'svix';
import { v2 as cloudinary } from 'cloudinary';
import { Writable } from 'node:stream';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { discoverApiEndpoints, endpointKey } from '../../scripts/discover-api-endpoints.js';
import { createApp } from '../../app.js';
import Company from '../../models/Company.js';
import User from '../../models/User.js';
import Job from '../../models/Job.js';
import JobApplication from '../../models/JobApplication.js';
import { ensureCandidateProfile } from '../../utils/candidateProfile.js';
import { createHash } from 'node:crypto';

// Intentionally no dotenv import: only the URI returned by MongoMemoryServer is used.
let mongo, server, base, owner, other, job, hidden, application, ownerToken, otherToken;
const endpoints = await discoverApiEndpoints();
const endpointEvidence = new Map();
function recordEndpoint(path, method, status) {
  const key = endpointKey(endpoints, method, new URL(path, 'http://127.0.0.1').pathname);
  if (key) endpointEvidence.set(key, [...new Set([...(endpointEvidence.get(key) || []), status])].sort());
}
process.env.JWT_SECRET = randomBytes(32).toString('hex');
process.env.CLERK_WEBHOOK_SECRET = `whsec_${randomBytes(32).toString('base64')}`;
delete process.env.RESEND_API_KEY; delete process.env.EMAIL_FROM;
async function request(path, { method = 'GET', candidate, token, body, form, headers = {} } = {}) {
  const response = await fetch(base + path, { method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(candidate ? { 'x-test-candidate': candidate } : {}), ...(token ? { token } : {}), ...headers },
    body: form || (body ? JSON.stringify(body) : undefined) });
  recordEndpoint(path, method, response.status);
  return { status: response.status, body: response.headers.get('content-type')?.includes('application/json') ? await response.json() : await response.text() };
}
before(async () => {
  mongo = await MongoMemoryServer.create();
  const uri = mongo.getUri('insiderjobs_isolated_tests');
  assert.match(uri, /^mongodb:\/\/127\.0\.0\.1:/);
  await mongoose.connect(uri);
  await Promise.all([Company.init(), User.init(), Job.init(), JobApplication.init()]);
  const password = await bcrypt.hash('safe-test-password', 4);
  [owner, other] = await Company.create([{ name: 'Owner', email: 'owner@example.test', image: 'https://example.test/logo.png', password }, { name: 'Other', email: 'other@example.test', image: 'https://example.test/logo.png', password }]);
  ownerToken = jwt.sign({ id: owner.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  otherToken = jwt.sign({ id: other.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  await User.create([{ _id: 'candidate-a', name: 'Candidate A', email: 'a@example.test', image: 'https://example.test/a.png', resume: 'https://example.test/resume.pdf', skills: ['React'] }, { _id: 'candidate-b', name: 'Candidate B', email: 'b@example.test', image: 'https://example.test/b.png', resume: '' }]);
  const fields = { title: 'React developer', description: '<p>React Node.js</p>', location: 'Remote', salary: 100, category: 'Programming', level: 'Junior', date: Date.now(), companyId: owner._id };
  [job, hidden] = await Job.create([fields, { ...fields, title: 'Hidden job', visible: false }]);
  const app = createApp({ identityMiddleware(req, res, next) {
    // Test seam substitutes only Clerk identity, never used by server.js.
    req.auth = Object.assign(() => ({ userId: req.headers['x-test-candidate'] || null, tokenType: 'session_token' }), { [Symbol.for('@clerk/express.auth')]: true });
    next();
  } });
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
}, { timeout: 180000 });
after(async () => {
  await mkdir(new URL('../../../.qa/', import.meta.url), { recursive: true });
  await writeFile(new URL('../../../.qa/network-integration-endpoints.json', import.meta.url), JSON.stringify({ discovered: endpoints.length, tested: endpointEvidence.size, results: Object.fromEntries(endpointEvidence) }, null, 2));
  await new Promise(resolve => server ? server.close(resolve) : resolve()); await mongoose.disconnect(); await mongo?.stop();
});

test('root, database-aware health, production debug guard and recruiter read endpoints respond', async () => {
  assert.equal((await request('/')).body, 'API Working');
  const health = await request('/health'); assert.equal(health.status, 200); assert.equal(health.body.database, 'connected');
  const environment = process.env.NODE_ENV;
  try { process.env.NODE_ENV = 'production'; assert.equal((await request('/debug-sentry')).status, 404); }
  finally { if (environment === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = environment; }
  try {
    process.env.NODE_ENV='development';const debug=await request('/debug-sentry');
    assert.equal(debug.status,500);assert.equal(debug.body.message,'Unable to complete this request. Please try again.');
  } finally {if(environment===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=environment;}
  assert.equal((await request('/api/company/company', { token: ownerToken })).body.company.name, 'Owner');
  assert.equal((await request('/api/company/list-jobs', { token: ownerToken })).body.jobsData.length, 2);
});

test('anonymous users cannot read private records or upload', async () => {
  assert.equal((await request('/api/users/user')).status, 401);
  assert.equal((await request('/api/users/update-resume', { method: 'POST' })).status, 401);
  assert.equal((await request('/api/company/analytics')).status, 401);
});
test('verified identity bootstrap handles missing profiles, concurrent first reads and preserves edits', async () => {
  const identity = { id: 'new-verified-user', firstName: 'Verified', lastName: 'Candidate', imageUrl: 'https://example.test/new.png', primaryEmailAddressId: 'email-1', emailAddresses: [{ id: 'email-1', emailAddress: 'new-verified@example.test' }] };
  const profiles = await Promise.all(Array.from({ length: 5 }, () => ensureCandidateProfile(identity.id, async () => identity)));
  assert.equal(profiles.length, 5);
  assert.equal(await User.countDocuments({ _id: identity.id }), 1);
  await User.updateOne({ _id: identity.id }, { $set: { skills: ['Python'], education: 'Preserve education', resume: 'https://example.test/private.pdf' } });
  const existing = await ensureCandidateProfile(identity.id, async () => { throw new Error('Should not fetch identity for an existing profile'); });
  assert.equal(existing.education, 'Preserve education'); assert.deepEqual([...existing.skills], ['Python']);
  await assert.rejects(ensureCandidateProfile('forged-id', async () => identity), error => error.status === 422);
  await assert.rejects(ensureCandidateProfile('unavailable-id', async () => { throw new Error('Offline'); }), error => error.status === 503);
});
test('public jobs exclude hidden posts and recruiter email/password', async () => {
  const result = await request('/api/jobs');
  assert.equal(result.body.jobs.length, 1);
  assert.equal(result.body.jobs[0].companyId.email, undefined);
  assert.equal(result.body.jobs[0].companyId.password, undefined);
  assert.equal((await request('/api/jobs/' + hidden.id)).status, 404);
  assert.equal((await request('/api/jobs/invalid')).status, 400);
});
test('profile updates persist and cannot overwrite identity or another candidate', async () => {
  const result = await request('/api/users/profile', { method: 'PUT', candidate: 'candidate-a', body: { name: 'Forged identity', _id: 'candidate-b', education: 'Computer Science', skills: ['React', 'React'], github: 'https://github.com/example' } });
  assert.equal(result.status, 200);
  const refreshed = await request('/api/users/user', { candidate: 'candidate-a' });
  assert.equal(refreshed.body.user.name, 'Candidate A');
  assert.equal(refreshed.body.user.education, 'Computer Science');
  assert.deepEqual(refreshed.body.user.skills, ['React']);
  assert.equal((await User.findById('candidate-b')).education, '');
  assert.equal((await request('/api/users/profile', { method: 'PUT', candidate: 'candidate-a', body: { portfolio: 'javascript:alert(1)' } })).status, 400);
});
test('bookmarks use addToSet, persist, isolate candidates and can be removed', async () => {
  for (let index = 0; index < 2; index++) assert.equal((await request('/api/users/saved-jobs/' + job.id, { method: 'PUT', candidate: 'candidate-a' })).status, 200);
  assert.equal((await request('/api/users/saved-jobs', { candidate: 'candidate-a' })).body.jobs.length, 1);
  assert.equal((await request('/api/users/saved-jobs', { candidate: 'candidate-b' })).body.jobs.length, 0);
  assert.equal((await request('/api/users/saved-jobs/' + hidden.id, { method: 'PUT', candidate: 'candidate-a' })).status, 404);
  await request('/api/users/saved-jobs/' + job.id, { method: 'DELETE', candidate: 'candidate-a' });
  assert.equal((await request('/api/users/saved-jobs', { candidate: 'candidate-a' })).body.jobs.length, 0);
});
test('recommendations rank real jobs and include matching and missing skills', async () => {
  const result = await request('/api/users/recommendations?jobId=' + job.id, { candidate: 'candidate-a' });
  assert.equal(result.body.recommendations[0].score, 50);
  assert.deepEqual(result.body.comparison.missingSkills, ['Node.js']);
});
test('application requires resume and visible job; unique index resolves concurrent attempts', async () => {
  assert.equal((await request('/api/users/apply', { method: 'POST', candidate: 'candidate-b', body: { jobId: job.id } })).status, 400);
  assert.equal((await request('/api/users/apply', { method: 'POST', candidate: 'candidate-a', body: { jobId: hidden.id } })).status, 404);
  const results = await Promise.all(Array.from({ length: 5 }, () => request('/api/users/apply', { method: 'POST', candidate: 'candidate-a', body: { jobId: job.id } })));
  assert.equal(results.filter(result => result.status === 201).length, 1);
  assert.equal(results.filter(result => result.status === 409).length, 4);
  assert.equal(await JobApplication.countDocuments({ jobId: job.id }), 1);
  application = await JobApplication.findOne({ jobId: job.id });
  assert.equal((await request('/api/users/recommendations', { candidate: 'candidate-a' })).body.recommendations.length, 0);
});
test('recruiters cannot read other applicants/resumes or change their status/jobs/interviews', async () => {
  assert.equal((await request('/api/company/applicants', { token: otherToken })).body.applications.length, 0);
  assert.equal((await request('/api/company/applications/' + application.id + '/resume', { token: otherToken })).status, 404);
  assert.equal((await request('/api/company/change-status', { method: 'PUT', token: otherToken, body: { id: application.id, status: 'Accepted' } })).status, 404);
  assert.equal((await request('/api/company/jobs/' + job.id, { method: 'PUT', token: otherToken, body: { title: 'Forged' } })).status, 404);
  assert.equal((await request('/api/company/change-visibility', { method: 'PUT', token: otherToken, body: { id: job.id } })).status, 404);
  assert.equal((await request('/api/company/interviews/' + application.id, { method: 'PUT', token: otherToken, body: { scheduledAt: new Date(Date.now() + 86400000).toISOString(), meetingDetails: 'Meeting' } })).status, 404);
});
test('status validation and accepted status are reflected in candidate history and analytics', async () => {
  assert.equal((await request('/api/company/change-status', { method: 'PUT', token: ownerToken, body: { id: application.id, status: 'Admin' } })).status, 400);
  const result = await request('/api/company/change-status', { method: 'PUT', token: ownerToken, body: { id: application.id, status: 'Accepted' } });
  assert.equal(result.status, 200); assert.equal(result.body.notification, 'not_configured');
  assert.equal((await request('/api/users/applications', { candidate: 'candidate-a' })).body.applications[0].status, 'Accepted');
  assert.equal((await request('/api/users/applications', { candidate: 'candidate-b' })).body.applications.length, 0);
  const stats = (await request('/api/company/analytics', { token: ownerToken })).body.analytics;
  assert.equal(stats.totalJobs, 2); assert.equal(stats.activeJobs, 1); assert.equal(stats.inactiveJobs, 1); assert.equal(stats.accepted, 1); assert.equal(stats.totalApplications, 1);
  assert.equal((await request('/api/company/analytics', { token: otherToken })).body.analytics.totalApplications, 0);
});
test('interviews persist and are returned only to the application owner', async () => {
  const interview = { scheduledAt: new Date(Date.now() + 86400000).toISOString(), meetingDetails: 'Private meeting details', status: 'Scheduled' };
  assert.equal((await request('/api/company/interviews/' + application.id, { method: 'PUT', token: ownerToken, body: interview })).status, 200);
  assert.equal((await request('/api/users/applications', { candidate: 'candidate-a' })).body.applications[0].interview.meetingDetails, interview.meetingDetails);
  assert.equal((await request('/api/users/applications', { candidate: 'candidate-b' })).body.applications.length, 0);
});
test('job editing sanitizes stored HTML and toggling visibility persists', async () => {
  const result = await request('/api/company/jobs/' + job.id, { method: 'PUT', token: ownerToken, body: { description: '<p>React</p><script>evil()</script>', jobType: 'Contract', workMode: 'Remote', salary: 0 } });
  assert.equal(result.status, 200); assert.equal(result.body.job.description, '<p>React</p>');
  assert.equal(result.body.job.salary, 0);
  const toggle = await request('/api/company/change-visibility', { method: 'PUT', token: ownerToken, body: { id: job.id } });
  assert.equal(toggle.body.job.visible, false);
  assert.equal((await Job.findById(job.id)).visible, false);
});
test('invalid resume bytes, unsupported types and oversized files are rejected without Cloudinary', async () => {
  const form = new FormData(); form.set('resume', new Blob(['invalid'], { type: 'application/pdf' }), 'resume.pdf');
  assert.equal((await request('/api/users/update-resume', { method: 'POST', candidate: 'candidate-a', form })).status, 400);
  const type = new FormData(); type.set('resume', new Blob(['<html>'], { type: 'text/html' }), 'resume.html');
  assert.equal((await request('/api/users/update-resume', { method: 'POST', candidate: 'candidate-a', form: type })).status, 400);
  const large = new FormData(); large.set('resume', new Blob([new Uint8Array(5 * 1024 * 1024 + 1)], { type: 'application/pdf' }), 'resume.pdf');
  assert.equal((await request('/api/users/update-resume', { method: 'POST', candidate: 'candidate-a', form: large })).status, 413);
});
test('webhooks verify exact raw bytes and duplicate delivery preserves profile fields', async () => {
  const payload = '{ "type": "user.created", "data": {"id":"candidate-c","first_name":"New","last_name":"User","image_url":"https://example.test/c.png","email_addresses":[{"id":"e","email_address":"c@example.test"}],"primary_email_address_id":"e"} }';
  const webhook = new Webhook(process.env.CLERK_WEBHOOK_SECRET);
  const timestamp = new Date(); const id = 'msg_test';
  const headers = { 'Content-Type': 'application/json', 'svix-id': id, 'svix-timestamp': String(Math.floor(timestamp.getTime()/1000)), 'svix-signature': webhook.sign(id, timestamp, payload) };
  const send = async body => { const response = await fetch(base + '/webhooks', { method: 'POST', headers, body }); recordEndpoint('/webhooks', 'POST', response.status); return response; };
  assert.equal((await send(payload)).status, 200);
  await User.updateOne({ _id: 'candidate-c' }, { $set: { education: 'Preserved education' } });
  assert.equal((await send(payload)).status, 200);
  assert.equal((await User.findById('candidate-c')).education, 'Preserved education');
  assert.equal((await send(payload + ' ')).status, 400);
});
test('recruiter JWT verification rejects expired, tampered and wrong-algorithm tokens', async () => {
  for (const token of [ownerToken + 'x', jwt.sign({ id: owner.id }, process.env.JWT_SECRET, { expiresIn: -1 }), jwt.sign({ id: owner.id }, process.env.JWT_SECRET, { algorithm: 'HS384' })])
    assert.equal((await request('/api/company/analytics', { token })).status, 401);
});
test('recruiter login uses bcrypt and rejects injected credentials', async () => {
  const result = await request('/api/company/login', { method: 'POST', body: { email: 'OWNER@example.test', password: 'safe-test-password' } });
  assert.equal(result.status, 200); assert.ok(result.body.token); assert.equal(result.body.company.password, undefined);
  assert.equal((await request('/api/company/login', { method: 'POST', body: { email: { $ne: '' }, password: 'safe-test-password' } })).status, 400);
  assert.equal((await request('/api/company/login', { method: 'POST', body: { email: 'owner@example.test', password: 'wrong' } })).status, 401);
  assert.equal((await request('/api/company/register', { method: 'POST', body: {} })).status, 400);
});
test('resume processing stores metadata and skills; Cloudinary transport is stubbed, never contacted', async () => {
  cloudinary.config({ cloud_name: 'isolated-test', api_key: 'isolated-test', api_secret: randomBytes(32).toString('hex') });
  const upload = mock.method(cloudinary.uploader, 'upload_stream', (options, callback) => {
    assert.equal(options.type, 'authenticated'); assert.equal(options.resource_type, 'raw');
    return new Writable({ write(chunk, encoding, done) { done(); }, final(done) {
      callback(null, { public_id: 'insiderjobs/resumes/test.pdf', secure_url: 'https://res.cloudinary.com/isolated-test/raw/authenticated/test.pdf' }); done();
    } });
  });
  try {
    const bytes = await readFile(new URL('../../../client/src/assets/sample-corporate-resume.pdf', import.meta.url));
    const form = new FormData(); form.set('resume', new Blob([bytes], { type: 'application/pdf' }), 'resume.pdf');
    const result = await request('/api/users/update-resume', { method: 'POST', candidate: 'candidate-a', form });
    assert.equal(result.status, 200); assert.equal(result.body.processingStatus, 'processed');
    const user = await User.findById('candidate-a');
    assert.equal(user.resumeAsset.publicId, 'insiderjobs/resumes/test.pdf'); assert.ok(user.resumeAnalysis);
    assert.equal(user.toObject().resumeText, undefined);
    const access = await request('/api/users/resume', { candidate: 'candidate-a' });
    assert.equal(access.status, 200); assert.match(access.body.url, /signature=/); assert.match(access.body.url, /expires_at=/);
    assert.equal((await request('/api/users/resume', { candidate: 'candidate-b' })).status, 404);
    const employerAccess=await request('/api/company/applications/'+application.id+'/resume',{token:ownerToken});
    assert.equal(employerAccess.status,200);assert.match(employerAccess.body.url,/expires_at=/);
  } finally { upload.mock.restore(); }
});

test('recruiter job creation and public detail exercise the remaining API endpoint', async () => {
  assert.equal((await request('/api/company/post-job', { method: 'POST', token: ownerToken, body: {} })).status, 400);
  const result = await request('/api/company/post-job', { method: 'POST', token: ownerToken, body: {
    title: 'Endpoint audit fixture', description: '<p>React developer</p>', location: 'Remote', category: 'Programming', level: 'Junior', salary: 100, jobType: 'Contract', workMode: 'Remote',
  } });
  assert.equal(result.status, 201);
  const stored = await Job.findById(result.body.job._id); assert.equal(String(stored.companyId), owner.id);
  const details = await request('/api/jobs/' + stored.id); assert.equal(details.status, 200); assert.equal(details.body.job.title, 'Endpoint audit fixture');
});

test('every candidate and recruiter protected method rejects anonymous and wrong-role requests',async()=>{
  const candidateRoutes=[['GET','user'],['GET','applications'],['GET','recommendations'],['GET','saved-jobs'],['GET','resume'],['PUT','profile'],['POST','apply'],['POST','update-resume'],['PUT','saved-jobs/'+job.id],['DELETE','saved-jobs/'+job.id]];
  const recruiterRoutes=[['GET','company'],['GET','list-jobs'],['GET','analytics'],['GET','applicants'],['GET','applications/'+application.id+'/resume'],['POST','post-job'],['PUT','jobs/'+job.id],['PUT','interviews/'+application.id],['PUT','change-status'],['PUT','change-visibility']];
  for(const [method,path] of candidateRoutes){
    assert.equal((await request('/api/users/'+path,{method})).status,401,path);
    assert.equal((await request('/api/users/'+path,{method,token:ownerToken})).status,401,path);
  }
  for(const [method,path] of recruiterRoutes){
    for(const identity of [{},{candidate:'candidate-a'},{token:'malformed-token'}])
      assert.equal((await request('/api/company/'+path,{method,...identity})).status,401,path);
  }
});

test('ID, body, missing-record, interview and bookmark validation preserve existing records',async()=>{
  const missing=new mongoose.Types.ObjectId().toString(),candidate='candidate-a',token=ownerToken;
  for(const [path,method,body,expected] of [
    ['/api/users/apply','POST',{jobId:'invalid'},400],['/api/users/apply','POST',{jobId:missing},404],
    ['/api/users/saved-jobs/invalid','PUT',{},400],['/api/users/saved-jobs/invalid','DELETE',{},400],
    ['/api/users/saved-jobs/'+missing,'PUT',{},404],['/api/users/saved-jobs/'+missing,'DELETE',{},200],
    ['/api/users/profile','PUT',{skills:{$ne:''}},400],
  ])assert.equal((await request(path,{method,body,candidate})).status,expected,path);
  for(const [path,expected] of [['/api/users/recommendations?jobId=invalid',400],['/api/users/recommendations?jobId='+missing,404]])
    assert.equal((await request(path,{candidate})).status,expected,path);
  for(const [path,body,expected] of [
    ['/api/company/jobs/invalid',{title:'No'},400],['/api/company/jobs/'+missing,{title:'No'},404],
    ['/api/company/jobs/'+job.id,{salary:-1},400],['/api/company/change-visibility',{id:'invalid'},400],
    ['/api/company/change-visibility',{id:missing},404],['/api/company/change-status',{id:missing,status:'Accepted'},404],
    ['/api/company/interviews/'+application.id,{scheduledAt:'2026-01-01',meetingDetails:'Local fixture'},400],
    ['/api/company/interviews/'+application.id,{scheduledAt:new Date(Date.now()-86400000).toISOString(),meetingDetails:'Local fixture'},400],
    ['/api/company/interviews/'+application.id,{scheduledAt:new Date(Date.now()+86400000).toISOString(),meetingDetails:'Local fixture',status:'Invalid'},400],
    ['/api/company/interviews/'+missing,{scheduledAt:new Date(Date.now()+86400000).toISOString(),meetingDetails:'Local fixture'},404],
  ])assert.equal((await request(path,{method:'PUT',body,token})).status,expected,path);
  for(const [id,status] of [['invalid',400],[missing,404]])assert.equal((await request('/api/company/applications/'+id+'/resume',{token})).status,status);
  assert.ok(await Job.exists({_id:job.id}));assert.equal(await JobApplication.countDocuments({jobId:job.id}),1);
  const wrongMethod=await fetch(base+'/api/jobs/'+job.id,{method:'PATCH'});assert.equal(wrongMethod.status,404);
});

test('recruiter registration persists a hashed password and rejects duplicates; storage is explicitly stubbed',async()=>{
  const bytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64');
  const form=()=>{const f=new FormData();for(const [k,v] of Object.entries({name:'Registration fixture',email:'registration@example.test',password:'Isolated-registration-password'}))f.set(k,v);f.set('image',new Blob([bytes],{type:'image/png'}),'logo.png');return f;};
  const transport=mock.method(cloudinary.uploader,'upload_stream',(options,callback)=>new Writable({write(chunk,encoding,done){done();},final(done){callback(null,{public_id:'insiderjobs/logos/registration-fixture',secure_url:'https://example.test/logo.png'});done();}}));
  try{
    const created=await request('/api/company/register',{method:'POST',form:form()});assert.equal(created.status,201);assert.equal(created.body.company.password,undefined);
    const stored=await Company.findOne({email:'registration@example.test'});assert.ok(await bcrypt.compare('Isolated-registration-password',stored.password));
    assert.equal(jwt.verify(created.body.token,process.env.JWT_SECRET,{algorithms:['HS256']}).id,stored.id);
    assert.equal((await request('/api/company/register',{method:'POST',form:form()})).status,409);
    const invalid=new FormData();invalid.set('image',new Blob(['<svg/>'],{type:'image/svg+xml'}),'logo.svg');
    assert.equal((await request('/api/company/register',{method:'POST',form:invalid})).status,400);
    const large=form();large.set('image',new Blob([new Uint8Array(5*1024*1024+1)],{type:'image/png'}),'large.png');
    assert.equal((await request('/api/company/register',{method:'POST',form:large})).status,413);
  }finally{transport.mock.restore();}
});

test('malformed JSON and storage/database failures return safe errors without reflecting diagnostics',async()=>{
  const malformed=await fetch(base+'/api/company/login',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"private-input-sentinel":'});
  assert.equal(malformed.status,400);const parsed=await malformed.json();assert.equal(parsed.message,'Invalid JSON request body');assert.ok(!JSON.stringify(parsed).includes('private-input-sentinel'));
  const failure=mock.method(Job,'find',()=>{throw Error('PRIVATE_DRIVER_SENTINEL');});
  try{const result=await request('/api/jobs');assert.equal(result.status,500);assert.equal(JSON.stringify(result.body).includes('PRIVATE_DRIVER_SENTINEL'),false);}finally{failure.mock.restore();}
  const missing=new FormData();assert.equal((await request('/api/users/update-resume',{method:'POST',candidate:'candidate-a',form:missing})).status,400);
  // Keep this transport-failure fixture separate from the five-per-minute upload quota fixture.
  const before=await User.findById('candidate-b').lean();
  const storage=mock.method(cloudinary.uploader,'upload_stream',(options,callback)=>new Writable({write(chunk,encoding,done){done();},final(done){callback(Error('PRIVATE_STORAGE_SENTINEL'));done();}}));
  try{
    const bytes=await readFile(new URL('../../../client/src/assets/sample-corporate-resume.pdf',import.meta.url)),form=new FormData();
    form.set('resume',new Blob([bytes],{type:'application/pdf'}),'resume.pdf');
    const result=await request('/api/users/update-resume',{method:'POST',candidate:'candidate-b',form});assert.equal(result.status,500);
    assert.equal(JSON.stringify(result.body).includes('PRIVATE_STORAGE_SENTINEL'),false);
    assert.equal((await User.findById('candidate-b')).resume,before.resume);
  }finally{storage.mock.restore();}
  assert.equal((await request('/api/users/update-resume',{method:'POST',candidate:'candidate-a',form:new FormData()})).status,429);
});

test('signed webhook lifecycle validates malformed payloads and safely repeats updates and deletes',async()=>{
  const webhook=new Webhook(process.env.CLERK_WEBHOOK_SECRET);
  const send=async event=>{
    const body=JSON.stringify(event),timestamp=new Date(),id='msg_'+randomBytes(8).toString('hex');
    const response=await fetch(base+'/webhooks',{method:'POST',headers:{'Content-Type':'application/json','svix-id':id,'svix-timestamp':String(Math.floor(timestamp.getTime()/1000)),'svix-signature':webhook.sign(id,timestamp,body)},body});
    recordEndpoint('/webhooks','POST',response.status);return response.status;
  };
  for(const event of [null,{}, {type:'user.deleted',data:{}},{type:'user.updated',data:{id:{$ne:''}}},{type:'user.created',data:{id:'invalid-payload',email_addresses:{bad:true}}}])assert.equal(await send(event),400);
  const data={id:'webhook-lifecycle',first_name:'Fixture',email_addresses:[{id:'email-fixture',email_address:'webhook-lifecycle@example.test'}],primary_email_address_id:'email-fixture',image_url:'https://example.test/a.png'};
  assert.equal(await send({type:'user.created',data}),200);await User.updateOne({_id:data.id},{$set:{education:'Preserve me'}});
  assert.equal(await send({type:'user.updated',data:{...data,first_name:'Updated'}}),200);assert.equal((await User.findById(data.id)).education,'Preserve me');
  assert.equal(await send({type:'user.deleted',data:{id:data.id}}),200);assert.equal(await send({type:'user.deleted',data:{id:data.id}}),200);assert.equal(await User.exists({_id:data.id}),null);
});

test('CORS preflight allows the configured origin and withholds access from an unapproved origin',async()=>{
  const previous=process.env.ALLOWED_ORIGINS;process.env.ALLOWED_ORIGINS='https://allowed.example.test';
  const app=createApp();if(previous===undefined)delete process.env.ALLOWED_ORIGINS;else process.env.ALLOWED_ORIGINS=previous;
  const isolated=app.listen(0,'127.0.0.1');await new Promise(resolve=>isolated.once('listening',resolve));
  try{for(const origin of ['https://allowed.example.test','https://unapproved.example.test']){
    const response=await fetch('http://127.0.0.1:'+isolated.address().port+'/api/users/profile',{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'PUT'}});
    assert.equal(response.status,204);assert.equal(response.headers.get('access-control-allow-origin'),origin.includes('unapproved')?null:origin);
  }}finally{await new Promise(resolve=>isolated.close(resolve));}
});

test('recruiter password recovery prevents enumeration, hashes tokens, expires and consumes tokens once while revoking sessions',async()=>{
  const previous={origin:process.env.RECRUITER_RESET_ORIGIN,key:process.env.RESEND_API_KEY,from:process.env.EMAIL_FROM,fetch:globalThis.fetch};
  process.env.RECRUITER_RESET_ORIGIN='https://staging.example.test';process.env.RESEND_API_KEY='test-only';process.env.EMAIL_FROM='no-reply@example.test';
  const deliveries=[];globalThis.fetch=async(url,options)=>{if(url==='https://api.resend.com/emails'){deliveries.push(JSON.parse(options.body));return {ok:true};}return previous.fetch(url,options);};
    const token=randomBytes(32).toString('hex');
  try {
    const company=await Company.create({name:'Recovery test',email:'recovery@example.test',image:'https://example.test/a.png',password:await bcrypt.hash('original-password',4)});
    const requestPasswordReset='request',resetPassword='confirm';
    const invoke=async(action,body)=>{const {status,body:content}=await request(`/api/company/password-reset/${action}`,{method:'POST',body});return {status,content};};
    const known=await invoke(requestPasswordReset,{email:company.email});
    const unknown=await invoke(requestPasswordReset,{email:'absent@example.test'});
    assert.equal(known.status,202);assert.deepEqual(known.content,unknown.content);assert.equal(deliveries.length,1);
    const stored=await Company.findById(company._id).select('+resetTokenHash +resetTokenExpiresAt').lean();
    assert.notEqual(stored.resetTokenHash,token);assert.equal(stored.resetTokenHash.length,64);
    assert.match(deliveries[0].text,/recruiter-reset#token=/);assert.doesNotMatch(JSON.stringify(known.content),/[a-f0-9]{64}/);

    const oldToken=jwt.sign({id:company.id,tokenVersion:0},process.env.JWT_SECRET,{expiresIn:'1h'});
    const sentToken=deliveries[0].text.match(/#token=([a-f0-9]{64})/)[1];
    const reset=await invoke(resetPassword,{token:sentToken,password:'new-secure-password'});assert.equal(reset.status,200);
    const reused=await invoke(resetPassword,{token:sentToken,password:'another-secure-password'});assert.equal(reused.status,400);
    assert.equal(await bcrypt.compare('new-secure-password',(await Company.findById(company._id)).password),true);
    const oldSession=await request('/api/company/analytics',{token:oldToken});assert.equal(oldSession.status,401);
    const login=await request('/api/company/login',{method:'POST',body:{email:company.email,password:'new-secure-password'}});assert.equal(login.status,200);

    await Company.updateOne({_id:company._id},{$set:{resetTokenHash:createHash('sha256').update(token).digest('hex'),resetTokenExpiresAt:new Date(Date.now()-1000)}});
    assert.equal((await invoke(resetPassword,{token,password:'another-secure-password'})).status,400);
    const parallel=randomBytes(32).toString('hex');await Company.updateOne({_id:company._id},{$set:{resetTokenHash:createHash('sha256').update(parallel).digest('hex'),resetTokenExpiresAt:new Date(Date.now()+60000)}});
    const results=await Promise.all([invoke(resetPassword,{token:parallel,password:'parallel-password-one'}),invoke(resetPassword,{token:parallel,password:'parallel-password-two'})]);
    assert.deepEqual(results.map(item=>item.status).sort(),[200,400]);
    assert.equal((await invoke(resetPassword,{token:parallel,password:'short'})).status,400);
  } finally {globalThis.fetch=previous.fetch;for(const [key,value] of Object.entries({RECRUITER_RESET_ORIGIN:previous.origin,RESEND_API_KEY:previous.key,EMAIL_FROM:previous.from})){if(value===undefined)delete process.env[key];else process.env[key]=value;}}
});

test('Preview without storage rejects uploads before parsing or writing', async () => {
  const old = process.env.VERCEL_ENV;
  process.env.VERCEL_ENV = 'preview';
  try {
    const registration = await request('/api/company/register', { method: 'POST', body: {} });
    const resume = await request('/api/users/update-resume', { method: 'POST', candidate: 'candidate-a', body: {} });
    for (const result of [registration, resume]) {
      assert.equal(result.status, 503);
      assert.equal(result.body.code, 'STORAGE_UNAVAILABLE');
    }
  } finally { if (old === undefined) delete process.env.VERCEL_ENV; else process.env.VERCEL_ENV = old; }
});
