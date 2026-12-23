import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import shadow from '../assets/stone-shadow.webp';
import { STONES } from './stones';
import useLiquidGlass from '../hooks/useLiquidGlass';
import useStoneRoute, { isPlainClick } from '../hooks/useStoneRoute';
import useStoneStack from '../hooks/useStoneStack';
import './Cairn.css';

/* A glass plate that overlaps the edge of its stone and bends it. */
const StoneLabel = ({ id, name, desc }) => {
  const ref = useRef(null);
  const open = useStoneRoute();
  useLiquidGlass(ref, { rim: 18, strength: 70 });

  const onClick = (e) => {
    if (!isPlainClick(e)) return;
    e.preventDefault();
    open(id, e.currentTarget.closest('.cairn'));
  };

  return (
    <li className={`cairn-label cairn-label--${id}`} data-label={id}>
      <Link to={`/products#${id}`} className="glass" ref={ref} onClick={onClick}>
        <span className="cairn-name">{name}</span>
        <span className="cairn-desc">{desc}</span>
      </Link>
    </li>
  );
};

/* All layers share one canvas size, so they register without offsets. */
const Cairn = ({ active, labelled = false, placed, onPick }) => {
  const ref = useRef(null);
  useStoneStack(ref, { placed, onPick, focus: active });

  return (
    <div ref={ref} className={`cairn${labelled ? ' cairn--labelled' : ''}${active ? ' cairn--focus' : ''}${placed === undefined ? '' : ' cairn--built'}`}>
      <div className="cairn-art" aria-hidden="true">
        <img className="cairn-shadow" src={shadow} alt="" width="1120" height="1280" />
        {[...STONES].reverse().map((s) => (
          <span
            key={s.id}
            className={`cairn-stone cairn-stone--${s.id}${active === s.id ? ' is-active' : ''}`}
            data-stone={s.id}
          >
            <img src={s.bare} alt="" width="1120" height="960" />
            {s.src && <img src={s.src} alt="" width="1120" height="960" data-contact="" />}
          </span>
        ))}
        {[...STONES].reverse().map((s) => (
          <span key={s.id} className={`cairn-grab cairn-grab--${s.id}`} data-grab={s.id} />
        ))}
        {labelled && <p className="cairn-hint">Pick up a stone, or click one to explore</p>}
      </div>

      {labelled && (
        <ul className="cairn-labels" aria-label="Our products">
          {STONES.map((s) => <StoneLabel key={s.id} id={s.id} name={s.name} desc={s.desc} />)}
        </ul>
      )}
    </div>
  );
};

export default Cairn;
