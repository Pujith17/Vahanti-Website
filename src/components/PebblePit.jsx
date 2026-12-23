import React, { useRef } from 'react';
import usePebbles from '../hooks/usePebbles';

/* A playful ending: loose pebbles that people can push, pick up and throw. */
const PebblePit = () => {
  const ref = useRef(null);
  usePebbles(ref);

  return (
    <div className="pit" ref={ref} aria-hidden="true">
      <p>Go on, push them around</p>
      <canvas />
    </div>
  );
};

export default PebblePit;
