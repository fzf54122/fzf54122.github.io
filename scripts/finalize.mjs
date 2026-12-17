import {cp, mkdir, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {finalizeHomepage} from './homepage.mjs';

const root = path.resolve('.');
const dist = path.join(root, 'dist');
const refs = path.join(root, 'reference-recreation');
const products = JSON.parse(await readFile(path.join(root, 'src/products.json'), 'utf8'));
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const runtimeTag = '<script type="module" src="/site-runtime.js"></script>';
const owner = 'https://github.com/fzf54122';
const identity = (html, title, description, canonical = 'https://fzf54122.github.io/') => html
  .replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g, '')
  .replace(/<title\b[^>]*>[\s\S]*?<\/title>/, `<title>${escape(title)}</title>`)
  .replace(/<link\b[^>]*rel="canonical"[^>]*>/, `<link rel="canonical" href="${canonical}">`)
  .replace(/<meta\b[^>]*(?:name|property)="(?:description|og:description|twitter:description)"[^>]*>/g, tag => tag.replace(/content="[^"]*"/, `content="${escape(description)}"`))
  .replace(/<meta\b[^>]*(?:name|property)="(?:og:title|twitter:title)"[^>]*>/g, tag => tag.replace(/content="[^"]*"/, `content="${escape(title)}"`))
  .replace(/<meta\b[^>]*property="og:url"[^>]*>/g, `<meta property="og:url" content="${canonical}">`)
  .replace(/<meta\b[^>]*property="og:site_name"[^>]*>/g, '<meta property="og:site_name" content="fzf">')
  .replace(/<meta\b[^>]*name="author"[^>]*>/g, '<meta name="author" content="fzf">')
  .replace(/<meta\b[^>]*(?:name|property)="(?:og:image[^" ]*|twitter:image[^" ]*)"[^>]*>/g, '')
  .replace(/<link\b[^>]*rel="(?:icon|shortcut icon|apple-touch-icon|manifest|alternate)"[^>]*>/g, '')
  .replace('</head>', '<link rel="icon" href="/owner.svg" type="image/svg+xml"></head>');
const mark = (item, size = 22) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><text x="12" y="18" text-anchor="middle" fill="currentColor" font-family="sans-serif" font-size="20">${escape(item.name[0])}</text></svg>`;
// An original fox head: upright ears, a tapered muzzle, and open eyes at favicon scale.
const mascot = (size = 52, favicon = false) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${size}" height="${size}" fill="${favicon ? '#fafafc' : 'currentColor'}" aria-hidden="true">${favicon ? '<path d="M0 0H32V32H0Z" fill="#09090b"/>' : ''}<path fill-rule="evenodd" d="M3 2 12 8H20L29 2 28 18 23 24 16 30 9 24 4 18Z M8 14H12V16L11 17H9L8 16Z M20 14H24V16L23 17H21L20 16Z M14 22H18L16 24Z"/></svg>`;
await rm(dist, {recursive:true, force:true});
await mkdir(dist, {recursive:true});
await cp(path.join(refs, 'stencil'), dist, {recursive:true});
const stencil = await readFile(path.join(refs, 'stencil/index.html'), 'utf8');

// Repeat only the recovered product-star node; retain the captured footer and layout.
const stars = [...stencil.matchAll(/<a\b[^>]*class="landing-star[^>]*>[\s\S]*?<\/a>/g)];
if (stars.length !== 2) throw new Error('Expected the two captured Stencil product stars.');
const positions = [[18,24],[48,40],[65,30],[22,57],[48,16],[78,55],[31,75],[58,74],[68,41]];
const homeStars = products.map((item, index) => stars[index % 2][0]
  .replace(/data-hk="[^"]*"/g, '')
  .replace(/href="[^"]*"/, `href="https://fzf54122.github.io/${escape(item.repo)}/" aria-label="${escape(item.name)}"`)
  .replace(' rel="external"', '')
  .replace(/<span class="landing-star-logo">[\s\S]*?<\/span>/, `<span class="landing-star-logo">${mark(item, 21)}</span>`)
  .replace(/<span class="landing-star-label">[\s\S]*?<\/span>/, `<span class="landing-star-label">${escape(item.name)} ↗</span>`)
  .replace(/style="[^"]*"/, `style="--star-chars:${item.name.length + 2};--star-x:${positions[index][0]}%;--star-y:${positions[index][1]}%"`))
  .join('');
let home = stencil.slice(0, stars[0].index) + homeStars + stencil.slice(stars[1].index + stars[1][0].length);
home = home.replace('class="landing-stage landing-intro"', 'class="landing-stage"')
  .replace('</head>', `<style>
.landing-star { color: #7ce8d1; }
.landing-star-icon { filter: drop-shadow(0 1px 3px #09090b) drop-shadow(0 0 2px #09090b); }
.landing-stage .st-poster::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(to top, #09090b, #09090b8c 64px, transparent 128px);
}
.landing-star:focus-visible { color: #fff; background: rgb(9 9 11 / 85%); z-index: 2; }
.landing-star:hover { color: #fff; z-index: 2; }
.landing-star-label {
  background: #09090b;
  border-radius: 2px;
  box-shadow: 0 0 0 5px #09090b, 0 0 12px 8px rgb(9 9 11 / 92%);
  text-shadow: 0 1px 4px #000, 0 0 9px #000;
}
@media (max-width: 640px) {
  .landing-foot { bottom: 11% !important; flex-direction: row !important; gap: 20px !important; left: 50% !important; transform: translateX(-50%) !important; }
  .landing-lockup { font-size: 30px !important; }
  .landing-actions { flex-shrink: 0; }
  #home-language { white-space: nowrap; }
  .landing-star-label { position: absolute; left: 43px; padding: 8px; margin: 0; background: #09090b; }
  .landing-star:nth-of-type(3n) .landing-star-label { left: auto; right: 43px; }
  .landing-star:nth-of-type(1) { --star-x: 17% !important; --star-y: 17% !important; }
  .landing-star:nth-of-type(2) { --star-x: 48% !important; --star-y: 28% !important; }
  .landing-star:nth-of-type(3) { --star-x: 74% !important; --star-y: 21% !important; }
  .landing-star:nth-of-type(4) { --star-x: 21% !important; --star-y: 40% !important; }
  .landing-star:nth-of-type(5) { --star-x: 52% !important; --star-y: 49% !important; }
  .landing-star:nth-of-type(6) { --star-x: 81% !important; --star-y: 37% !important; }
  .landing-star:nth-of-type(7) { --star-x: 17% !important; --star-y: 65% !important; }
  .landing-star:nth-of-type(8) { --star-x: 48% !important; --star-y: 70% !important; }
  .landing-star:nth-of-type(9) { --star-x: 80% !important; --star-y: 61% !important; }
}
@media (max-width: 640px) and (max-height: 580px) {
  .landing-star:nth-of-type(3) { --star-y: 17% !important; }
}
@media (hover: none) {
  .landing-star-glyph { opacity: 1 !important; }
  .landing-star-logo { opacity: 0 !important; }
  .landing-star-label { clip-path: inset(0 100% 0 0) !important; }
  .landing-star:focus .landing-star-glyph,
  .landing-star[data-pointer="mouse"]:hover .landing-star-glyph { opacity: 0 !important; }
  .landing-star:focus .landing-star-logo,
  .landing-star[data-pointer="mouse"]:hover .landing-star-logo { opacity: 1 !important; }
  .landing-star:focus .landing-star-label,
  .landing-star[data-pointer="mouse"]:hover .landing-star-label { clip-path: inset(0) !important; }
}
</style></head>`)
  .replace('</body>', runtimeTag + '</body>');
home = home.replace(/<script\b(?![^>]*site-runtime\.js)[^>]*>[\s\S]*?<\/script>/g, '')
  .replace(/<link\b[^>]*rel="modulepreload"[^>]*>/g, '');
home = identity(home, 'fzf — Open-source software', 'Nine independent open-source software projects by fzf.')
  .replace(/>Stencil Labs</g, '>fzf<').replace(/>Stencil</g, '>fzf<')
  .replace(/title="Stencil Labs"/g, 'title="fzf"').replace(/alt="Stencil Labs"/g, 'alt="fzf"')
  .replace(/<h1 class="landing-word">Stencil<\/h1>/, '<h1 class="landing-word">fzf</h1>')
  .replace(/© 2026 Stencil Labs, Inc\./g, '© 2026 fzf')
  .replace(/href="https:\/\/stencil\.so\/legal\/(?:terms|privacy)"/g, `href="${owner}"`)
  .replace(/href="https:\/\/github\.com\/stencil-hq"/g, `href="${owner}"`)
  .replace(/href="https:\/\/stencil\.so\/"/g, 'href="/"')
  .replace(/href="https:\/\/x\.com\/stencil_labs"/g, `href="${owner}"`)
  .replace(/href="https:\/\/stencil\.so\/(?:about|blog)"/g, '#')
  .replace(/>Terms<\/a>/g, '>GitHub</a>').replace(/>Privacy<\/a>/g, '>Profile</a>')
  .replace(/<a class="landing-blog-link" href="#">Blog <span aria-hidden="true">→<\/span><\/a>/g, '')
  .replace(/<a class="landing-about-link" href="#"><span class="landing-about-label">About us<\/span><span aria-hidden="true" class="landing-about-arrow">→<\/span><\/a>/g, '')
  .replace(/<a\b[^>]*class="landing-blog-link"[^>]*>[\s\S]*?<\/a>/g, '')
  .replace(/<a\b[^>]*class="landing-about-link"[^>]*>[\s\S]*?<\/a>/g, '')
  .replace(/<meta\b[^>]*name="twitter:site"[^>]*>/g, '')
  .replace(/href="https:\/\/stencil\.so\/rss\.xml"/g, '#')
  .replace(/<a\b[^>]*href="#"[^>]*>\s*<\/a>/g, '')
  .replace(/<svg\b[^>]*class="st-mark[\s\S]*?<\/svg>/, mascot());
await writeFile(path.join(dist, 'index.html'), home);
await finalizeHomepage(dist);

// Reuse the exact captured fallback painter without loading the original app hydrators.
const captured = await readFile(path.join(refs, 'stencil/_build/assets/TernMark-CLi9Jsi6.js'), 'utf8');
const start = captured.indexOf('const mt=');
const end = captured.indexOf('var _t=');
if (start < 0 || end < start) throw new Error('Captured poster fallback painter not found.');
const runtime = await readFile(path.join(root, 'scripts/site-runtime.js'), 'utf8');
await writeFile(path.join(dist, 'site-runtime.js'), captured.slice(start, end) + '\n' + runtime.slice(0, runtime.indexOf('const data =')).replace("document.querySelector('#product-data') ? '/omp/assets/poster-DKlr3gMi.js' : '/_build/assets/poster-BR_uqdPb.js'", "'/_build/assets/poster-BR_uqdPb.js'"));
await writeFile(path.join(dist, 'owner.svg'), mascot(32, true));
// Keep only resources used by our static DOM and isolated poster controller.
for (const file of await readdir(dist)) {
  if (!['index.html', '_build', 'site-runtime.js', 'owner.svg'].includes(file)) await rm(path.join(dist, file), {recursive:true, force:true});
}
for (const file of await readdir(path.join(dist, '_build/assets'))) {
  if (file.endsWith('.js') && file !== 'poster-BR_uqdPb.js') await rm(path.join(dist, '_build/assets', file));
}
await writeFile(path.join(dist, '.nojekyll'), '');
console.log(`Captured Stencil homepage: ${products.length} standalone product Pages links.`);
