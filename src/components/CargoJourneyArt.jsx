import React from 'react';
import logo from '../assets/roadlnk-logo.webp';

/* Everything here is drawn at 10 units to 1em of the journey's world. */

const Wheel = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 24})`}>
    <g className="wheel">
      <circle r="24" className="tyre" />
      <circle r="20.5" className="tyre-line" />
      <circle r="15" fill="url(#journey-rim)" />
      <circle r="12" className="rim-dish" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle key={a} cy="-8.4" r="2.3" className="rim-hole" transform={`rotate(${a})`} />
      ))}
      <circle r="4.6" className="hub" />
    </g>
  </g>
);

const Carton = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width="30" height="23" rx="2.5" className="carton" />
    <rect x="12.5" width="5" height="23" className="carton-tape" />
    <rect width="30" height="23" rx="2.5" fill="url(#journey-shade)" />
    <rect x="20.5" y="13.5" width="7" height="6" rx="1" className="carton-label" />
  </g>
);

/* Cartons on a pallet, from the bottom row up. The bottom middle of the pallet is 0, 0. */
const Load = ({ rows, awb, className = '', ...props }) => (
  <g className={`load ${awb ? 'load--target' : ''} ${className}`.trim()} {...props}>
    {rows.flatMap((count, row) => Array.from({ length: count }, (_, i) => (
      <Carton key={`${row}-${i}`} x={(i - count / 2) * 31 + 0.5} y={-37 - row * 24} />
    )))}
    <path className="pallet" d="M-48-13h96v4h-96zM-48-9h13v6h-13zM-6.5-9h13v6h-13zM35-9h13v6h-13zM-48-3h96v3h-96z" />
    {awb && (
      <g transform="translate(-23 -57)">
        <rect width="46" height="32" rx="3" className="awb-label" />
        <text x="23" y="13.5" textAnchor="middle">AWB</text>
        <path className="awb-bars" d="M7 18v9M10 18v9M12 18v9M16 18v9M18.5 18v9M22 18v9M24 18v9M28 18v9M31 18v9M33 18v9M37 18v9M39 18v9" />
      </g>
    )}
  </g>
);

export const Shipment = ({ rows, awb }) => (
  <svg className="shipment" viewBox="-48 -86 96 86" aria-hidden="true"><Load rows={rows} awb={awb} /></svg>
);

/* Facing left, with its doors to the right. The ground is at 200. */
export const TruckArt = () => (
  <svg viewBox="0 0 540 200" aria-hidden="true">
    <defs>
      <linearGradient id="journey-shade" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
        <stop offset="0.3" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.65" stopColor="#3a2400" stopOpacity="0" />
        <stop offset="1" stopColor="#3a2400" stopOpacity="0.28" />
      </linearGradient>
      <linearGradient id="journey-rim" x2="0" y2="1"><stop stopColor="#f4f2ec" /><stop offset="1" stopColor="#a9a89f" /></linearGradient>
      <linearGradient id="journey-glass" x2="1" y2="1"><stop stopColor="#eef8f8" /><stop offset="1" stopColor="#8fb0b5" /></linearGradient>
      <linearGradient id="journey-inside" x2="0" y2="1"><stop stopColor="#a89c84" /><stop offset="0.35" stopColor="#cabea6" /><stop offset="1" stopColor="#d8cdb7" /></linearGradient>
      <clipPath id="journey-side"><rect x="142" y="24" width="384" height="126" rx="4" /></clipPath>
    </defs>

    <ellipse cx="272" cy="199" rx="268" ry="5" className="ground-shadow" />

    {/* Under the trailer: chassis, landing leg, side guard, axles */}
    <path className="frame" d="M30 154h170v10h-170zM150 150h374v11h-374z" />
    <path className="frame" d="M212 158h8v27h-8zM206 184h20v5h-20zM252 158h5v24h-5zM364 158h5v24h-5zM506 158h4v27h-4z" />
    <path className="guard" d="M240 166h142v5h-142zM240 176h142v5h-142z" />
    <rect x="82" y="162" width="42" height="20" rx="7" className="tank" />
    <path className="tank-strap" d="M93 162v20M113 162v20" />
    <Wheel x={158} y={176} r={24} />
    <Wheel x={424} y={176} r={24} />
    <Wheel x={479} y={176} r={24} />

    {/* Trailer: box, cargo, then the side that slides open over it */}
    <rect x="132" y="14" width="398" height="142" rx="9" className="panel" />
    <rect x="142" y="24" width="388" height="126" fill="url(#journey-inside)" />
    <Load rows={[3, 3]} transform="translate(230 150)" />
    <Load rows={[3, 2]} transform="translate(345 150)" />
    <Load rows={[3, 3, 2]} awb className="truck-load" transform="translate(470 150)" />
    <g clipPath="url(#journey-side)">
      <g className="truck-side">
        <rect x="142" y="24" width="384" height="126" className="panel" />
        <path className="panel-lines" d="M174 24v126M206 24v126M238 24v126M270 24v126M398 24v126M430 24v126M462 24v126M494 24v126" />
        <rect x="142" y="24" width="384" height="126" fill="url(#journey-shade)" opacity="0.45" />
        <image href={logo} x="294" y="45" width="76" height="83.6" />
      </g>
    </g>
    <rect x="522" y="14" width="9" height="142" rx="3" className="panel truck-door" />
    <path className="panel-edge" d="M136 18.5h388" />
    <rect x="132" y="150" width="398" height="6" rx="3" className="guard" />
    <rect x="523" y="150" width="8" height="6" rx="2" fill="#d2382c" />
    <path fill="#e8902a" d="M240 151.5h10v3h-10zM330 151.5h10v3h-10z" />

    {/* Tractor */}
    <path className="body" d="M50 46C66 40 78 16 104 15h9q5 0 5 5v28z" />
    <path className="seam" d="M56 46h61" />
    <path className="body" d="M12 150V122q0-6 1.5-12L24 62q4-17 20-17h66q9 0 9 9v98q0 8-8 8H22q-10 0-10-10z" />
    <path fill="url(#journey-shade)" d="M12 150V122q0-6 1.5-12L24 62q4-17 20-17h66q9 0 9 9v98q0 8-8 8H22q-10 0-10-10z" />
    <path className="seam" d="M31 104v34M93 58v82M31 140h2" />
    <path fill="url(#journey-glass)" d="M41 62h41q4 0 4 4v32q0 4-4 4H35q-4 0-3-4l6-32q.7-4 3-4z" />
    <path className="glint" d="M47 98l14-32M55 98l14-32" />
    <path fill="url(#journey-glass)" d="M25.5 66l3 1-7.5 36-4.5-1z" />
    <rect x="70" y="110" width="15" height="4.5" rx="2.2" className="frame" />
    <path className="frame" d="M24 60h9v4h-9zM19 64q0-3 3-3h3q3 0 3 3v24q0 3-3 3h-3q-3 0-3-3z" />
    <path className="wheel-arch" d="M22 162a30 30 0 0 1 60 0z" />
    <path className="guard" d="M9 146q0-4 4-4h13v24H15q-6 0-6-6z" />
    <rect x="10" y="126" width="9" height="13" rx="4" fill="#fff6d6" stroke="#b98a1c" />
    <Wheel x={52} y={176} r={24} />
  </svg>
);

/* Facing right. The front of the mast stands at 0, 0, on the ground. */
export const ForkliftArt = () => (
  <svg viewBox="0 0 10 10" aria-hidden="true">
    <ellipse cx="-70" cy="-1" rx="84" ry="4" className="ground-shadow" />
    <g className="forklift-mast">
      <path className="mast-rail" d="M-10-150h5v144h-5z" />
    </g>
    <path className="frame" d="M-15-148h5v144h-5zM-5-148h5v144h-5zM-15-20h15v5h-15zM-15-150h15v5h-15z" />
    <g className="forklift-forks">
      <path className="frame" d="M0-46h4.5v44h-4.5zM0-46h8v4h-8zM0-26h8v4h-8zM2-7.5h58l46 4.5v2h-104z" />
    </g>

    <path className="forklift-guard" d="M-42-62l-9-74M-128-58l7-78M-46-139h-80" />
    <path className="forklift-guard forklift-guard--thin" d="M-45-66l-14-14M-66-75l13-10" />
    <path className="frame" d="M-116-70q0-4 4-4h28q6 0 6 5v11h-38zM-124-102q1-4 5-4 5 0 5 5l3 34h-10z" />
    <path className="body" d="M-26-22l-6-42q-.6-4-5-4h-6q-4 0-4.5 4l-4 26h-20l-6-18q-1.5-4-6-4h-44q-14 0-16 13l-3 21q-1 12 10 12h106q5.5 0 4.5-6z" />
    <path fill="url(#journey-shade)" d="M-26-22l-6-42q-.6-4-5-4h-6q-4 0-4.5 4l-4 26h-20l-6-18q-1.5-4-6-4h-44q-14 0-16 13l-3 21q-1 12 10 12h106q5.5 0 4.5-6z" />
    <path className="seam" d="M-112-48v24M-106-48v24M-100-48v24" />
    <rect x="-94" y="-150" width="12" height="9" rx="4" fill="#ee8a1d" />
    <Wheel x={-28} y={-18} r={18} />
    <Wheel x={-120} y={-15} r={15} />
  </svg>
);
