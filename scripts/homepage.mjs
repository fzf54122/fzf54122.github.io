import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';

// Keep the captured Stencil DOM and styles; only change destinations and labels.
export async function finalizeHomepage(dist) {
  const file = path.join(dist, 'index.html');
  let html = await readFile(file, 'utf8');
  html = html.replace(/<html\b[^>]*>/, '<html lang="zh-CN">')
    .replace(/<title>[^<]*<\/title>/, '<title>fzf — 独立开源作品</title>')
    .replace(/content="Nine independent open-source software projects by fzf\."/g, 'content="fzf 的九个独立开源项目。"')
    .replace('</head>', `<style>
.home-intro{position:absolute;z-index:2;left:clamp(28px,7vw,112px);top:clamp(36px,10vh,118px);max-width:min(720px,78vw);pointer-events:none;color:#fafafc}
.landing-star[href*="proof-runner"]{--star-x:14%!important;--star-y:64%!important}
.landing-star[href*="folio-launcher"]{--star-x:66%!important;--star-y:15%!important}
.landing-star[href*="lilt-cli"]{--star-x:60%!important;--star-y:45%!important}
.landing-star--tern[href*="proof-runner"]{--star-x:14%!important;--star-y:72%!important;left:round(calc(var(--star-x) - 22px),1px)!important;top:round(calc(var(--star-y) - 22px),1px)!important}
.landing-star--omp[href*="pulse-monitor"]{--star-x:40%!important;--star-y:64%!important;left:round(calc(var(--star-x) - 22px),1px)!important;top:round(calc(var(--star-y) - 22px),1px)!important}
.home-kicker{margin:0 0 18px;color:#52d8c1;font:11px/1.4 var(--st-font-mono);letter-spacing:.14em;text-transform:uppercase}
.home-intro h2{margin:0;font:600 clamp(36px,5vw,64px)/.98 Instrument Sans,sans-serif;letter-spacing:-.045em}
.home-intro p{max-width:520px;margin:20px 0 0;color:#d0d0db;font:400 clamp(15px,1.45vw,18px)/1.65 Instrument Sans,sans-serif;letter-spacing:.005em}
.home-index{margin-top:26px;color:#aaaab9;font:11px/1.5 var(--st-font-mono);letter-spacing:.08em}
.landing-star{z-index:1;min-height:42px;padding:10px 14px;background:rgba(8,8,13,.72);border:1px solid color-mix(in srgb,var(--star-rim) 42%,transparent);border-radius:2px;backdrop-filter:blur(8px);font-size:13px;gap:10px;transition:background .16s ease,border-color .16s ease,transform .16s ease}
.landing-star:hover,.landing-star:focus-visible{background:rgba(14,14,21,.94);border-color:var(--star-rim);transform:translateY(-2px)}
.landing-star-label{clip-path:none!important;color:#fafafc;font-size:12px;letter-spacing:.1em;text-shadow:0 1px 8px #000}
.landing-star-icon{height:24px;width:24px}
.landing-star-logo{opacity:1!important}.landing-star-glyph{opacity:0!important}
.landing-foot{z-index:3}.landing-lockup{font-size:clamp(44px,4vw,64px)}.landing-word{font-weight:700;letter-spacing:-.045em}
@media(max-width:640px){.home-intro{left:24px;top:28px;max-width:calc(100vw - 48px)}.home-kicker{margin-bottom:12px}.home-intro h2{font-size:clamp(36px,10vw,54px)}.home-intro p{margin-top:12px;max-width:340px;font-size:15px}.home-index{margin-top:12px}.landing-star{min-height:36px;padding:7px 9px;font-size:11px}.landing-star-label{font-size:10px}.landing-star-icon{height:20px;width:20px}.landing-star[href*="folio-launcher"]{--star-x:13%!important;--star-y:53%!important}.landing-star[href*="proof-runner"]{--star-x:41%!important;--star-y:53%!important}.landing-star[href*="siskin"]{--star-x:69%!important;--star-y:53%!important}.landing-star[href*="pulse-monitor"]{--star-x:69%!important;--star-y:64%!important}.landing-star[href*="lilt-cli"]{--star-x:41%!important;--star-y:64%!important}.landing-star[href*="keel/"]{--star-x:69%!important;--star-y:64%!important}.landing-star[href*="tandem-sync"]{--star-x:13%!important;--star-y:75%!important}.landing-star[href*="facet-api"]{--star-x:41%!important;--star-y:75%!important}.landing-star[href*="echo-tcp"]{--star-x:69%!important;--star-y:75%!important}.landing-foot{bottom:18px!important;left:24px!important;transform:none!important;gap:14px!important}.landing-lockup{font-size:32px!important}.landing-links{gap:4px!important}}
</style></head>`)
    .replace('<div data-hk="0000000100000000000240" class="st-poster"><canvas aria-hidden="true" class="st-poster-layer"></canvas><canvas aria-hidden="true" class="st-poster-layer"></canvas></div><!--/-->', '<div data-hk="0000000100000000000240" class="st-poster"><canvas aria-hidden="true" class="st-poster-layer"></canvas><canvas aria-hidden="true" class="st-poster-layer"></canvas></div><!--/--><section class="home-intro" aria-labelledby="home-title"><p class="home-kicker" data-home-kicker>独立制作 · 开源发布</p><h2 id="home-title" data-home-title>让好工具各自闪耀。</h2><p data-home-copy>fzf 是一个独立开发者工作室，持续打造专注、实用、开放的开发者工具。探索九个项目，前往各自的产品主页。</p><p class="home-index" data-home-index>九个项目 <span aria-hidden="true">/</span> 九个独立主页 <span aria-hidden="true">↘</span></p></section>')
    .replace(/content="fzf — Open-source software"/g, 'content="fzf — 独立开源作品"')
    .replace(/>Profile<\/a>/g, '>个人主页</a>')
    .replace('<div class="landing-actions">', '<div class="landing-actions"><a class="landing-blog-link" id="home-language" href="?lang=en" aria-label="Switch to English">EN <span aria-hidden="true">→</span></a>');
  const runtime = `
const languageLink = document.querySelector('#home-language');
const profileLinks = [...document.querySelectorAll('a')].filter(link => link.textContent === '个人主页');
const title = document.querySelector('title');
const metadata = [...document.querySelectorAll('meta')].filter(meta => /^(?:description|og:description|twitter:description|og:title|twitter:title)$/.test(meta.name || meta.getAttribute('property') || ''));
const homeCopy = {
  zh: ['独立制作 · 开源发布', '让好工具各自闪耀。', 'fzf 是一个独立开发者工作室，持续打造专注、实用、开放的开发者工具。探索九个项目，前往各自的产品主页。', '九个项目　/　九个独立主页　↘'],
  en: ['INDEPENDENTLY MADE · OPEN SOURCE', 'Tools that shine on their own.', 'fzf is an independent studio building focused, useful, open tools for developers. Explore nine projects, each with its own product page.', 'NINE PROJECTS　/　NINE PRODUCT PAGES　↘']
};
function setLanguage(language) {
  const english = language === 'en';
  document.documentElement.lang = english ? 'en' : 'zh-CN';
  const copy = homeCopy[english ? 'en' : 'zh'];
  document.querySelector('[data-home-kicker]').textContent = copy[0];
  document.querySelector('[data-home-title]').textContent = copy[1];
  document.querySelector('[data-home-copy]').textContent = copy[2];
  document.querySelector('[data-home-index]').textContent = copy[3];
  title.textContent = english ? 'fzf — Open-source software' : 'fzf — 独立开源作品';
  for (const meta of metadata) {
    const key = meta.name || meta.getAttribute('property');
    meta.content = key.endsWith('description') ? (english ? 'Nine independent open-source software projects by fzf.' : 'fzf 的九个独立开源项目。') : title.textContent;
  }
  for (const link of profileLinks) link.textContent = english ? 'Profile' : '个人主页';
  if (languageLink) {
    languageLink.innerHTML = (english ? '中文' : 'EN') + ' <span aria-hidden="true">→</span>';
    languageLink.href = english ? '?lang=zh' : '?lang=en';
    languageLink.setAttribute('aria-label', english ? '切换到中文' : 'Switch to English');
  }
}
setLanguage(new URL(location.href).searchParams.get('lang') === 'en' ? 'en' : 'zh');
languageLink?.addEventListener('click', event => {
  event.preventDefault();
  const url = new URL(languageLink.href);
  history.replaceState(null, '', url);
  setLanguage(url.searchParams.get('lang'));
});
`;
  html = html.replace('</body>', `<script type="module">${runtime}</script></body>`);
  await writeFile(file, html);
}
