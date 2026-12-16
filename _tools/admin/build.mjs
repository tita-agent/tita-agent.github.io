// Run npm ci --ignore-scripts && npm run build from _tools/admin.
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
const deps = ['dompurify', 'marked', 'yaml'];
const notices = await Promise.all(deps.map(async dep => {
  const base = 'node_modules/' + dep + '/';
  const {version} = JSON.parse(await readFile(base + 'package.json', 'utf8'));
  return dep + ' ' + version + '\n\n' + (await readFile(base + 'LICENSE', 'utf8')).trim();
}));
await writeFile('../../admin/licenses.txt', notices.join('\n\n--------\n\n') + '\n');
await build({
  stdin: {
    contents: `export { default as purify } from 'dompurify';
               export { marked } from 'marked';
               export { parseDocument, isMap } from 'yaml';`,
    resolveDir: process.cwd()
  },
  format: 'esm', platform: 'browser', minify: true, bundle: true,
  banner: { js: '/*! Third-party licenses are in licenses.txt. */' },
  outfile: '../../admin/vendor.js'
});
