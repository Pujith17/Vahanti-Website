import React, { useRef } from 'react';

/* Segmented control with tab semantics: one tab stop, arrow keys to move. */
const Segmented = ({ label, items, value, onChange, idBase, className = '' }) => {
  const refs = useRef([]);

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
    <div className={`segmented ${className}`.trim()} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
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
    </div>
  );
};

export default Segmented;
