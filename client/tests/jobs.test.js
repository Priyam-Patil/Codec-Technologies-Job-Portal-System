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
