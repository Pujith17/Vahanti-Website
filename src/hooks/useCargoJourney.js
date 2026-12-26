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
const TRUCK = 54; // how long it is, and a little more

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = (t) => t * t * (3 - 2 * t);

/* A value that moves through [time, value] keys, easing in and out of each. */
const along = (keys, t) => {
  const i = keys.findIndex(([at]) => at > t);
  if (i === 0) return keys[0][1];
  if (i < 0) return keys[keys.length - 1][1];
  const [[t0, a], [t1, b]] = [keys[i - 1], keys[i]];
  return a + (b - a) * smooth((t - t0) / (t1 - t0));
};

const SHELF = BIN.x - REACH;
const FORK_X = [[3.32, LANE], [3.52, LOAD + REACH], [3.58, LOAD + REACH], [3.78, LANE], [4.42, LANE], [4.66, SHELF], [4.76, SHELF], [4.94, LANE], [5.4, 22], [8.04, 22], [8.26, SHELF], [8.36, SHELF], [8.54, LANE], [8.76, LANE], [8.92, 58]];
const FORK_Y = [[3.2, 0.4], [3.33, BED + GRIP], [3.52, BED + GRIP], [3.58, BED + 1.5], [3.78, 1.4], [4.16, 1.4], [4.42, BIN.y + 1.6], [4.66, BIN.y + 1.6], [4.76, BIN.y + GRIP], [4.94, BIN.y + GRIP], [5.1, 0.4], [8.04, 0.4], [8.14, BIN.y + GRIP], [8.3, BIN.y + GRIP], [8.36, BIN.y + 1.6], [8.52, BIN.y + 1.6], [8.66, 1.4]];
const FORK_TURN = [[3.9, -1], [4.14, 1], [8.6, 1], [8.76, -1]];
const TRUCK_AWAY = [[0, 1], [0.5, 0], [3.64, 0], [4, 1]]; // 1 is out of sight
const SIDE = [[1.05, 0], [1.35, -354], [3.58, -354], [3.7, 0]]; // of the trailer, in its own units
const OPEN = 1.36;
const PICKED = 3.52;
const STORED = 4.76;
const TAKEN = 8.3;

/* What a narrow screen looks at, where the world is wider than the view. */
const CAMERA = [[1, 25], [1.35, 34], [3.6, 34], [3.95, 62], [4.2, 66], [4.6, 90], [8.4, 90], [8.92, 54]];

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
    let stage = -1;
    let visible = false;
    let frame = 0;
    let last = 0;

    const draw = () => {
      const free = size.width - WORLD.width * em;
      let pan = free / 2;
      if (beside) pan = 0;
      else if (free < 0) pan = clamp(size.width / 2 - along(CAMERA, now) * em, free, 0);
      world.style.translate = `${pan.toFixed(1)}px 0`;

      const tx = -along(TRUCK_AWAY, now) * (TRUCK + Math.max(pan, 0) / em + 8);
      truck.style.translate = `${tx.toFixed(3)}em 0`;
      wheels.forEach((w) => { w.style.rotate = `${(tx / 2.4).toFixed(3)}rad`; });
      const slid = along(SIDE, now);
      side.style.translate = `${slid.toFixed(1)}px 0`;
      door.style.scale = `1 ${(1 + slid / 380).toFixed(3)}`;

      const fx = along(FORK_X, now);
      const fy = along(FORK_Y, now);
      const face = along(FORK_TURN, now);
      forklift.style.translate = `${fx.toFixed(3)}em 0`;
      forklift.style.scale = `${face.toFixed(3)} 1`;
      forkWheels.forEach((w) => { w.style.rotate = `${((fx * face) / 1.65).toFixed(3)}rad`; });
      forks.style.translate = `0 ${(-fy * 10).toFixed(2)}px`;
      mast.style.translate = `0 ${Math.min(0, 100 - fy * 10).toFixed(2)}px`;

      // Behind the closed side the shipment is part of the truck; after that it is its own
      const open = now >= OPEN;
      load.style.visibility = open ? 'hidden' : '';
      parcel.style.visibility = open ? '' : 'hidden';
      let [x, y] = [fx + face * REACH, fy - GRIP];
      if (now < PICKED) [x, y] = [LOAD, BED];
      else if (now >= STORED && now < TAKEN) ({ x, y } = BIN);
      parcel.style.translate = `${x.toFixed(3)}em ${(-y).toFixed(3)}em`;

      cues.forEach(({ node, from, to }) => node.classList.toggle('is-on', now >= from && now < to));
      amounts.forEach(({ node, value, from, until }) => {
        node.textContent = `$${Math.round(value * smooth(clamp((now - from) / (until - from))))}.00`;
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
      now += (goal - now) * (1 - Math.exp(-dt * 9));
      const settled = Math.abs(goal - now) < 0.001;
      if (settled) now = goal;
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
      if (visible && Math.abs(target() - now) > 2) now = target();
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
