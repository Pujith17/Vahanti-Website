import { useCallback, useEffect, useRef } from 'react';

const WORLD = { width: 112, height: 44 }; // in em
const LEAD = 0.45; // the story starts this far before the stage is pinned, in screens

/* Places in the world, in em: x from its left edge, y up from the ground. */
const BED = 5; // floor of the trailer
const LOAD = 47; // where the shipment sits in the parked truck
const LANE = 64.5; // where the forklift waits
const REACH = 6; // from the forklift's mast to the middle of its load
const GRIP = 0.3; // how far the forks are above the bottom of a pallet
const BIN = { x: 87.5, y: 14.9 };
const STIFF = 9; // how eagerly the story follows the scroll
const TRUCK = 54; // how long it is, and a little more

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = (t) => t * t * (3 - 2 * t);

/* A value that moves through [time, value] keys. It keeps its speed through a key on the
   way, and comes to rest only where it waits or turns back. */
const path = (keys) => {
  const slope = keys.slice(1).map(([t, v], i) => (v - keys[i][1]) / (t - keys[i][0]));
  const speed = keys.map((_, i) => {
    const [a, b] = [slope[i - 1] ?? 0, slope[i] ?? 0];
    return a * b > 0 ? (2 * a * b) / (a + b) : 0;
  });
  return (t) => {
    const i = keys.findIndex(([at]) => at > t);
    if (i === 0) return keys[0][1];
    if (i < 0) return keys[keys.length - 1][1];
    const [[t0, a], [t1, b]] = [keys[i - 1], keys[i]];
    const [d, u] = [t1 - t0, (t - t0) / (t1 - t0)];
    const w = 1 - u;
    return a * w * w * (1 + 2 * u) + b * u * u * (3 - 2 * u) + d * u * w * (speed[i - 1] * w - speed[i] * u);
  };
};

const SHELF = BIN.x - REACH;
const DOCK = LOAD + REACH;
const forkX = path([[3.12, LANE], [3.42, DOCK], [3.52, DOCK], [3.82, LANE], [4.24, LANE], [4.62, SHELF], [4.78, SHELF], [5.04, LANE], [5.8, 22], [7.55, 22], [8.16, SHELF], [8.32, SHELF], [8.58, LANE], [8.68, LANE], [8.98, 56]]);
const forkY = path([[2.9, 0.4], [3.14, BED + GRIP], [3.42, BED + GRIP], [3.52, BED + 1.5], [3.86, 1.4], [4.02, 1.4], [4.42, BIN.y + 1.6], [4.62, BIN.y + 1.6], [4.76, BIN.y + GRIP], [5, BIN.y + GRIP], [5.36, 0.4], [7.6, 0.4], [7.98, BIN.y + GRIP], [8.22, BIN.y + GRIP], [8.32, BIN.y + 1.6], [8.48, BIN.y + 1.6], [8.78, 1.4]]);
const forkTurn = path([[3.82, -1], [4.18, 1], [8.52, 1], [8.8, -1]]);
const truckAway = path([[0, 1], [0.68, 0], [3.6, 0], [4.2, 1]]); // 1 is out of sight
const sideOpen = path([[1.02, 0], [1.5, -354], [3.5, -354], [3.68, 0]]); // of the trailer, in its own units
const OPEN = 1.5;
const PICKED = 3.42;
const STORED = 4.76;
const TAKEN = 8.22;

/* What a narrow screen looks at, where the world is wider than the view. */
const camera = path([[0.9, 25], [1.5, 34], [3.45, 34], [3.95, 64], [4.62, 90], [8.32, 90], [8.98, 54]]);

/**
 * Plays the cargo journey as the page scrolls through `ref`. Time runs in stages, from
 * 0 to --stages. It moves the truck, forklift and shipment, toggles `is-on` on anything
 * with [data-from] and [data-to], and counts up [data-amount]. `onStage` hears about each
 * new stage. Returns goTo(stage), which scrolls there. The loop stops when the page does.
 */
const useCargoJourney = (ref, onStage) => {
  const scrollRef = useRef(null);

  useEffect(() => {
    const track = ref.current;
    const stages = Number(track.style.getPropertyValue('--stages'));
    const find = (s) => track.querySelector(s);
    const [view, world, truck, load, side, door, parcel, forklift, mast, forks] = [
      '.journey-view', '.journey-world', '.truck', '.truck-load', '.truck-side', '.truck-door',
      '.parcel', '.forklift', '.forklift-mast', '.forklift-forks',
    ].map(find);
    const wheels = [...truck.querySelectorAll('.wheel')];
    const forkWheels = [...forklift.querySelectorAll('.wheel')];
    const cues = [...track.querySelectorAll('[data-from]')].map((node) => ({
      node, from: Number(node.dataset.from), to: Number(node.dataset.to ?? Infinity),
    }));
    const amounts = [...track.querySelectorAll('[data-amount]')].map((node) => ({
      node, value: Number(node.dataset.amount), from: Number(node.dataset.countFrom), until: Number(node.dataset.countUntil),
    }));

    let em = 10;
    let size = { width: 0, height: 0 };
    let beside = false; // plates to the right of the world, when there is no room above it
    let now = 0;
    let speed = 0; // in stages a second
    let stage = -1;
    let visible = false;
    let frame = 0;
    let last = 0;

    /* Touches the page only where something changed since the last frame. */
    const shown = new Map();
    const put = (node, what, value) => {
      const was = shown.get(node) ?? {};
      if (was[what] === value) return;
      shown.set(node, { ...was, [what]: value });
      if (what === 'on') node.classList.toggle('is-on', value);
      else if (what === 'text') node.textContent = value;
      else node.style[what] = value;
    };

    const draw = () => {
      const free = size.width - WORLD.width * em;
      let pan = free / 2;
      if (beside) pan = 0;
      else if (free < 0) pan = clamp(size.width / 2 - camera(now) * em, free, 0);
      put(world, 'translate', `${pan.toFixed(1)}px 0`);

      const tx = -truckAway(now) * (TRUCK + Math.max(pan, 0) / em + 8);
      put(truck, 'translate', `${tx.toFixed(3)}em 0`);
      wheels.forEach((w) => { put(w, 'rotate', `${(tx / 2.4).toFixed(3)}rad`); });
      const slid = sideOpen(now);
      put(side, 'translate', `${slid.toFixed(1)}px 0`);
      put(door, 'scale', `1 ${(1 + slid / 380).toFixed(3)}`);

      const fx = forkX(now);
      const fy = forkY(now);
      const face = forkTurn(now);
      put(forklift, 'translate', `${fx.toFixed(3)}em 0`);
      put(forklift, 'scale', `${face.toFixed(3)} 1`);
      forkWheels.forEach((w) => { put(w, 'rotate', `${((fx * face) / 1.65).toFixed(3)}rad`); });
      put(forks, 'translate', `0 ${(-fy * 10).toFixed(2)}px`);
      put(mast, 'translate', `0 ${Math.min(0, 100 - fy * 10).toFixed(2)}px`);

      // Behind the closed side the shipment is part of the truck; after that it is its own
      const open = now >= OPEN;
      put(load, 'visibility', open ? 'hidden' : '');
      put(parcel, 'visibility', open ? '' : 'hidden');
      let [x, y] = [fx + face * REACH, fy - GRIP];
      if (now < PICKED) [x, y] = [LOAD, BED];
      else if (now >= STORED && now < TAKEN) ({ x, y } = BIN);
      put(parcel, 'translate', `${x.toFixed(3)}em ${(-y).toFixed(3)}em`);

      cues.forEach(({ node, from, to }) => put(node, 'on', now >= from && now < to));
      amounts.forEach(({ node, value, from, until }) => {
        put(node, 'text', `$${Math.round(value * smooth(clamp((now - from) / (until - from))))}.00`);
      });

      const next = clamp(Math.floor(now), 0, stages - 1);
      if (next !== stage) {
        stage = next;
        onStage(next);
      }
    };

    /* The scroll distance that all the stages share, and where it starts. */
    const range = () => {
      const lead = window.innerHeight * LEAD;
      return { lead, length: track.offsetHeight - window.innerHeight + lead };
    };
    const target = () => {
      const { lead, length } = range();
      return clamp((lead - track.getBoundingClientRect().top) / length) * stages;
    };

    const tick = (time) => {
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      const goal = target();
      // A spring that never overshoots: it gathers speed and slows down softly, so the
      // separate clicks of a mouse wheel become one movement.
      const pull = speed + STIFF * (now - goal);
      const fade = Math.exp(-STIFF * dt);
      now = goal + (now - goal + pull * dt) * fade;
      speed = (speed - STIFF * pull * dt) * fade;
      const settled = Math.abs(goal - now) < 0.001 && Math.abs(speed) < 0.01;
      if (settled) [now, speed] = [goal, 0];
      draw();
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame || !visible) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const measure = () => {
      size = { width: view.clientWidth, height: view.clientHeight };
      if (!size.width) return;
      const { width, height } = size;
      const wide = width >= 900;
      beside = wide && height < 410;
      if (wide) em = Math.min((width - (beside ? 392 : 0)) / WORLD.width, height / WORLD.height);
      else em = Math.max(width / WORLD.width, (height * 0.5) / 34);
      view.classList.toggle('is-beside', beside);
      view.style.setProperty('--em', `${em}px`);
      draw();
      wake();
    };

    scrollRef.current = (n) => {
      const { lead, length } = range();
      const top = track.getBoundingClientRect().top + window.scrollY - lead;
      window.scrollTo({ top: top + (length * (n === stages - 1 ? stages : n + 0.62)) / stages });
    };

    const sized = new ResizeObserver(measure);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      // Coming back from far away: be there already instead of fast-forwarding.
      if (visible && Math.abs(target() - now) > 2) [now, speed] = [target(), 0];
      wake();
    }, { rootMargin: '50% 0px' });
    sized.observe(view);
    seen.observe(track);
    window.addEventListener('scroll', wake, { passive: true });

    return () => {
      scrollRef.current = null;
      cancelAnimationFrame(frame);
      sized.disconnect();
      seen.disconnect();
      window.removeEventListener('scroll', wake);
    };
  }, [ref, onStage]);

  return useCallback((n) => scrollRef.current?.(n), []);
};

export default useCargoJourney;
