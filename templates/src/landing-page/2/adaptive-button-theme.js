const CONTROL_SELECTOR = 'p-button, p-button-pure, p-button-tile, p-link, p-link-pure';
const THEME_CLASSES = ['scheme-light', 'scheme-dark'];
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

function parseColor(value) {
  if (!value) return null;
  const hex = value.trim().match(/^#([\da-f]{3,8})$/i);
  if (hex) {
    let raw = hex[1];
    if (raw.length === 3 || raw.length === 4) raw = [...raw].map(char => char + char).join('');
    if (raw.length === 6 || raw.length === 8) {
      return {
        r: parseInt(raw.slice(0, 2), 16),
        g: parseInt(raw.slice(2, 4), 16),
        b: parseInt(raw.slice(4, 6), 16),
        a: raw.length === 8 ? parseInt(raw.slice(6, 8), 16) / 255 : 1,
      };
    }
  }
  const rgb = value.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/i);
  if (!rgb) return null;
  return {
    r: Number(rgb[1]),
    g: Number(rgb[2]),
    b: Number(rgb[3]),
    a: rgb[4] ? (rgb[4].endsWith('%') ? Number(rgb[4].slice(0, -1)) / 100 : Number(rgb[4])) : 1,
  };
}

function luminance({ r, g, b }) {
  const linear = channel => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

function gradientLuminance(backgroundImage) {
  if (!backgroundImage || !backgroundImage.includes('gradient(')) return null;
  const matches = backgroundImage.match(/rgba?\([^)]*\)|#[\da-f]{3,8}\b/gi) || [];
  const colors = matches.map(parseColor).filter(color => color && color.a > 0.05);
  if (!colors.length) return null;
  return colors.reduce((total, color) => total + luminance(color), 0) / colors.length;
}

function classTheme(element) {
  if (element.dataset.vwTheme === 'dark' || element.classList.contains('scheme-dark')) return 'scheme-dark';
  if (element.dataset.vwTheme === 'light' || element.classList.contains('scheme-light')) return 'scheme-light';
  return null;
}

function inferFromElement(start) {
  for (let node = start; node && node !== document.documentElement; node = node.parentElement) {
    const explicit = classTheme(node);
    if (explicit) return explicit;

    const style = getComputedStyle(node);
    const gradient = gradientLuminance(style.backgroundImage);
    if (gradient !== null) return gradient < 0.45 ? 'scheme-dark' : 'scheme-light';

    if (style.backgroundImage && style.backgroundImage !== 'none') {
      const foreground = parseColor(style.color);
      if (foreground) {
        const textLightness = luminance(foreground);
        if (textLightness > 0.78) return 'scheme-dark';
        if (textLightness < 0.18) return 'scheme-light';
      }
    }

    const background = parseColor(style.backgroundColor);
    if (background && background.a > 0.08) {
      if (background.a >= 0.92) return luminance(background) < 0.45 ? 'scheme-dark' : 'scheme-light';
      const underneath = node.parentElement ? getComputedStyle(node.parentElement).backgroundColor : 'rgb(255, 255, 255)';
      const base = parseColor(underneath) || { r: 255, g: 255, b: 255 };
      const alpha = clamp(background.a);
      const composite = {
        r: background.r * alpha + base.r * (1 - alpha),
        g: background.g * alpha + base.g * (1 - alpha),
        b: background.b * alpha + base.b * (1 - alpha),
      };
      if (alpha > 0.55) return luminance(composite) < 0.45 ? 'scheme-dark' : 'scheme-light';
    }

    const hasMediaBackground = node.querySelector?.(':scope > img, :scope > video');
    if (hasMediaBackground) {
      const foreground = parseColor(style.color);
      if (foreground) {
        const textLightness = luminance(foreground);
        if (textLightness > 0.78) return 'scheme-dark';
        if (textLightness < 0.18) return 'scheme-light';
      }
    }
  }

  const rootBackground = parseColor(getComputedStyle(document.body).backgroundColor);
  return rootBackground && luminance(rootBackground) < 0.45 ? 'scheme-dark' : 'scheme-light';
}

function backgroundSchemeFor(element) {
  const header = element.matches('header.vw-site-header') ? element : element.closest('header.vw-site-header');
  const rect = element.getBoundingClientRect();
  let x = rect.left + rect.width / 2;
  let y = rect.top + rect.height / 2;

  // Overlay headers sit above the hero, so sample the content directly beneath them.
  if (header) {
    const headerRect = header.getBoundingClientRect();
    x = clamp((rect.left + rect.width / 2) / Math.max(window.innerWidth, 1), 0, 1) * window.innerWidth;
    y = Math.min(window.innerHeight - 1, headerRect.bottom + 3);
  }

  const stack = document.elementsFromPoint(x, y);
  const candidate = stack.find(node => {
    if (node === element || element.contains(node)) return false;
    if (header && (node === header || header.contains(node))) return false;
    return true;
  });
  return inferFromElement(candidate || (header ? document.body : element.parentElement));
}

function applyTheme(element) {
  const theme = backgroundSchemeFor(element);
  const opposite = theme === 'scheme-dark' ? 'scheme-light' : 'scheme-dark';
  if (element.classList.contains(theme) && !element.classList.contains(opposite)) return;
  element.classList.remove(...THEME_CLASSES);
  element.classList.add(theme);
}

function refreshAdaptiveThemes() {
  document.querySelectorAll('header.vw-site-header').forEach(applyTheme);
  document.querySelectorAll(CONTROL_SELECTOR).forEach(applyTheme);
}

let scheduled = false;
function scheduleRefresh() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    refreshAdaptiveThemes();
  });
}

function init() {
  refreshAdaptiveThemes();

  const observer = new MutationObserver(scheduleRefresh);
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['class', 'style', 'data-vw-theme'],
  });

  window.addEventListener('resize', scheduleRefresh, { passive: true });
  window.addEventListener('scroll', scheduleRefresh, { passive: true });
  window.addEventListener('load', scheduleRefresh, { once: true });
  if (document.fonts?.ready) document.fonts.ready.then(scheduleRefresh);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
