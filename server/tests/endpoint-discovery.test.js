import { test } from 'node:test';
import assert from 'node:assert/strict';
import { discoverApiEndpoints, endpointKey } from '../scripts/discover-api-endpoints.js';
import {createApp} from '../app.js';

test('endpoint inventory includes routers mounted after authorization middleware', async () => {
  const endpoints = await discoverApiEndpoints();
  assert.equal(endpointKey(endpoints, 'GET', '/api/admin/statistics'), 'GET /api/admin/statistics');
  assert.equal(endpointKey(endpoints, 'PUT', '/api/admin/jobs/123/moderation'), 'PUT /api/admin/jobs/:id/moderation');
  assert.equal(endpointKey(endpoints, 'POST', '/api/jobs/123/report'), 'POST /api/jobs/:id/report');
  assert.equal(endpointKey(endpoints, 'GET', '/api/company/analytics'), 'GET /api/company/analytics');
});

test('source inventory accounts for every registered runtime method and nested router layer',async()=>{
  const app=createApp({identityMiddleware:(req,res,next)=>next()}),actual=[];
  const walk=stack=>{for(const layer of stack){if(layer.route){for(const [method,enabled] of Object.entries(layer.route.methods))if(enabled)actual.push(method.toUpperCase());}else if(layer.handle?.stack)walk(layer.handle.stack);}};
  walk(app.router.stack);
  const entries=await discoverApiEndpoints();
  assert.equal(actual.length,entries.length);
  assert.deepEqual(actual.sort(),entries.map(entry=>entry.method).sort());
});
