import React from 'react';
import { Link } from 'react-router-dom';
import skylnk from '../assets/stone-skylnk.webp';
import roadlnk from '../assets/stone-roadlnk.webp';
import controlTower from '../assets/stone-control-tower.webp';
import shadow from '../assets/stone-shadow.webp';
import './Cairn.css';

/* One stone per product, listed top to bottom. */
const STONES = [
  { id: 'skylnk', src: skylnk, name: 'Skylnk', desc: 'Cargo Intelligence Platform' },
  { id: 'roadlnk', src: roadlnk, name: 'RoadLnk', desc: 'Cargo Operations Platform' },
  { id: 'control-tower', src: controlTower, name: 'Control Tower', desc: 'Agentic Control Center' },
];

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
        {STONES.map((s) => (
          <li key={s.id} className={`cairn-label cairn-label--${s.id}`}>
            <Link to={`/products#${s.id}`}>
              <span className="cairn-name">{s.name}</span>
              <span className="cairn-desc">{s.desc}</span>
            </Link>
          </li>
        ))}
      </ul>
    )}
  </div>
);

export default Cairn;
