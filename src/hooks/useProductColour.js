import { useLayoutEffect, useRef } from 'react';
import ripple from './ripple';
import { syncBrowserColour } from './useTheme';

/**
 * Gives the whole page the colour of `product` for as long as the caller is mounted.
 * Returns change(stone, navigate): runs `navigate`, and once the next product has
 * rendered, lets its colour spread out from `stone`.
 */
const useProductColour = (product) => {
  const rendered = useRef(null);

  useLayoutEffect(() => {
    document.documentElement.dataset.product = product;
    syncBrowserColour();
    rendered.current?.();
  }, [product]);

  useLayoutEffect(() => () => {
    rendered.current?.();
    delete document.documentElement.dataset.product;
    syncBrowserColour();
  }, []);

  return (stone, navigate) => {
    rendered.current?.(); // a quick second choice replaces the first
    ripple('product', stone, () => new Promise((done) => {
      rendered.current = done;
      navigate();
    }));
  };
};

export default useProductColour;
