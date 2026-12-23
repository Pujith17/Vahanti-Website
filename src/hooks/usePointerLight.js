import { useEffect } from 'react';

/* Surfaces that catch the light. The highlight itself is drawn in motion.css. */
const LIT = '.team-card, .features article, .outcomes article, .product-audience dl > div, .tour-plate, .cairn-label a';

/* Moves a soft highlight across clay and glass with the mouse. */
const usePointerLight = () => {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    let frame = 0;
    let event = null;

    const paint = () => {
      frame = 0;
      const surface = event.target instanceof Element && event.target.closest(LIT);
      if (!surface) return;
      const box = surface.getBoundingClientRect();
      surface.style.setProperty('--light-x', `${(event.clientX - box.left).toFixed(0)}px`);
      surface.style.setProperty('--light-y', `${(event.clientY - box.top).toFixed(0)}px`);
    };
    const onMove = (e) => {
      event = e;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointermove', onMove);
    };
  }, []);
};

export default usePointerLight;
