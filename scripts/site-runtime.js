const canvases = [...document.querySelectorAll('canvas')];
const fallback = canvases[0];
if (fallback) {
  const parent = fallback.parentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let renderer;
  let frame;
  let resizeFrame;
  let elapsed = 0;
  let started;
  const dimensions = () => {
    const rect = parent.getBoundingClientRect();
    const width = Math.max(320, rect.width);
    const height = Math.max(240, rect.height);
    const scale = Math.max(.55, Math.min(devicePixelRatio || 1, Math.sqrt(2200000 / (width * height))));
    return {width: Math.round(width * scale), height: Math.round(height * scale)};
  };
  const resize = () => {
    const {width, height} = dimensions();
    if (renderer) {
      renderer.resize(width, height);
      renderer.render(elapsed);
    } else {
      wt(fallback, width, height, 0);
    }
  };
  const animate = time => {
    elapsed = time - started;
    renderer.render(elapsed);
    frame = requestAnimationFrame(animate);
  };
  const updateMotion = () => {
    cancelAnimationFrame(frame);
    if (!renderer) return;
    if (document.hidden || reducedMotion.matches) renderer.render(elapsed);
    else { started = performance.now() - elapsed; frame = requestAnimationFrame(animate); }
  };
  resize();
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(resize);
  }, {passive: true});
  reducedMotion.addEventListener('change', updateMotion);
  document.addEventListener('visibilitychange', updateMotion);
  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(frame);
    cancelAnimationFrame(resizeFrame);
    renderer?.free();
    renderer = undefined;
  }, {once: true});
  const initialize = async () => {
    if (!navigator.gpu || !canvases[1]) return;
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) return;
    const module = await import(document.querySelector('#product-data') ? '/omp/assets/poster-DKlr3gMi.js' : '/_build/assets/poster-BR_uqdPb.js');
    await module.default();
    renderer = await module.create_stencil(canvases[1], 0);
    resize();
    requestAnimationFrame(() => { fallback.style.visibility = 'hidden'; });
    updateMotion();
  };
  // The exact captured 2D painter remains visible when this browser has no WebGPU adapter.
  initialize().catch(() => {
    renderer?.free();
    renderer = undefined;
    fallback.style.visibility = '';
    resize();
  });
}

const data = document.querySelector('#product-data');
if (data) {
  const item = JSON.parse(data.textContent);
  const code = document.querySelector('code');
  const copy = code?.parentElement.querySelector('button');
  if (copy && !item.command) {
    copy.setAttribute('aria-label', 'Open setup instructions');
    const label = copy.querySelector('span');
    if (label) label.textContent = 'open';
  }
  copy?.addEventListener('click', async () => {
    if (!item.command) {
      window.open(item.docs || item.source, '_blank', 'noopener,noreferrer');
      return;
    }
    const label = copy.querySelector('span');
    try {
      await navigator.clipboard.writeText(code.textContent);
      if (label) label.textContent = 'copied';
      copy.setAttribute('aria-label', 'Copied to clipboard');
    } catch {
      copy.setAttribute('aria-label', 'Select the command to copy it manually');
    }
  });
  document.querySelector('[role=tab]')?.addEventListener('click', () => code?.scrollIntoView({block: 'nearest'}));
  const description = document.querySelector('h1 + p');
  const buttons = [...document.querySelectorAll('button[aria-pressed]')];
  buttons.forEach((button, index) => {
    const icon = button.querySelector('svg text');
    if (icon) icon.textContent = item.name[0];
    const feature = item.features[index % item.features.length];
    button.addEventListener('click', () => {
      const selected = button.getAttribute('aria-pressed') !== 'true';
      buttons.forEach(other => other.setAttribute('aria-pressed', String(selected && other.getAttribute('aria-label') === feature)));
      if (description) description.textContent = selected ? feature : item.description;
    });
  });
}
