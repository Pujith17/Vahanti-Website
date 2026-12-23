import React, { useRef, useState } from 'react';
import Segmented from './Segmented';
import useCargoFlow from '../hooks/useCargoFlow';
import './ServicesSection.css';

const SERVICES = [
  {
    id: 'analytics',
    tab: 'Analytics',
    title: 'Data Science & Cargo Analytics',
    subtitle: 'Visibility, analysis, and decision support built around live cargo operations.',
    features: [
      'Real-time control tower dashboards: throughput, bottlenecks, dwell time',
      'Payload allocation analysis and capacity utilisation tracking by route',
      'Route yield reporting and revenue-per-kilo trend visualisation',
      'Freight manifest anomaly detection and exception flagging',
      'Custom KPI frameworks built around your cargo operation metrics',
    ],
    impact: 'Airlines using our analytics layer reduce ground dwell time by up to 18% and surface revenue leakage within 48 hours of deployment.',
  },
  {
    id: 'ai',
    tab: 'Automation',
    title: 'AI/ML Automations',
    subtitle: 'Automation systems that reduce manual effort, improve coordination, and support faster operational decisions.',
    features: [
      'Demand forecasting for freight capacity planning',
      'NLP-powered freight manifest processing and automated AWB classification',
      'Delay risk scoring: ground handling, slot constraints, and connection chain analysis',
      'Reinforcement learning for ramp resource scheduling optimisation',
    ],
    impact: 'Cargo operators using our AI scheduling models recover 3–5% of previously idle ground equipment capacity without adding headcount.',
    flow: {
      from: ['Manifests', 'Flight schedules', 'Ramp resources'],
      via: 'Pebbl models',
      to: ['Demand forecast', 'Delay risk score', 'Ramp schedule'],
    },
  },
  {
    id: 'software',
    tab: 'Software',
    title: 'Enterprise Aviation Software',
    subtitle: 'Bespoke software built around your operational reality, not generic SaaS.',
    features: [
      'End-to-end cargo management system modules and third-party integrations',
      'API layers connecting legacy DCS, CMS, and ERP systems',
      'Ground handling coordination platforms with live ramp visibility',
      'Mobile-first interfaces for ramp supervisors and terminal operators',
    ],
    impact: 'Custom software eliminates the integration tax cargo teams pay daily, reducing manual data entry effort by 60–80%.',
    flow: {
      from: ['DCS', 'CMS', 'ERP'],
      via: 'API layer',
      to: ['Ramp view', 'Terminal view', 'Mobile'],
    },
  },
];

const BARS = [
  { label: 'Dwell time', pct: 82, delta: '−18%' },
  { label: 'Throughput', pct: 94, delta: '+12%' },
  { label: 'Yield per kg', pct: 71, delta: '+8%' },
  { label: 'Utilisation', pct: 88, delta: '+5%' },
];

const Bars = () => (
  <dl className="bars">
    {BARS.map((b) => (
      <div key={b.label}>
        <dt>{b.label}</dt>
        <dd>{b.delta}</dd>
        <span className="bar" aria-hidden="true"><span style={{ width: `${b.pct}%` }} /></span>
      </div>
    ))}
  </dl>
);

/* Three columns drop into the middle node, and three drop out of it. */
const Wires = ({ flip }) => (
  <svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true" className={flip ? 'is-flipped' : undefined}>
    {[50, 150, 250].map((x) => (
      <path key={x} d={`M${x} 0 C ${x} 60, 150 40, 150 100`} vectorEffect="non-scaling-stroke" />
    ))}
  </svg>
);

/* Rough stones fall in, sorted ones come out. Pointing at an input sends another. */
const Flow = ({ from, via, to }) => {
  const ref = useRef(null);
  const send = useCargoFlow(ref);

  return (
    <div className="flow" ref={ref}>
      <ul className="flow-in">
        {from.map((x, i) => (
          <li key={x} onPointerEnter={() => send(i)}>{x}</li>
        ))}
      </ul>
      <Wires />
      <strong>{via}</strong>
      <Wires flip />
      <ul className="flow-out">{to.map((x) => <li key={x}>{x}</li>)}</ul>
      <div className="flow-cargo" aria-hidden="true" />
    </div>
  );
};

const ServicesSection = () => {
  const [active, setActive] = useState(SERVICES[0].id);
  const s = SERVICES.find((x) => x.id === active);

  return (
    <section className="section section--grouped" id="services">
      <div className="container">
        <div className="services-head">
          <div>
            <h2 className="title-1">Three pillars.<br />One aviation focus.</h2>
            <p className="lead">
              Every engagement maps to one of three core capabilities, all grounded in deep air
              freight domain knowledge fused with AI/ML engineering.
            </p>
          </div>
          <Segmented
            label="Capabilities"
            idBase="services"
            items={SERVICES.map((x) => ({ id: x.id, label: x.tab }))}
            value={active}
            onChange={setActive}
          />
        </div>

        <div className="services-panel" role="tabpanel" id="services-panel" aria-labelledby={`services-tab-${active}`}>
          <div className="services-copy">
            <h3 className="title-2">{s.title}</h3>
            <p className="secondary">{s.subtitle}</p>
            <ul>
              {s.features.map((f) => <li key={f}>{f}</li>)}
            </ul>
          </div>
          <div className="services-side">
            <figure>
              {s.flow ? <Flow key={s.id} {...s.flow} /> : <Bars />}
              <figcaption>{s.flow ? 'How it fits together' : 'Illustrative data'}</figcaption>
            </figure>
            <p className="services-impact">{s.impact}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
