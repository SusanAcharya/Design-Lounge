// Runs after `astro build`. Builds the script the site check injects into the page it checks:
// - dist/_check/analyze.js: mcp/src/check-page.mjs and the review code it uses, as one browser script.
// - dist/_check/axe.min.js: axe-core, for the accessibility pass.
// The review code stays in mcp/src, so the local review_page and the website check run the same rules.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist', '_check');
fs.mkdirSync(out, { recursive: true });

// slop.mjs imports node:fs and node:path for reading DESIGN.md beside a local file. The check never reads a file,
// so those imports get an empty module.
const stub = { name: 'node-stub', setup(b) { b.onResolve({ filter: /^(?:node:)?(?:fs|path)$/ }, () => ({ path: 'stub', namespace: 'stub' })); b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export default {};', loader: 'js' })); } };

const result = await build({
  entryPoints: [path.join(root, 'mcp', 'src', 'check-page.mjs')],
  outfile: path.join(out, 'analyze.js'),
  bundle: true, format: 'iife', platform: 'browser', target: 'es2022', minify: true, legalComments: 'none',
  plugins: [stub], metafile: true, logLevel: 'warning',
});
fs.copyFileSync(path.join(root, 'node_modules', 'axe-core', 'axe.min.js'), path.join(out, 'axe.min.js'));
const size = Object.values(result.metafile.outputs)[0].bytes;
console.log(`build-check: dist/_check/analyze.js ${(size / 1024).toFixed(0)} KB, axe.min.js copied`);
