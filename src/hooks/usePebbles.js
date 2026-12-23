import { useEffect } from 'react';
import skylnk from '../assets/stone-skylnk.webp';
import roadlnk from '../assets/stone-roadlnk-bare.webp';
import controlTower from '../assets/stone-control-tower-bare.webp';
import { advance, clamp, FINGER, makePebble, TICK } from './pebblePhysics';

/* Each pebble wears the middle of a product stone: file, then the area to use. */
const SKINS = [
  { src: skylnk, area: [410, 85, 300, 180] },
  { src: roadlnk, area: [370, 297, 320, 192] },
  { src: controlTower, area: [380, 490, 440, 264] },
  { src: roadlnk, area: [420, 300, 300, 180], grey: true },
];
const PATTERN = [0, 1, 2, 3, 1, 0, 3, 2];

const loadSkin = async ({ src, area, grey }) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  const skin = document.createElement('canvas');
  skin.width = 240;
  skin.height = 144;
  const ctx = skin.getContext('2d');
  ctx.drawImage(img, ...area, 0, 0, 240, 144);
  if (grey) {
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 240, 144);
  }
  return skin;
};

const drawShadow = (ctx, p, floor) => {
  const strength = clamp(1 - (floor - p.y - p.b) / 90, 0, 1) * 0.34;
  if (!strength) return;
  ctx.save();
  ctx.translate(p.x, floor - 2);
  ctx.scale(p.a * 1.25, 9);
  const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  shade.addColorStop(0, `rgba(0, 0, 0, ${strength})`);
  shade.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = shade;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
};

/* The skin turns with the pebble; the light always comes from above. */
const drawPebble = (ctx, p, skin) => {
  const { a, b, turn } = p;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(turn);
  ctx.beginPath();
  ctx.ellipse(0, 0, a, b, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(skin, -a, -b, a * 2, b * 2);
  ctx.rotate(-turn);
  const tall = Math.hypot(a * Math.sin(turn), b * Math.cos(turn));
  const light = ctx.createLinearGradient(0, -tall, 0, tall);
  light.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
  light.addColorStop(0.32, 'rgba(255, 255, 255, 0.08)');
  light.addColorStop(0.55, 'rgba(0, 0, 0, 0.04)');
  light.addColorStop(1, 'rgba(0, 0, 0, 0.6)');
  ctx.fillStyle = light;
  ctx.fillRect(-a, -a, a * 2, a * 2);
  ctx.restore();
};

/**
 * Fills the canvas in `ref` with pebbles that drop in when it is first seen. A mouse
 * pushes them by moving through; pressing picks one up, so it can be thrown. The loop
 * stops once they lie still. With reduced motion they are already lying there.
 */
const usePebbles = (ref) => {
  useEffect(() => {
    const root = ref.current;
    const canvas = root.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pit = { width: 0, height: 0, corner: 0 };
    let pebbles = [];
    let skins = [];
    let pointer = null; // { x, y, fromX, fromY, held, gripX, gripY, touched }
    let visible = false;
    let gone = false;
    let still = 0;
    let frame = 0;
    let last = 0;
    let owed = 0; // time not yet simulated, in seconds

    const draw = () => {
      ctx.clearRect(0, 0, pit.width, pit.height);
      pebbles.forEach((p) => drawShadow(ctx, p, pit.height));
      pebbles.forEach((p, i) => drawPebble(ctx, p, skins[PATTERN[i % PATTERN.length]]));
    };

    const tick = (now) => {
      owed = Math.min(owed + (now - last) / 1000, 1 / 30);
      last = now;
      for (; owed >= TICK; owed -= TICK) {
        advance(pebbles, pit, pointer);
        if (pointer) {
          pointer.fromX = pointer.x;
          pointer.fromY = pointer.y;
        }
      }
      if (pointer?.touched || pointer?.held) root.classList.add('is-played');
      draw();
      const busy = pebbles.some((p) => Math.hypot(p.vx, p.vy) > 8 || Math.abs(p.spin) > 0.12);
      still = busy ? 0 : still + 1;
      frame = visible && still < 20 ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      still = 0;
      if (frame || !visible || !pebbles.length) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const fill = () => {
      const count = clamp(Math.round(pit.width / 62), 8, 22);
      const scale = pit.width < 600 ? 0.82 : 1;
      pebbles = Array.from({ length: count }, (_, i) => {
        const p = makePebble(i, scale);
        p.x = pit.width * (0.08 + 0.84 * ((i * 0.414) % 1));
        p.y = -50 - i * 42;
        p.turn = ((i * 37) % 100) / 100 - 0.5;
        p.spin = ((i * 53) % 7) - 3;
        return p;
      });
      if (calm.matches) {
        for (let i = 0; i < 600; i += 1) advance(pebbles, pit);
        draw();
      }
    };

    const place = (e) => {
      const box = canvas.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    /* The pebble under the pointer, or the nearest within a finger's width of it. */
    const pick = ({ x, y }) => {
      let best = null;
      pebbles.forEach((p) => {
        const [dx, dy] = [x - p.x, y - p.y];
        const lx = dx * Math.cos(p.turn) + dy * Math.sin(p.turn);
        const ly = dy * Math.cos(p.turn) - dx * Math.sin(p.turn);
        const reach = Math.hypot(lx / p.a, ly / p.b);
        const far = reach > 1 ? Math.hypot(dx, dy) * (1 - 1 / reach) : 0;
        if (far > FINGER + 8 || (best && best.far <= far)) return;
        const within = Math.max(1, reach);
        best = { held: p, gripX: lx / within, gripY: ly / within, far };
      });
      return best;
    };

    const onDown = (e) => {
      if (e.button !== 0 || pointer?.held) return;
      const at = place(e);
      pointer = { id: e.pointerId, ...at, fromX: at.x, fromY: at.y, ...pick(at) };
      if (pointer.held) {
        canvas.setPointerCapture(e.pointerId);
        root.classList.add('is-held');
      }
      wake();
    };
    const onMove = (e) => {
      if (pointer?.held && pointer.id !== e.pointerId) return;
      const at = place(e);
      pointer ??= { id: e.pointerId, ...at, fromX: at.x, fromY: at.y };
      pointer.x = at.x;
      pointer.y = at.y;
      wake();
    };
    const onEnd = (e) => {
      if (pointer?.id !== e.pointerId || (e.type === 'pointerleave' && pointer.held)) return;
      pointer = null;
      root.classList.remove('is-held');
      wake();
    };

    const measure = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      pit.width = root.clientWidth;
      pit.height = root.clientHeight;
      pit.corner = parseFloat(getComputedStyle(root).borderBottomLeftRadius) || 0;
      canvas.width = pit.width * ratio;
      canvas.height = pit.height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      pebbles.forEach((p) => {
        p.x = clamp(p.x, p.a, pit.width - p.a);
        p.y = Math.min(p.y, pit.height - p.b);
      });
      if (pebbles.length) draw();
      wake();
    };

    const sized = new ResizeObserver(measure);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (entry.intersectionRatio >= 0.4 && !skins.length) {
        skins = SKINS.map(() => null);
        Promise.all(SKINS.map(loadSkin)).then((loaded) => {
          if (gone) return;
          skins = loaded;
          fill();
          wake();
        }, () => {}); // without the stones it is an empty dish
      }
      wake();
    }, { threshold: [0, 0.4] });
    measure();
    sized.observe(root);
    seen.observe(root);

    const listeners = { pointerdown: onDown, pointermove: onMove, pointerup: onEnd, pointercancel: onEnd, pointerleave: onEnd };
    Object.entries(listeners).forEach(([type, fn]) => canvas.addEventListener(type, fn));

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      sized.disconnect();
      seen.disconnect();
      Object.entries(listeners).forEach(([type, fn]) => canvas.removeEventListener(type, fn));
    };
  }, [ref]);
};

export default usePebbles;
