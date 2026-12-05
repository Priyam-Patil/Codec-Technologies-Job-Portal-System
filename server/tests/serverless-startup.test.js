import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

test('application imports and sanitizes when CommonJS-to-ESM require is disabled', async () => {
  const code = `
    const { cleanHtml } = await import('./utils/validation.js');
    const result = cleanHtml('<p>React</p><svg><textarea><img src=x onerror=alert(1)></textarea></svg><script>alert(1)</script>');
    if (result !== '<p>React</p>') throw Error('Sanitizer boundary failed');
    const { createApp } = await import('./app.js');
    if (typeof createApp !== 'function') throw Error('Application import failed');
    console.log('SERVERLESS_IMPORT_OK');
  `;
  const { stdout } = await promisify(execFile)(process.execPath,
    ['--no-experimental-require-module', '--input-type=module', '-e', code], {
      cwd: fileURLToPath(new URL('../', import.meta.url)), timeout: 20000,
    });
  assert.match(stdout, /SERVERLESS_IMPORT_OK/);
});
