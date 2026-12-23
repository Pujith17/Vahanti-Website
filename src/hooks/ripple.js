let latest;

/**
 * Runs `update` (which may return a promise) as a view transition in which the new
 * page spreads out in a circle from the middle of `el`, like a ripple from a dropped
 * pebble. `kind` lands on <html data-transition> so the styles can tell ripples apart.
 * Without view transitions, or with reduced motion, it just updates.
 */
const ripple = (kind, el, update) => {
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update();
    return;
  }
  const box = el.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const root = document.documentElement;
  root.style.setProperty('--ripple-x', `${x}px`);
  root.style.setProperty('--ripple-y', `${y}px`);
  root.style.setProperty('--ripple-r', `${r}px`);
  root.dataset.transition = kind;
  const transition = document.startViewTransition(update);
  latest = transition;
  transition.finished.finally(() => {
    if (latest === transition) delete root.dataset.transition;
  });
};

export default ripple;
