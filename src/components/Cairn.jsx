import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import skylnk from '../assets/stone-skylnk.webp';
import roadlnk from '../assets/stone-roadlnk.webp';
import controlTower from '../assets/stone-control-tower.webp';
import shadow from '../assets/stone-shadow.webp';
import useLiquidGlass from '../hooks/useLiquidGlass';
import './Cairn.css';

/* One stone per product, listed top to bottom. */
const STONES = [
  { id: 'skylnk', src: skylnk, name: 'Skylnk', desc: 'Cargo Intelligence Platform' },
  { id: 'roadlnk', src: roadlnk, name: 'RoadLnk', desc: 'Cargo Operations Platform' },
  { id: 'control-tower', src: controlTower, name: 'Control Tower', desc: 'Agentic Control Center' },
];

/* A glass plate that overlaps the edge of its stone and bends it. */
const StoneLabel = ({ id, name, desc }) => {
  const ref = useRef(null);
  useLiquidGlass(ref, { rim: 18, strength: 70 });

  return (
    <li className={`cairn-label cairn-label--${id}`}>
      <Link to={`/products#${id}`} className="glass" ref={ref}>
        <span className="cairn-name">{name}</span>
        <span className="cairn-desc">{desc}</span>
      </Link>
    </li>
  );
};

/* All layers share one canvas size, so they register without offsets. */
const Cairn = ({ active, labelled = false }) => (
  <div className={`cairn${labelled ? ' cairn--labelled' : ''}${active ? ' cairn--focus' : ''}`}>
    <div className="cairn-art" aria-hidden="true">
      <img className="cairn-shadow" src={shadow} alt="" width="1120" height="1280" />
      {[...STONES].reverse().map((s) => (
        <img
          key={s.id}
          className={`cairn-stone cairn-stone--${s.id}${active === s.id ? ' is-active' : ''}`}
          src={s.src}
          alt=""
          width="1120"
          height="1280"
        />
      ))}
    </div>

    {labelled && (
      <ul className="cairn-labels" aria-label="Our products">
        {STONES.map((s) => <StoneLabel key={s.id} id={s.id} name={s.name} desc={s.desc} />)}
      </ul>
    )}
  </div>
);

export default Cairn;
