import test from 'node:test';
import assert from 'node:assert/strict';
import { readJobsResponse, createJobsLoader } from '../src/lib/jobs.js';

test('existing success/jobs envelope is preserved and invalid payloads fail explicitly', () => {
  const jobs = [{ _id: 'visible', title: 'Developer', category: 'Programming', location: 'Pune' }];
  assert.equal(readJobsResponse({ success: true, jobs }), jobs);
  assert.deepEqual(readJobsResponse({ success: true, jobs: [] }), []);
  for (const payload of ['<html>frontend</html>', { success: true }, { success: true, jobs: {} }]) assert.throws(() => readJobsResponse(payload), /API|compatibility/);
  assert.throws(() => readJobsResponse({ success: false, message: 'Unavailable' }), /Unavailable/);
});

test('concurrent reads share one request and failed reads can be retried', async () => {
  let requests = 0, resolve;
  const load = createJobsLoader({ get: () => { requests++; return new Promise(done => { resolve = done; }); } }, '/api/jobs');
  const first = load(), second = load();
  assert.equal(first, second); assert.equal(requests, 1);
  resolve({ data: { success: true, jobs: [] } }); await first;
  const next = load(); assert.equal(requests, 2); resolve({ data: { success: true, jobs: [] } }); await next;
  let attempts = 0;
  const retry = createJobsLoader({ get: async () => { if (++attempts === 1) throw new Error('Network unavailable'); return { data: { success: true, jobs: [] } }; } }, '/api/jobs');
  await assert.rejects(retry(), /Network unavailable/); assert.deepEqual(await retry(), []); assert.equal(attempts, 2);
});

test('transient startup failures recover automatically with shared bounded backoff', async () => {
  let requests = 0;
  const delays = [], progress = [];
  const jobs = [{ _id: 'real-response-contract' }];
  const load = createJobsLoader({ get: async () => {
    requests++;
    if (requests === 1) throw Object.assign(new Error('timeout'), { code: 'ECONNABORTED' });
    if (requests === 2) throw Object.assign(new Error('starting'), { response: { status: 503 } });
    return { data: { success: true, jobs } };
  } }, '/api/jobs', { wait: async ms => { delays.push(ms); }, onRetry: info => progress.push(info.attempt) });
  const first = load(); assert.equal(first, load());
  assert.equal(await first, jobs); assert.equal(requests, 3);
  assert.deepEqual(delays, [1000, 2000]); assert.deepEqual(progress, [2, 3]);
});

test('startup retries stop at five requests and manual Retry starts a fresh bounded read', async () => {
  let requests = 0, unavailable = true; const delays = [];
  const load = createJobsLoader({ get: async () => {
    requests++; if (unavailable) throw Object.assign(new Error('offline service'), { code: 'ERR_NETWORK' });
    return { data: { success: true, jobs: [] } };
  } }, '/api/jobs', { wait: async ms => { delays.push(ms); } });
  await assert.rejects(load(), /offline service/);
  assert.equal(requests, 5); assert.deepEqual(delays, [1000, 2000, 4000, 8000]);
  unavailable = false; assert.deepEqual(await load(), []); assert.equal(requests, 6);
});

test('offline, permanent HTTP, configuration and invalid successful responses are not retried', async () => {
  for (const error of [
    Object.assign(new Error('unauthorized'), { response: { status: 401 } }),
    Object.assign(new Error('missing'), { response: { status: 404 } }),
    Object.assign(new Error('rate limited'), { response: { status: 429 } }),
    Object.assign(new Error('configuration'), { code: 'ERR_API_CONFIGURATION' }),
  ]) {
    let calls = 0;
    const load = createJobsLoader({ get: async () => { calls++; throw error; } }, '/api/jobs');
    await assert.rejects(load()); assert.equal(calls, 1);
  }
  let calls = 0;
  await assert.rejects(createJobsLoader({ get: async () => { calls++; throw Object.assign(new Error('offline'), { code: 'ERR_NETWORK' }); } }, '/api/jobs', { isOnline: () => false })());
  assert.equal(calls, 1);
  calls = 0;
  await assert.rejects(createJobsLoader({ get: async () => { calls++; return { data: '<html>wrong service</html>' }; } }, '/api/jobs')(), /API/);
  assert.equal(calls, 1);
});
