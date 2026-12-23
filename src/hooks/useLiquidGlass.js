import { useEffect } from 'react';

const SVG_NS = 'http://www.w3.org/2000/svg';
let nextId = 0;

/* Only Chromium can run an SVG filter on a backdrop. Safari and Firefox keep
   the frosted glass from clay.css, which needs no script. */
const canRefract = () =>
  typeof navigator !== 'undefined' &&
  Boolean(navigator.userAgentData?.brands?.some((b) => b.brand === 'Chromium')) &&
  CSS.supports('backdrop-filter', 'url(#a)');

/* Red carries the horizontal shift and blue the vertical one. The blurred grey
   plate in the middle is neutral, so only the rim of the glass bends light. */
const displacementMap = (w, h, radius, rim) => {
  const svg =
    `<svg xmlns="${SVG_NS}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    '<defs>' +
    '<linearGradient id="x" x1="1" y1="0" x2="0" y2="0"><stop stop-color="#000"/><stop offset="1" stop-color="red"/></linearGradient>' +
    '<linearGradient id="y" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#000"/><stop offset="1" stop-color="blue"/></linearGradient>' +
    '</defs>' +
    `<rect width="${w}" height="${h}"/>` +
    `<rect width="${w}" height="${h}" fill="url(#x)"/>` +
    `<rect width="${w}" height="${h}" fill="url(#y)" style="mix-blend-mode:screen"/>` +
    `<rect x="${rim}" y="${rim}" width="${w - rim * 2}" height="${h - rim * 2}" rx="${Math.max(radius - rim, 0)}" fill="rgb(128,128,128)" style="filter:blur(${rim * 0.6}px)"/>` +
    '</svg>';
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

const el = (name, attrs) => {
  const node = document.createElementNS(SVG_NS, name);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
};

/**
 * Makes the element behind `ref` refract whatever is behind it, like a thick
 * piece of glass. The element also needs the `glass` class.
 */
const useLiquidGlass = (ref, { rim = 14, strength = 46 } = {}) => {
  useEffect(() => {
    const target = ref.current;
    if (!target || !canRefract()) return undefined;

    const id = `liquid-glass-${nextId++}`;
    const svg = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' });
    const filter = el('filter', {
      id, x: 0, y: 0, width: '100%', height: '100%', 'color-interpolation-filters': 'sRGB',
    });
    const image = el('feImage', { x: 0, y: 0, preserveAspectRatio: 'none', result: 'map' });
    filter.append(
      image,
      el('feDisplacementMap', {
        in: 'SourceGraphic', in2: 'map', scale: strength, xChannelSelector: 'R', yChannelSelector: 'B',
      }),
    );
    svg.append(filter);
    document.body.append(svg);

    const fit = () => {
      const w = Math.round(target.offsetWidth);
      const h = Math.round(target.offsetHeight);
      if (!w || !h) return;
      const radius = Math.min(parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0, w / 2, h / 2);
      image.setAttribute('width', w);
      image.setAttribute('height', h);
      image.setAttribute('href', displacementMap(w, h, radius, rim));
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(target);
    target.style.setProperty('--glass-lens', `url(#${id})`);
    target.classList.add('glass--refracts');

    return () => {
      observer.disconnect();
      svg.remove();
      target.style.removeProperty('--glass-lens');
      target.classList.remove('glass--refracts');
    };
  }, [ref, rim, strength]);
};

export default useLiquidGlass;
