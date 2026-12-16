import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';

// Keep the captured Stencil DOM and styles; only change destinations and labels.
export async function finalizeHomepage(dist) {
  const file = path.join(dist, 'index.html');
  let html = await readFile(file, 'utf8');
  html = html.replace(/<html\b[^>]*>/, '<html lang="zh-CN">')
    .replace(/<title>[^<]*<\/title>/, '<title>fzf — 独立开源作品</title>')
    .replace(/content="Nine independent open-source software projects by fzf\."/g, 'content="fzf 的九个独立开源项目。"')
    .replace(/content="fzf — Open-source software"/g, 'content="fzf — 独立开源作品"')
    .replace(/>Profile<\/a>/g, '>个人主页</a>')
    .replace('<div class="landing-actions">', '<div class="landing-actions"><a class="landing-blog-link" id="home-language" href="?lang=en" aria-label="Switch to English">EN <span aria-hidden="true">→</span></a>');
  const runtime = `
const languageLink = document.querySelector('#home-language');
const profileLinks = [...document.querySelectorAll('a')].filter(link => link.textContent === '个人主页');
const title = document.querySelector('title');
const metadata = [...document.querySelectorAll('meta')].filter(meta => /^(?:description|og:description|twitter:description|og:title|twitter:title)$/.test(meta.name || meta.getAttribute('property') || ''));
function setLanguage(language) {
  const english = language === 'en';
  document.documentElement.lang = english ? 'en' : 'zh-CN';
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
