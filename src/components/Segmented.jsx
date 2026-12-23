import React, { useLayoutEffect, useRef } from 'react';
import useLiquidGlass from '../hooks/useLiquidGlass';

/* Segmented control with tab semantics: one tab stop, arrow keys to move.
   A glass bead slides over the selected label. */
const Segmented = ({ label, items, value, onChange, idBase, className = '' }) => {
  const refs = useRef([]);
  const trayRef = useRef(null);
  const beadRef = useRef(null);
  const selected = items.findIndex((it) => it.id === value);
  useLiquidGlass(beadRef, { rim: 6, strength: 18 });

  useLayoutEffect(() => {
    const tab = refs.current[selected];
    const bead = beadRef.current;
    if (!tab || !bead) return undefined;
    const place = () => {
      bead.style.width = `${tab.offsetWidth}px`;
      bead.style.height = `${tab.offsetHeight}px`;
      bead.style.transform = `translate(${tab.offsetLeft}px, ${tab.offsetTop}px)`;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(trayRef.current);
    observer.observe(tab);
    return () => observer.disconnect();
  }, [selected]);

  const onKeyDown = (e) => {
    const i = items.findIndex((it) => it.id === value);
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: items.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const n = (next + items.length) % items.length;
    onChange(items[n].id);
    refs.current[n]?.focus();
  };

  return (
    <div ref={trayRef} className={`segmented ${className}`.trim()} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      {items.map((it, i) => (
        <button
          key={it.id}
          ref={(el) => { refs.current[i] = el; }}
          type="button"
          role="tab"
          id={`${idBase}-tab-${it.id}`}
          aria-controls={`${idBase}-panel`}
          aria-selected={value === it.id}
          tabIndex={value === it.id ? 0 : -1}
          onClick={() => onChange(it.id)}
        >
          {it.label}
        </button>
      ))}
      <span className="segmented-bead glass" ref={beadRef} aria-hidden="true" />
    </div>
  );
};

export default Segmented;
