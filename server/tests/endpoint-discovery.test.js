import { test } from 'node:test';
import assert from 'node:assert/strict';
import { discoverApiEndpoints, endpointKey } from '../scripts/discover-api-endpoints.js';

test('endpoint inventory includes routers mounted after authorization middleware', async () => {
  const endpoints = await discoverApiEndpoints();
  assert.equal(endpointKey(endpoints, 'GET', '/api/admin/statistics'), 'GET /api/admin/statistics');
  assert.equal(endpointKey(endpoints, 'PUT', '/api/admin/jobs/123/moderation'), 'PUT /api/admin/jobs/:id/moderation');
  assert.equal(endpointKey(endpoints, 'POST', '/api/jobs/123/report'), 'POST /api/jobs/:id/report');
  assert.equal(endpointKey(endpoints, 'GET', '/api/company/analytics'), 'GET /api/company/analytics');
});
