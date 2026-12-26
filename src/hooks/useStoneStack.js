import { useEffect, useRef } from 'react';

/* Bottom to top. A lifted stone carries every stone above it. */
const ORDER = ['control-tower', 'roadlnk', 'skylnk'];

const HOME = { k: 210, c: 17 }; // spring back to the stack
const RIDE = { k: 420, c: 30 }; // stones riding on a lifted one
const REACH = 0.34; // how far a stone follows 1:1, as a share of the cairn's width
const BARE_AT = 0.07; // gap at which the contact shadow has fully gone
const LIFT = 0.055; // the chosen stone rises this far off the one below, as a share of the width
const ROOM = 0.09; // and the stones above it make this much room
const GROW = 0.12; // how much larger it gets as it comes forward
const AWAY = 0.62; // how high a stone waits before it is placed, as a share of the width

/* Follows the pointer 1:1, then gives less and less. */
const rubber = (v, limit) => {
  const over = Math.abs(v) - limit;
  return over <= 0 ? v : Math.sign(v) * (limit + (limit * over) / (over + limit * 3));
};

/**
 * Lets people pick up the stones in a cairn. Expects, inside `ref`:
 *   [data-stone]  the artwork      [data-grab]   its hit area
 *   [data-contact] the shadow left by the stone above
 *   [data-label]  a label that drifts with its stone (optional)
 * Positions go straight to the DOM, and the loop stops once everything is at rest.
 *
 * `placed` is how many stones are down, counted from the bottom; the rest wait out
 * of sight above and drop in when it goes up. `onPick(id)` runs when a stone is
 * clicked without being dragged. `focus` is the id of a stone to lift out of the
 * stack and bring forward.
 */
const useStoneStack = (ref, { placed = ORDER.length, onPick, focus } = {}) => {
  const options = useRef({ placed, onPick, focus });
  const wakeRef = useRef(null);

  useEffect(() => {
    options.current = { placed, onPick, focus };
    wakeRef.current?.();
  }, [placed, onPick, focus]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;

    const find = (attr, id) => root.querySelector(`[data-${attr}="${id}"]`);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stones = ORDER.map((id) => ({
      id,
      x: 0, y: 0, vx: 0, vy: 0,
      squash: 0, vs: 0,
      near: 0, vn: 0,
      art: find('stone', id),
      grab: find('grab', id),
      label: find('label', id),
      contact: root.querySelector(`[data-stone="${id}"] [data-contact]`),
    }));

    let width = root.offsetWidth;
    const isAway = (i) => i >= options.current.placed;
    /* Where stone i rests: on the stack, or opened up around the chosen stone. */
    const rest = (i) => {
      const f = ORDER.indexOf(options.current.focus);
      if (f < 0 || i < f) return 0;
      const lift = f ? LIFT : 0;
      return -(i === f ? lift : lift + ROOM) * width;
    };
    stones.forEach((s, i) => {
      s.y = isAway(i) ? -AWAY * width : rest(i);
      s.near = Number(s.id === options.current.focus);
    });
    let held = null; // { i, id, startX, startY, x, y }
    let lean = 0; // the stack leans a little towards the pointer
    let visible = true;
    let frame = 0;
    let last = 0;

    const draw = () => {
      stones.forEach((s, i) => {
        const tilt = Math.max(-14, Math.min(14, s.vx * 0.012 + (s.x / width) * 16));
        s.art.style.translate = `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`;
        s.art.style.rotate = `${tilt.toFixed(2)}deg`;
        const size = 1 + s.near * GROW;
        s.art.style.scale = `${(size * (1 + s.squash * 0.5)).toFixed(4)} ${(size * (1 - s.squash)).toFixed(4)}`;
        s.grab.style.translate = s.art.style.translate;
        s.grab.style.visibility = isAway(i) ? 'hidden' : '';
        s.art.style.opacity = isAway(i) || s.falling ? Math.max(0, Math.min(1, (AWAY + s.y / width) / 0.2)).toFixed(3) : '';
        if (s.label) s.label.style.translate = `${(s.x * 0.45).toFixed(2)}px ${(s.y * 0.45).toFixed(2)}px`;
        const above = stones[i + 1];
        if (s.contact && above) {
          const gap = Math.hypot(above.x - s.x, above.y - s.y) / width;
          s.contact.style.opacity = Math.max(0, 1 - gap / BARE_AT).toFixed(3);
        }
      });
      const [base] = stones;
      root.style.setProperty('--lift', Math.max(0, -base.y / width).toFixed(3));
      root.style.setProperty('--shift', `${base.x.toFixed(1)}px`);
    };

    const step = (dt) => {
      let moving = Boolean(held);
      stones.forEach((s, i) => {
        if (held?.i === i) {
          const x = rubber(held.x, width * REACH);
          // A stone can't be pushed down through the ones below it.
          const y = Math.min(rubber(held.y, width * REACH), width * 0.02);
          s.vx = s.vx * 0.7 + ((x - s.x) / dt) * 0.3;
          s.vy = s.vy * 0.7 + ((y - s.y) / dt) * 0.3;
          s.x = x;
          s.y = y;
        } else {
          const away = isAway(i);
          const riding = held && i > held.i && !away;
          s.falling = away || (s.falling && Math.abs(s.y) > 1);
          const { k, c } = riding ? RIDE : HOME;
          const damp = calm.matches || away ? 2 * Math.sqrt(k) : c;
          const tx = riding ? stones[i - 1].x : lean * (i + 1);
          const ty = away ? -AWAY * width : riding ? stones[i - 1].y : rest(i);
          s.vx += (k * (tx - s.x) - damp * s.vx) * dt;
          s.vy += (k * (ty - s.y) - damp * s.vy) * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;

          // Landing: stop at the stone below, bounce a little and press everything under it.
          const floor = i ? stones[i - 1].y : 0;
          if (!riding && !away && s.y > floor && s.vy > 0) {
            const hit = Math.min(s.vy / 1400, 1);
            s.y = floor;
            s.vy *= -0.22;
            if (!calm.matches && hit > 0.06) {
              for (let j = i; j >= 0; j -= 1) stones[j].vs += hit * 1.7 * 0.6 ** (i - j);
            }
          }
          if (Math.abs(s.x - tx) > 0.1 || Math.abs(s.y - ty) > 0.1 || Math.hypot(s.vx, s.vy) > 2) moving = true;
        }
        s.vs += (-520 * s.squash - 22 * s.vs) * dt;
        s.squash += s.vs * dt;
        const near = Number(s.id === options.current.focus);
        s.vn += (HOME.k * (near - s.near) - (calm.matches ? 2 * Math.sqrt(HOME.k) : HOME.c) * s.vn) * dt;
        s.near += s.vn * dt;
        if (Math.abs(near - s.near) > 0.002 || Math.abs(s.vn) > 0.02) moving = true;
        if (Math.abs(s.squash) > 0.0005 || Math.abs(s.vs) > 0.01) moving = true;
      });
      return moving;
    };

    const tick = (now) => {
      // Two half steps keep the springs stable on slow frames.
      const dt = Math.min((now - last) / 1000, 1 / 30) / 2 || 1 / 240;
      last = now;
      step(dt);
      const moving = step(dt);
      draw();
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;
    draw();

    const onDown = (e) => {
      const i = stones.findIndex((s) => s.grab === e.currentTarget);
      if (held || e.button !== 0) return;
      const s = stones[i];
      s.grab.setPointerCapture(e.pointerId);
      held = { i, id: e.pointerId, startX: e.clientX - s.x, startY: e.clientY - s.y, x: s.x, y: s.y, fromX: e.clientX, fromY: e.clientY };
      root.classList.add('is-held');
      wake();
    };
    const onMove = (e) => {
      if (held?.id === e.pointerId) {
        held.x = e.clientX - held.startX;
        held.y = e.clientY - held.startY;
      }
    };
    const onUp = (e) => {
      if (held?.id !== e.pointerId) return;
      const { i, fromX, fromY } = held;
      const clicked = e.type === 'pointerup' && Math.hypot(e.clientX - fromX, e.clientY - fromY) < 6;
      held = null;
      root.classList.remove('is-held');
      wake();
      if (clicked) options.current.onPick?.(stones[i].id, root);
    };

    const onLean = (e) => {
      if (e.pointerType !== 'mouse' || calm.matches) return;
      const next = (e.clientX / window.innerWidth - 0.5) * 7;
      if (Math.abs(next - lean) < 0.15) return;
      lean = next;
      if (visible) wake();
    };

    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    // Keep every stone at the same relative height, or a waiting one drifts into view.
    const sized = new ResizeObserver(() => {
      const next = root.offsetWidth;
      if (!next || next === width) return;
      stones.forEach((s) => {
        s.x *= next / width;
        s.y *= next / width;
      });
      width = next;
      draw();
    });
    seen.observe(root);
    sized.observe(root);

    stones.forEach(({ grab }) => {
      grab.addEventListener('pointerdown', onDown);
      grab.addEventListener('pointermove', onMove);
      grab.addEventListener('pointerup', onUp);
      grab.addEventListener('pointercancel', onUp);
    });
    window.addEventListener('pointermove', onLean, { passive: true });

    return () => {
      wakeRef.current = null;
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      stones.forEach(({ grab }) => {
        grab.removeEventListener('pointerdown', onDown);
        grab.removeEventListener('pointermove', onMove);
        grab.removeEventListener('pointerup', onUp);
        grab.removeEventListener('pointercancel', onUp);
      });
      window.removeEventListener('pointermove', onLean);
    };
  }, [ref]);
};

export default useStoneStack;
