// @Time    : 2026/12/15 15:55
// @Author  : fzf
// @FileName: finalize.mjs
// @Software: 野火实验室官网
import { readFile, writeFile } from 'node:fs/promises';
const products = JSON.parse(await readFile('src/products.json', 'utf8'));
const repo = process.env.PRODUCT_REPO;
const product = products.find(item => item.repo === repo);
if (repo && !product) throw new Error(`Unknown public product: ${repo}`);
let html = await readFile('dist/index.html', 'utf8');
const escape = value => value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if (product) {
  html = html.replace('<head>', `<head><meta name="product-repo" content="${product.repo}">`)
    .replace(/<title>.*?<\/title>/, `<title>${escape(product.name)} — ${escape(product.highlight)} | 野火实验室</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${escape(product.description)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${escape(product.name + ' — ' + product.highlight)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${escape(product.description)}`);
}
await writeFile('dist/index.html', html);
await writeFile('dist/.nojekyll', '');
await writeFile('dist/404.html', '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>页面未找到 · 野火实验室</title><body style="background:#080b0b;color:#b9e99a;font:20px sans-serif;padding:10vw"><h1>这团火星还没有找到。</h1><a style="color:inherit" href="https://fzf54122.github.io/">返回野火实验室 →</a></body></html>');
console.log(`Finalized ${product?.repo || 'studio homepage'}`);
