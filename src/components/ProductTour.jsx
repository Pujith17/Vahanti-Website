import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { STONES } from './stones';
import useLiquidGlass from '../hooks/useLiquidGlass';
import useStoneRoute, { isPlainClick } from '../hooks/useStoneRoute';
import './ProductTour.css';

const TourStep = ({ id, name, desc, tagline }) => {
  const ref = useRef(null);
  const open = useStoneRoute();
  useLiquidGlass(ref, { rim: 26, strength: 110 });

  const onClick = (e) => {
    if (!isPlainClick(e)) return;
    e.preventDefault();
    open(id, e.currentTarget.closest('.tour'));
  };

  return (
    <li className="tour-step">
      <article className="tour-plate glass" ref={ref}>
        <h3 className="title-1">{name}</h3>
        <p className="tour-kind">{desc}</p>
        <p className="title-3">{tagline}</p>
        <Link to={`/products#${id}`} className="btn btn--prominent" onClick={onClick}>Explore {name}</Link>
      </article>
    </li>
  );
};

/* The stage stays put while the plates scroll over it. The camera is a CSS
   scroll-driven animation, so there is no scroll listener and no pinning script. */
const ProductTour = () => (
  <section className="tour" aria-label="A closer look at our products">
    <div className="tour-stage" aria-hidden="true">
      <span className="tour-pool tour-pool--yellow" />
      <span className="tour-pool tour-pool--red" />
      <div className="tour-camera">
        {[...STONES].reverse().map((s) => (
          <img key={s.id} className={`tour-stone tour-stone--${s.id}`} data-stone={s.id} src={s.bare} alt="" width="1120" height="960" loading="lazy" />
        ))}
      </div>
    </div>
    <ul className="tour-steps">
      {STONES.map((s) => <TourStep key={s.id} {...s} />)}
    </ul>
  </section>
);

export default ProductTour;
