import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';

// Keep the captured Stencil layout intact; only provide English-first metadata
// and a language switch for the adapted footer label.
export async function finalizeHomepage(dist) {
  const file = path.join(dist, 'index.html');
  let html = await readFile(file, 'utf8');
  html = html.replace(/<html\b[^>]*>/, '<html lang="en">')
    .replace(/<title>[^<]*<\/title>/, '<title>fzf — Open-source software</title>')
    .replace(/content="fzf 的九个独立开源项目。"/g, 'content="Nine independent open-source software projects by fzf."')
    .replace(/>个人主页<\/a>/g, '>Profile</a>')
    .replace('<div class="landing-actions">', '<div class="landing-actions"><a class="landing-blog-link" id="home-language" href="?lang=zh" aria-label="Switch to Chinese">中文 <span aria-hidden="true">→</span></a>');
  const runtime = `
// Touch has no hover: reveal the destination on the first tap, follow on the second.
for (const node of document.querySelectorAll('.landing-star')) {
  let alreadyFocused = false;
  node.addEventListener('pointerenter', event => { node.dataset.pointer = event.pointerType; });
  node.addEventListener('pointerdown', event => {
    alreadyFocused = document.activeElement === node;
    node.dataset.pointer = event.pointerType;
  });
  node.addEventListener('click', event => {
    if (node.dataset.pointer !== 'mouse' && event.detail > 0 && !alreadyFocused) {
      event.preventDefault();
      node.focus();
    }
  });
}
const languageLink = document.querySelector('#home-language');
const profileLinks = [...document.querySelectorAll('a')].filter(link => link.textContent === 'Profile');
const title = document.querySelector('title');
const descriptions = [...document.querySelectorAll('meta')].filter(meta => /^(?:description|og:description|twitter:description)$/.test(meta.name || meta.getAttribute('property') || ''));
const zhDescription = 'fzf 的九个独立开源项目。';
function setLanguage(language) {
  const chinese = language === 'zh';
  document.documentElement.lang = chinese ? 'zh-CN' : 'en';
  title.textContent = chinese ? 'fzf — 独立开源作品' : 'fzf — Open-source software';
  for (const meta of descriptions) meta.content = chinese ? zhDescription : 'Nine independent open-source software projects by fzf.';
  for (const link of profileLinks) link.textContent = chinese ? '个人主页' : 'Profile';
  languageLink.textContent = chinese ? 'EN →' : '中文 →';
  languageLink.href = chinese ? '?lang=en' : '?lang=zh';
  languageLink.setAttribute('aria-label', chinese ? 'Switch to English' : 'Switch to Chinese');
}
setLanguage(new URL(location.href).searchParams.get('lang') === 'zh' ? 'zh' : 'en');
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
