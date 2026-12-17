const item = JSON.parse(document.querySelector('#product-data').textContent);
const rgb = item.color.match(/[a-f\d]{2}/gi).map(value => parseInt(value, 16));
const high = Math.max(...rgb), delta = high - Math.min(...rgb);
const hue = high === rgb[0] ? (rgb[1] - rgb[2]) / delta : high === rgb[1] ? (rgb[2] - rgb[0]) / delta + 2 : (rgb[0] - rgb[1]) / delta + 4;
document.querySelector('.particle-backdrop').style.filter = 'hue-rotate(' + Math.round((delta ? hue * 60 : 0) - 275) + 'deg)';
const formatCode = text => String(text ?? '').replace(/[&<>"']/g, character => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[character])).replace(/(https?:\/\/[^/\s]+)\//g, '$1/<wbr>').replace(/\/([^/\s]+\.(?:sh|exe|zip|deb|whl|toml|yaml|yml|json|js|ts|rs|py|wasm|woff2))(?![\w.])/gi, '/<span class="code-filename">$1</span>');
const words = {
 en: {license:'License', projects:'Projects', docs:'Read the docs ↗', docsShort:'Docs', download:'Downloads ↗', source:'Source', profile:'Profile', allProjects:'← All projects', examples:'Explore workflows', example:'Workflow example', documentation:'Read documentation ↗', close:'Back to overview', previous:'Previous', next:'Next', copy:'Copy', copied:'✓ Copied', copyCommand:'Copy command', copyExample:'Copy example', selected:'Clipboard unavailable. Text selected — use your browser’s Copy command.', skip:'Skip to content', setup:'Get started', navigation:'Workflow navigation', primary:'Primary', links:'Project links'},
 zh: {license:'许可', projects:'全部作品', docs:'阅读文档 ↗', docsShort:'文档', download:'下载安装包 ↗', source:'源码', profile:'作者', allProjects:'← 全部作品', examples:'探索使用方式', example:'使用示例', documentation:'阅读完整文档 ↗', close:'返回概览', previous:'上一个', next:'下一个', copy:'复制', copied:'✓ 已复制', copyCommand:'复制命令', copyExample:'复制示例', selected:'无法写入剪贴板，已选中文本，请使用浏览器的复制功能。', skip:'跳转到正文', setup:'开始使用', navigation:'示例导航', primary:'主导航', links:'项目链接'}
};
const languageKey = 'product-language:' + item.repo;
let language = 'en';
try { if (localStorage.getItem(languageKey) === 'zh') language = 'zh'; } catch (error) {
 if (error.name !== 'SecurityError') throw error;
}
let setupIndex = 0;
let operationIndex = 0;
let pinned = false;
let restoreFocus = false;
let lastTrigger;
let closeTimer;
let copyTimer;
let copyVersion = 0;
let savedOverflow = '';
let savedScroll = 0;
const preview = document.querySelector('#operation-preview');
const hero = document.querySelector('[data-hero-content]');
const footer = document.querySelector('.product-footer');
const rail = document.querySelector('.operation-rail');
const operationButtons = [...rail.querySelectorAll('[data-operation]')];
const setupButtons = [...document.querySelectorAll('[data-setup]')];
const copyButtons = [...document.querySelectorAll('[data-copy]')];
const status = document.querySelector('[data-copy-status]');
const closeButton = document.querySelector('[data-close-preview]');

const resetCopy = () => {
 copyVersion++;
 clearTimeout(copyTimer);
 for (const button of copyButtons) button.querySelector('[data-copy-text]').textContent = words[language].copy;
 status.textContent = '';
};
const updateSetup = index => {
 setupIndex = index;
 const method = item.setupMethods[index];
 document.querySelector('#setup-code').innerHTML = formatCode(method.code);
 document.querySelector('#setup-panel pre').scrollLeft = 0;
 document.querySelector('[data-setup-hint]').textContent = method.hint[language];
 for (const [i, button] of setupButtons.entries()) {
  button.textContent = item.setupMethods[i].label[language];
  button.setAttribute('aria-selected', String(i === index));
  button.tabIndex = i === index ? 0 : -1;
 }
 if (setupButtons.length) document.querySelector('#setup-panel').setAttribute('aria-labelledby', 'setup-' + method.id);
 else document.querySelector('.setup-label').textContent = method.label[language];
 resetCopy();
};
const updateOperation = index => {
 operationIndex = index;
 const operation = item.locales[language].operations[index];
 document.querySelector('.example-code pre').scrollLeft = 0;
 for (const field of document.querySelectorAll('[data-operation-field]')) {
  const value = operation[field.dataset.operationField];
  if (field.dataset.operationField === 'code') field.innerHTML = formatCode(value);
  else field.textContent = value;
 }
 document.querySelector('.operation-counter').textContent = `${String(index + 1).padStart(2, '0')} / ${String(operationButtons.length).padStart(2, '0')}`;
 for (const [i, button] of operationButtons.entries()) {
  const title = item.locales[language].operations[i].title;
  button.setAttribute('aria-label', title);
  button.querySelector('[data-operation-name]').textContent = title;
  button.setAttribute('aria-expanded', String(!preview.hidden && i === index));
 }
 resetCopy();
};
const clearClose = () => clearTimeout(closeTimer);
const openPreview = (index, trigger, pin = false, focus = false) => {
 clearClose();
 if (preview.hidden) {
  savedOverflow = document.body.style.overflow;
  savedScroll = scrollY;
  document.body.style.overflow = 'hidden';
  document.body.dataset.previewOpen = '';
  hero.inert = true;
  footer.inert = true;
 }
 lastTrigger = trigger;
 pinned = pin || pinned;
 preview.hidden = false;
 updateOperation(index);
 preview.scrollTop = 0;
 if (focus) closeButton.focus({preventScroll: true});
};
const closePreview = (focus = false) => {
 clearClose();
 if (preview.hidden) return;
 preview.hidden = true;
 pinned = false;
 hero.inert = false;
 footer.inert = false;
 document.body.style.overflow = savedOverflow;
 delete document.body.dataset.previewOpen;
 updateOperation(operationIndex);
 window.scrollTo({top: savedScroll, behavior: 'instant'});
 if (focus && lastTrigger) {
  restoreFocus = true;
  lastTrigger.focus({preventScroll: true});
  restoreFocus = false;
 }
};
const scheduleClose = () => {
 clearClose();
 if (pinned) return;
 closeTimer = setTimeout(() => {
  if (!rail.matches(':hover') && !preview.matches(':hover') && !rail.contains(document.activeElement) && !preview.contains(document.activeElement)) closePreview();
 }, 180);
};
const setLanguage = value => {
 language = value;
 const locale = item.locales[value];
  document.querySelector('#setup-code').innerHTML = formatCode(item.setupMethods[setupIndex].code);
 const labels = words[value];
 document.documentElement.lang = value === 'zh' ? 'zh-CN' : 'en';
 document.title = item.name + ' — ' + locale.summary + ' | fzf';
 for (const field of document.querySelectorAll('[data-field]')) field.textContent = locale[field.dataset.field];
 for (const feature of document.querySelectorAll('[data-feature]')) feature.textContent = locale.features[Number(feature.dataset.feature)];
 for (const node of document.querySelectorAll('[data-label]')) node.textContent = labels[node.dataset.label];
 for (const node of document.querySelectorAll('[data-label-aria]')) node.setAttribute('aria-label', labels[node.dataset.labelAria]);
 for (const meta of document.querySelectorAll('meta[name=description], meta[property="og:description"], meta[name="twitter:description"]')) meta.content = locale.description;
 for (const meta of document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]')) meta.content = document.title;
 document.querySelector('meta[property="og:locale"]').content = value === 'zh' ? 'zh_CN' : 'en_US';
 document.querySelector('.skip-link').textContent = labels.skip;
 document.querySelector('.product-brand').setAttribute('aria-label', item.name + (value === 'zh' ? ' 首页' : ' home'));
 document.querySelector('.product-header nav').setAttribute('aria-label', labels.primary);
 document.querySelector('.product-footer nav').setAttribute('aria-label', labels.links);
 document.querySelector('.product-setup').setAttribute('aria-label', labels.setup);
 document.querySelector('[role=tablist]')?.setAttribute('aria-label', labels.setup);
 document.querySelector('.operation-pagination').setAttribute('aria-label', labels.navigation);
 rail.setAttribute('aria-label', labels.examples);
 document.querySelector('#setup-panel pre').setAttribute('aria-label', labels.copyCommand);
 document.querySelector('.example-code pre').setAttribute('aria-label', labels.example);
 for (const button of copyButtons) button.setAttribute('aria-label', labels[button.dataset.copy === 'setup' ? 'copyCommand' : 'copyExample']);
 const toggle = document.querySelector('#language-toggle');
 toggle.lang = value === 'zh' ? 'en' : 'zh-CN';
 toggle.textContent = value === 'zh' ? 'EN' : '中文';
 toggle.setAttribute('aria-label', value === 'zh' ? 'Switch to English' : '切换到中文');
 try { localStorage.setItem(languageKey, value); } catch (error) {
  if (error.name !== 'SecurityError' && error.name !== 'QuotaExceededError') throw error;
 }
 updateSetup(setupIndex);
 updateOperation(operationIndex);
};

document.querySelector('#language-toggle').addEventListener('click', () => setLanguage(language === 'zh' ? 'en' : 'zh'));
for (const [index, button] of setupButtons.entries()) {
 button.addEventListener('click', () => updateSetup(index));
 button.addEventListener('keydown', event => {
  let next;
  if (event.key === 'ArrowRight') next = (index + 1) % setupButtons.length;
  else if (event.key === 'ArrowLeft') next = (index + setupButtons.length - 1) % setupButtons.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = setupButtons.length - 1;
  else return;
  event.preventDefault();
  updateSetup(next);
  setupButtons[next].focus();
 });
}
for (const button of copyButtons) button.addEventListener('click', async () => {
 resetCopy();
 const version = copyVersion;
 const code = document.querySelector(button.dataset.copy === 'setup' ? '#setup-code' : '#operation-code');
 const text = code.textContent;
 try {
  await navigator.clipboard.writeText(text);
  if (version !== copyVersion) return;
  button.querySelector('[data-copy-text]').textContent = words[language].copied;
  status.textContent = words[language].copied;
 } catch {
  if (version !== copyVersion) return;
  window.getSelection().selectAllChildren(code);
  status.textContent = words[language].selected;
 }
 copyTimer = setTimeout(resetCopy, 2400);
});
for (const [index, button] of operationButtons.entries()) {
 button.addEventListener('pointerenter', event => {
  if (event.pointerType === 'mouse' && matchMedia('(min-width:1024px)').matches) openPreview(index, button);
 });
 button.addEventListener('focus', () => { if (!restoreFocus && button.matches(':focus-visible')) openPreview(index, button); });
 button.addEventListener('click', event => openPreview(index, button, true, event.detail === 0));
 button.addEventListener('keydown', event => {
  let next;
  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % operationButtons.length;
  else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index + operationButtons.length - 1) % operationButtons.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = operationButtons.length - 1;
  else return;
  event.preventDefault();
  operationButtons[next].focus({preventScroll: true});
 });
}
rail.addEventListener('pointerleave', scheduleClose);
rail.addEventListener('pointerenter', clearClose);
preview.addEventListener('pointerleave', scheduleClose);
preview.addEventListener('pointerenter', clearClose);
document.addEventListener('focusout', event => {
 if (!rail.contains(event.relatedTarget) && !preview.contains(event.relatedTarget)) scheduleClose();
});
closeButton.addEventListener('click', () => closePreview(true));
document.addEventListener('keydown', event => {
 if (event.key === 'Escape' && !preview.hidden) { event.preventDefault(); closePreview(true); }
});
for (const button of document.querySelectorAll('[data-operation-step]')) button.addEventListener('click', () => {
 updateOperation((operationIndex + Number(button.dataset.operationStep) + operationButtons.length) % operationButtons.length);
 preview.scrollTop = 0;
});
let touchStart;
preview.addEventListener('touchstart', event => {
 if (event.target.closest('pre, button, a')) { touchStart = undefined; return; }
 const touch = event.changedTouches[0];
 touchStart = {x: touch.clientX, y: touch.clientY};
}, {passive: true});
preview.addEventListener('touchend', event => {
 if (!touchStart) return;
 const touch = event.changedTouches[0];
 const dx = touch.clientX - touchStart.x;
 const dy = touch.clientY - touchStart.y;
 if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
  updateOperation((operationIndex + (dx < 0 ? 1 : operationButtons.length - 1)) % operationButtons.length);
  preview.scrollTop = 0;
 }
 touchStart = undefined;
}, {passive: true});
setLanguage(language);
