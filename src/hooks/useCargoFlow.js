import { useCallback, useEffect, useRef } from 'react';

const FALL = 'cubic-bezier(0.5, 0, 0.8, 0.6)'; // stones speed up as they drop
const PRESS = [{ scale: '1' }, { scale: '1.03 0.9', offset: 0.3 }, { scale: '0.99 1.02', offset: 0.65 }, { scale: '1' }];

/**
 * Drops small stones through the flow diagram in `ref`: grey ones run from an
 * input into the middle, then a coloured one leaves for each output. It plays once
 * when the diagram is first seen, for under five seconds, and then only when the
 * returned send(input) is called.
 */
const useCargoFlow = (ref) => {
  const sendRef = useRef(null);

  useEffect(() => {
    const root = ref.current;
    const layer = root.querySelector('.flow-cargo');
    const via = root.querySelector('strong');
    const inputs = [...root.querySelectorAll('.flow-in li')];
    const outputs = [...root.querySelectorAll('.flow-out li')];
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timers = new Set();
    const last = inputs.map(() => 0);

    const later = (fn, ms) => {
      const t = setTimeout(() => { timers.delete(t); fn(); }, ms);
      timers.add(t);
    };
    const press = (node) => node.animate(PRESS, { duration: 420, easing: 'ease-out' });

    /* The same curve as the wire, in pixels, running from inside one node to inside the next. */
    const route = (a, b) => {
      const o = root.getBoundingClientRect();
      const [p, q] = [a, b].map((n) => n.getBoundingClientRect());
      const x1 = p.left + p.width / 2 - o.left;
      const x2 = q.left + q.width / 2 - o.left;
      const y1 = p.bottom - o.top;
      const y2 = q.top - o.top;
      const h = y2 - y1;
      return `M${x1} ${y1 - 14} L${x1} ${y1} C${x1} ${y1 + h * 0.6}, ${x2} ${y1 + h * 0.4}, ${x2} ${y2} L${x2} ${y2 + 14}`;
    };

    const drop = (a, b, kind, done) => {
      const stone = document.createElement('span');
      stone.className = `cargo cargo--${kind}`;
      stone.style.offsetPath = `path('${route(a, b)}')`;
      layer.append(stone);
      // `transform`, not `rotate`: the latter would turn the path as well as the stone.
      stone.animate(
        [{ offsetDistance: '0%', transform: 'rotate(-20deg)' }, { offsetDistance: '100%', transform: 'rotate(40deg)' }],
        { duration: 760, easing: FALL, fill: 'both' },
      ).finished.then(() => { stone.remove(); press(b); done?.(); }, () => stone.remove());
    };

    const send = (i) => {
      const now = performance.now();
      if (calm.matches || now - last[i] < 500) return;
      last[i] = now;
      drop(inputs[i], via, 'raw', () => later(() => drop(via, outputs[i], i), 160));
    };
    sendRef.current = send;

    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      [0, 1, 2, 1, 0, 2].forEach((i, n) => later(() => send(i), 250 + n * 380));
    }, { threshold: 0.6 });
    seen.observe(root);

    return () => {
      seen.disconnect();
      timers.forEach(clearTimeout);
      layer.replaceChildren();
      sendRef.current = null;
    };
  }, [ref]);

  return useCallback((i) => sendRef.current?.(i), []);
};

export default useCargoFlow;
