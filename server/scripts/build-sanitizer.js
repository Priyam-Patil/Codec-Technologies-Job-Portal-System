import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

// Keep the maintained sanitizer and namespace-aware parser security fixes.
// Vercel's runtime require hook cannot load the parser's ESM from sanitize-html's
// CommonJS entry. Bundle this pure-JS dependency boundary at build time instead.
await build({
  absWorkingDir: fileURLToPath(new URL('../', import.meta.url)),
  entryPoints: ['sanitize-html'],
  outfile: fileURLToPath(new URL('../dist/sanitize-html.cjs', import.meta.url)),
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node22',
  legalComments: 'inline',
});
console.log('Built server sanitizer bundle');
