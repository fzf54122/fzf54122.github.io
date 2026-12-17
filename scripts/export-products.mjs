import {mkdir, readFile, writeFile, cp} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const products = JSON.parse(await readFile(path.join(root, 'src/products.json'), 'utf8'));
const translations = JSON.parse(await readFile(path.join(root, 'src/product-locales.json'), 'utf8'));
const args = process.argv.slice(2);
const value = flag => args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined;
const selected = value('--product') || process.env.PRODUCT_REPO;
const output = value('--output');
if (output && !selected) throw new Error('Specify --product when using --output');
const capture = await readFile(path.join(root, 'reference-recreation/stencil/_build/assets/TernMark-CLi9Jsi6.js'), 'utf8');
const fallback = capture.slice(capture.indexOf('const mt='), capture.indexOf('var _t='));
const renderer = await readFile(path.join(root, 'scripts/site-runtime.js'), 'utf8');
const poster = renderer.slice(0, renderer.indexOf('const data =')).replace("document.querySelector('#product-data') ? '/omp/assets/poster-DKlr3gMi.js' : '/_build/assets/poster-BR_uqdPb.js'", "'./assets/poster-DKlr3gMi.js'");
const localization = await readFile(path.join(root, 'scripts/product-locale-runtime.js'), 'utf8');
const reference = path.join(root, 'reference-recreation/omp');
const fonts = (await readFile(path.join(reference, 'assets/fonts.css'), 'utf8')).replaceAll('/omp/assets/', './');
const favicon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#09090b" d="M0 0H32V32H0Z"/><path fill="#fafafc" fill-rule="evenodd" d="M3 2 12 8H20L29 2 28 18 23 24 16 30 9 24 4 18Z M8 14H12V16L11 17H9L8 16Z M20 14H24V16L23 17H21L20 16Z M14 22H18L16 24Z"/></svg>';
const matches = products.filter(p => !selected || [p.repo, p.slug, p.sourceRepo].includes(selected));
if (!matches.length) throw new Error('No matching product ' + selected);
for (const p of matches) {
  const dest = output ? path.resolve(output) : path.resolve(root, '../product-sites', p.sourceRepo || p.repo, 'product-page');
  const content = translations[p.repo];
  if (!content) throw new Error('Missing translation ' + p.repo);
  await mkdir(path.join(dest, 'assets'), {recursive: true});
  await cp(path.join(root, 'scripts/product-build.mjs'), path.join(dest, 'build.mjs'));
  await cp(path.join(root, 'scripts/product.css'), path.join(dest, 'assets/product.css'));
  await cp(path.join(reference, 'index.html'), path.join(dest, 'template.html'));
  const {name, repo, color} = p;
  await writeFile(path.join(dest, 'product.json'), JSON.stringify({name, repo, color}, null, 2) + '\n');
  await writeFile(path.join(dest, 'translations.json'), JSON.stringify({[repo]: content}, null, 2) + '\n');
  await writeFile(path.join(dest, 'runtime.js'), fallback + '\n' + poster + '\n' + localization);
  await writeFile(path.join(dest, 'owner.svg'), favicon);
  for (const file of ['index-DNhpW71l.css', 'Geist.woff2', 'JetBrains-Mono.woff2', 'poster-DKlr3gMi.js', 'poster_bg-DAFj3nST.wasm']) {
    await cp(path.join(reference, 'assets', file), path.join(dest, 'assets', file));
  }
  await writeFile(path.join(dest, 'assets/fonts.css'), fonts);
  const ignore = path.resolve(dest, '../.gitignore');
  let text = '';
  try { text = await readFile(ignore, 'utf8'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (!text.split('\n').includes('/product-page/dist/')) await writeFile(ignore, text + (text.endsWith('\n') || !text ? '' : '\n') + '/product-page/dist/\n');
  console.log(`${repo}: ${dest}`);
}
