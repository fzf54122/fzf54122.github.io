// @Time    : 2026/12/15 15:12
// @Author  : fzf
// @FileName: main.js
// @Software: 野火实验室官网
import products from './products.json';
import './style.css';

const path = decodeURIComponent(location.pathname);
const productSlug = document.querySelector('meta[name="product-repo"]')?.content || path.replace(/^\/+|\/+$/g, '');
const product = products.find(item => item.slug === productSlug || item.repo === productSlug);
const studioUrl = 'https://fzf54122.github.io/';
const productUrl = item => `${studioUrl}${item.repo}/`;
const app = document.querySelector('#app');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const button = (url, label, kind = 'primary', attributes = '') =>
  `<a class="action action-${kind}" href="${url}" ${attributes}>${label}<span aria-hidden="true">${kind === 'primary' ? '→' : '↗'}</span></a>`;

function renderHome() {
  const list = document.querySelector('#product-list');
  if (!list) return;
  list.innerHTML = products.map(item => `<article class="product-card${item.featured ? ' featured-product' : ''}" style="--product-accent:${item.accent}">
    <a class="product-hit" href="${productUrl(item)}" aria-label="了解 ${item.name}"></a>
    <div class="product-main">
      <div class="product-icon icon-${item.slug}" aria-hidden="true">${item.icon}<span>↗</span></div>
      <div class="product-copy"><div class="product-kicker">${item.symbol} / ${item.english}　·　${item.category}</div>
        <h3><a href="${productUrl(item)}">${item.name}</a></h3><p>${item.description}</p></div>
      <span class="product-status"><span></span>${item.status}</span>
    </div>
    <div class="product-bottom"><div class="tag-list">${item.chips.map(chip => `<span>${chip}</span>`).join('')}</div><a href="${productUrl(item)}">了解项目<span>↗</span></a></div>
  </article>`).join('');
  const gate = document.querySelector('.hero-feature');
  if (gate) gate.href = productUrl(products[0]);
  list.addEventListener('click', event => {
    const card = event.target.closest('.product-card');
    if (!card || event.target.closest('a') || !window.matchMedia('(pointer: coarse)').matches) return;
    const rect = card.getBoundingClientRect();
    const spark = document.createElement('span');
    spark.className = 'touch-spark';
    spark.style.left = `${event.clientX - rect.left}px`;
    spark.style.top = `${event.clientY - rect.top}px`;
    card.append(spark);
    setTimeout(() => spark.remove(), 650);
  });
  initNavigation();
  initField();
}

const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

function renderProduct(item) {
  if (!item) {
    app.querySelector('main').innerHTML = '<section class="not-found"><div class="section-kicker">404 / LOST SPARK</div><h1>这团火星还没有找到。</h1><p>看看是不是想访问另一个开源项目？</p><a class="action action-primary" href="./">回到野火实验室<span>→</span></a></section>';
    document.title = '作品暂未找到 — 野火实验室';
    return;
  }
  app.classList.add('detail-page');
  app.style.setProperty('--accent', item.accent);
  document.documentElement.style.setProperty('--accent', item.accent);
  document.title = `${item.name} — ${item.highlight} | 野火实验室`;
  const description = document.querySelector('meta[name="description"]');
  const openGraph = document.querySelector('meta[property="og:title"]');
  const shareSummary = document.querySelector('meta[property="og:description"]');
  if (description) description.content = `${item.name} · ${item.highlight} ${item.description}`.slice(0, 250);
  if (openGraph) openGraph.content = `${item.name} — ${item.highlight} | 野火实验室`;
  if (shareSummary) shareSummary.content = `${item.description} 在野火实验室发现并了解 ${item.name}。`;
  const main = app.querySelector('main');
  main.innerHTML = `<article class="detail-page-content" id="top" style="--detail-accent:${item.accent}">
    <div class="detail-atmosphere" aria-hidden="true"><span></span><span></span><span></span></div>
    <div class="detail-layout">
      <nav class="breadcrumb" aria-label="面包屑"><a href="./">WILDSPARK STUDIO</a><span>/</span><a href="./#products">ALL PROJECTS</a><span>/</span><span>${escapeHtml(item.name.toUpperCase())}</span></nav>
      <div class="detail-hero"><div class="detail-heading">
        <div class="detail-product-meta"><span class="detail-symbol">${escapeHtml(item.icon)}</span><span>${escapeHtml(item.group)}</span><span class="detail-meta-divider">/</span><span>${escapeHtml(item.category)}</span><span class="detail-meta-divider">/</span><span class="detail-live"><i></i>${escapeHtml(item.status.toUpperCase())}</span></div>
        <h1 class="detail-title">${escapeHtml(item.title)}</h1>
        <p class="detail-lead">${escapeHtml(item.highlight)}</p>
        <p class="detail-description">${escapeHtml(item.description)}</p>
        <div class="detail-actions">${button(item.downloadUrl, '下载 · 安装 · 上手')}${button(`https://github.com/fzf54122/${item.repo}`, '查看 GitHub', 'secondary', 'target="_blank" rel="noreferrer"')}</div>
        <a class="detail-down" href="#overview"><span></span>探索 ${escapeHtml(item.name)} 的想法</a>
      </div>
      <aside class="detail-panel"><div class="panel-topline"><span>WILDSPARK PROJECT <b>${item.symbol}</b></span><span>2026</span></div><div class="panel-art" aria-hidden="true"><div class="panel-orbit orbit-one"></div><div class="panel-orbit orbit-two"></div><div class="panel-orbit orbit-three"></div><div class="panel-light"></div><span class="panel-product-symbol">${escapeHtml(item.icon)}</span><span class="panel-coord">${item.english}</span><span class="panel-core"></span></div><div class="panel-project"><span class="panel-name">${escapeHtml(item.name)}</span><a href="https://github.com/fzf54122/${item.repo}" target="_blank" rel="noreferrer">GITHUB ↗</a></div><p class="panel-summary">${escapeHtml(item.description)}</p><div class="panel-tags">${item.chips.map(chip => `<span>${escapeHtml(chip)}</span>`).join('')}</div><div class="panel-footer"><span>BUILT IN THE OPEN</span><a href="https://github.com/fzf54122/${item.repo}" target="_blank" rel="noreferrer">★ VIEW REPOSITORY <span aria-hidden="true">→</span></a></div></aside></div>
      <div class="detail-signals"><span>INDEPENDENTLY BUILT</span><i>✳</i><span>OPEN SOURCE</span><i>✳</i><span>MADE TO BE USEFUL</span><i>✳</i><a href="https://github.com/fzf54122/${item.repo}" target="_blank" rel="noreferrer">FROM CODE TO CRAFT <span>↗</span></a></div>
      <section class="detail-overview" id="overview"><div class="detail-section-index"><span>01</span><span>THE IDEA BEHIND IT</span></div><div class="overview-content"><h2>${escapeHtml(item.name)}，<br/><span>一件事认真做好，</span><br/>就值得被分享。</h2><div class="overview-copy"><div class="overview-quote">“${escapeHtml(item.highlight)}”</div><p>${escapeHtml(item.detail)}</p><a href="https://github.com/fzf54122/${item.repo}" target="_blank" rel="noreferrer">去 GitHub 读代码 <span>↗</span></a></div></div></section>
      <section class="detail-capabilities"><div class="detail-section-heading"><div><div class="detail-section-index"><span>02</span><span>THOUGHTFULLY MADE</span></div><h2>它真正擅长的，<span>恰恰是这些小事。</span></h2></div><span class="detail-side-label">ONE PROJECT<br/>ONE PRACTICAL ANSWER.</span></div><div class="capability-grid">${item.capabilities.map((capability, index) => `<article class="capability"><span class="capability-index">0${index + 1}</span><h3>${escapeHtml(capability.title)}</h3><p>${escapeHtml(capability.detail)}</p></article>`).join('')}</div></section>
      <section class="detail-install"><div class="detail-section-index"><span>03</span><span>START WITH A SPARK</span></div><div class="install-layout"><div class="install-copy"><h2>想试试？</h2><p>从开源仓库开始，也可以直接打开下载页面。<br/>每一步都可以读懂、验证、然后自己决定。</p></div><div class="install-box"><div class="install-top"><span><i></i><i></i><i></i></span><span>QUICK START</span><button type="button" class="copy-command" aria-label="复制 ${escapeHtml(item.name)} 的开始命令" data-copy>COPY</button></div><pre><span>$</span> ${escapeHtml(item.install)}</pre><div class="install-footer"><span>OPEN SOURCE · BUILT ONE SPARK AT A TIME</span><a href="${item.downloadUrl}" target="_blank" rel="noreferrer">下载 / Releases <span>↗</span></a></div></div></div></section>
      <section class="related"><div class="related-intro"><div class="detail-section-index"><span>04</span><span>MORE SPARKS TO EXPLORE</span></div><h2>一团火种之后，<br/><span>还可以认识更多。</span></h2><a href="./#products">探索全部作品 <span>→</span></a></div><div class="related-list">${products.filter(entry => entry.repo !== item.repo).slice(0, 3).map(entry => `<a href="${productUrl(entry)}" class="related-item" style="--related-accent:${entry.accent}"><span>${escapeHtml(entry.symbol)}　/　${escapeHtml(entry.category.toUpperCase())}</span><strong>${escapeHtml(entry.name)}</strong><span class="related-title">${escapeHtml(entry.highlight)}</span><span class="related-arrow">↗</span></a>`).join('')}</div></section>
      <section class="detail-final"><span>ONE LITTLE SPARK CAN BEGIN ANYTHING.</span><h2>好东西，<span>一起分享。</span></h2><p>每一份开源代码，都是递给下一个人的一点微光。</p><div>${button('./#products', '继续探索作品')}${button(`https://github.com/fzf54122/${item.repo}`, '前往开源仓库', 'secondary', 'target="_blank" rel="noreferrer"')}</div></section>
    </div>
  </article>`;
  document.querySelectorAll('[data-copy]').forEach(control => control.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(item.install);
      control.textContent = 'COPIED ✓';
      setTimeout(() => { control.textContent = 'COPY'; }, 1800);
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(document.querySelector('.install-box pre'));
      selection.removeAllRanges();
      selection.addRange(range);
      control.textContent = 'SELECTED';
    }
  }));
  document.querySelectorAll('a[href="./"],a[href="./#products"],.brand,.footer-brand').forEach(link => { link.href = studioUrl + (link.getAttribute('href')?.includes('#products') ? '#products' : ''); });
  document.querySelectorAll('.nav-link').forEach(link => { link.href = studioUrl + (link.textContent.includes('作品') ? '#products' : '#idea'); });
  if (item.repo === 'neo-runner' || item.repo === 'turbo_sync') {
    const docsLink = document.createElement('a');
    docsLink.className = 'action action-secondary';
    docsLink.href = './legacy/#/docs';
    docsLink.textContent = '使用文档 ↗';
    document.querySelector('.detail-actions').append(docsLink);
  }
  const legacyRoute = location.hash;
  if ((item.repo === 'neo-runner' || item.repo === 'turbo_sync') && /^#\/docs/.test(legacyRoute)) location.replace('./legacy/' + legacyRoute);
  if (item.repo === 'turbo_sync' && legacyRoute === '#/download') location.replace('./legacy/' + legacyRoute);
  if (['#features','#screenshots'].includes(legacyRoute)) document.querySelector('.detail-capabilities').scrollIntoView();
  if (legacyRoute === '#install') document.querySelector('.detail-install').scrollIntoView();
  initNavigation();
  initField();
}

function initNavigation() {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  toggle?.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    nav?.classList.toggle('nav-open', !expanded);
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    toggle?.setAttribute('aria-expanded', 'false');
    nav?.classList.remove('nav-open');
  }));
}

function initField() {
  const canvas = document.querySelector('#ember-field');
  if (!canvas || reduceMotion) return;
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) return;
  let width = 0;
  let height = 0;
  let particles = [];
  let lastFrame = 0;
  let frameId = 0;
  const ratio = Math.min(devicePixelRatio || 1, 1.4);
  const random = seed => {
    let state = seed >>> 0;
    return () => {
      state += 0x6d2b79f5;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  };
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const rand = random(52024 + Math.floor(width));
    const count = Math.round(width * height * .000085);
    particles = Array.from({ length: count }, (_, index) => {
      const x = rand() * width;
      const theta = index * 2.399963229728653;
      const curve = width * .18 + Math.max(0, x - width * .38) * .21;
      const starfield = x > width * .34 && x < width * .99 && rand() > .40;
      return {
        x: starfield ? x : rand() * width,
        y: starfield ? height * .03 + Math.abs(curve * Math.sin(theta) * .24) + rand() * height * .12 : rand() * height,
        size: .3 + rand() * (starfield ? 1.35 : .5),
        opacity: .17 + rand() * .55,
        phase: rand() * 6.28,
        drift: .2 + rand() * .7,
        warm: rand() > .71,
        starfield
      };
    });
  };
  const draw = time => {
    frameId = 0;
    if (document.hidden) return;
    if (time - lastFrame < 38) {
      frameId = requestAnimationFrame(draw);
      return;
    }
    lastFrame = time;
    context.clearRect(0, 0, width, height);
    const t = time * .00028;
    for (const particle of particles) {
      context.globalAlpha = particle.opacity * (.72 + Math.sin(t * particle.drift + particle.phase) * .28);
      context.fillStyle = particle.warm ? '#eed2ad' : particle.starfield ? '#c0daa3' : '#dbe3d0';
      context.beginPath();
      context.arc(particle.x + Math.sin(t * .38 + particle.phase) * (particle.warm ? 1.7 : .55), particle.y + Math.sin(t * .56 + particle.phase) * .65, particle.size, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    frameId = requestAnimationFrame(draw);
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  frameId = requestAnimationFrame(draw);
  const visibility = () => {
    if (document.hidden && frameId) cancelAnimationFrame(frameId);
    else if (!document.hidden && !frameId) frameId = requestAnimationFrame(draw);
  };
  document.addEventListener('visibilitychange', visibility, { passive: true });
}

if (productSlug) renderProduct(product);
else renderHome();
