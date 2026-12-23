import skylnk from '../assets/stone-skylnk.webp';
import roadlnk from '../assets/stone-roadlnk.webp';
import roadlnkBare from '../assets/stone-roadlnk-bare.webp';
import controlTower from '../assets/stone-control-tower.webp';
import controlTowerBare from '../assets/stone-control-tower-bare.webp';

/* One stone per product, listed top to bottom. `src` has the shadow of the stone
   above baked in; `bare` is the same stone with nothing resting on it. */
export const STONES = [
  {
    id: 'skylnk',
    bare: skylnk,
    name: 'Skylnk',
    desc: 'Cargo Intelligence Platform',
    tagline: 'Operational & Financial Intelligence for Air Cargo',
  },
  {
    id: 'roadlnk',
    src: roadlnk,
    bare: roadlnkBare,
    name: 'RoadLnk',
    desc: 'Cargo Operations Platform',
    tagline: 'A cargo operations platform that streamlines shipments through the warehouse lifecycle.',
  },
  {
    id: 'control-tower',
    src: controlTower,
    bare: controlTowerBare,
    name: 'Control Tower',
    desc: 'Agentic Control Center',
    tagline: 'An agentic cargo control center that gives stakeholders a live, shared view of operations.',
  },
];
