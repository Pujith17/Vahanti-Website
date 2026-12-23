import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/* Resolves once the products page is on screen, with its stones decoded. */
const productsReady = async () => {
  for (let i = 0; i < 100; i += 1) {
    const stones = document.querySelectorAll('.products .cairn-stone img');
    if (stones.length) {
      await Promise.all([...stones].map((img) => img.decode().catch(() => {})));
      break;
    }
    await new Promise((done) => { setTimeout(done, 10); });
  }
  // Lets the page's own effects run first, such as scrolling to the product.
  await new Promise((done) => { setTimeout(done, 40); });
};

const nameStones = (stage) => {
  const stones = [...(stage?.querySelectorAll('[data-stone]') ?? [])];
  stones.forEach((s) => { s.style.viewTransitionName = `stone-${s.dataset.stone}`; });
  return () => stones.forEach((s) => { s.style.viewTransitionName = ''; });
};

/**
 * Returns open(id, stage): goes to a product while the stones in `stage` glide
 * to their places on the products page. Where view transitions aren't
 * available, or with reduced motion, it is an ordinary page change.
 */
const useStoneRoute = () => {
  const navigate = useNavigate();

  return useCallback((id, stage) => {
    const to = `/products#${id}`;
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      navigate(to);
      return;
    }
    const root = document.documentElement;
    let release = nameStones(stage);
    root.dataset.transition = 'stones';
    const transition = document.startViewTransition(async () => {
      release();
      navigate(to);
      await productsReady();
      release = nameStones(document.querySelector('.products .cairn'));
    });
    transition.finished.finally(() => {
      release();
      delete root.dataset.transition;
    });
  }, [navigate]);
};

/* For links: leaves new-tab and other modified clicks to the browser. */
export const isPlainClick = (e) => e.button === 0 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

export default useStoneRoute;
