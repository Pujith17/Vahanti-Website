import React, { useEffect, useRef, useState } from 'react';
import { Users, BrainCircuit, ShieldCheck } from 'lucide-react';
import Cairn from './Cairn';
import './AboutSection.css';

const TEAM = [
  {
    name: 'Industry Experts',
    title: 'Industry experts who provide the blueprint for modern solutions.',
    body: 'Senior professionals with decades of experience across all major aspects of aviation cargo and the broader supply chain. We bring deep knowledge of the aviation industry, developing and delivering large cargo and supply chain solutions.',
    points: [
      'Define the real problem space.',
      'Validate solutions against operational reality.',
      'Ensure reliability and compliance expectations are met.',
    ],
  },
  {
    name: 'The Builders',
    title: 'Modern engineers who ship faster than businesses can roadmap.',
    body: 'A multidisciplinary team of aviation professionals, data scientists, software engineers, and researchers delivering quality solutions shaped by real operational context.',
    points: [
      'Use ML, analytics, and software tooling.',
      'Prototype and iterate rapidly.',
      'Build around measurable business outcomes.',
    ],
  },
];

const PRINCIPLES = [
  {
    icon: Users,
    title: 'Operational grounding',
    desc: 'We build for live airline and cargo workflows, not abstract transformation decks.',
  },
  {
    icon: BrainCircuit,
    title: 'Practical intelligence',
    desc: 'We apply AI/ML, analytics, and software engineering only where they create measurable operational leverage.',
  },
  {
    icon: ShieldCheck,
    title: 'Aviation-grade reliability',
    desc: 'Every solution is shaped around reliability, edge cases, compliance expectations, and real operational pressure.',
  },
];

const AboutSection = () => (
  <>
    <section className="section section--grouped" id="about">
      <div className="container">
        <h2 className="title-1 about-title">
          Built for the operators who need systems that don’t fail under pressure.
        </h2>
        <p className="lead about-lead">
          Air cargo terminals, airline teams, and logistics operators need systems that move
          physical freight and digital paperwork in lockstep. Pebbl was founded to bridge the gap
          between technology and real-world operations, delivering the intelligence, execution
          software, and automation that air cargo teams need to make decisions and move shipments
          to meet stringent deadlines.
        </p>

        <div className="about-why">
          <div>
            <h3 className="title-3">Why we exist</h3>
            <p>
              The air cargo industry operates under immense pressure, yet cargo teams are often left
              fighting legacy systems, fragmented spreadsheets, and manual coordination gaps. We
              exist to build modern software that handles the actual friction of terminal and
              warehouse operations. Whether it is tracking a shipment breakdown on the warehouse
              floor, automating complex billing, or auditing SLA bottlenecks in real time, we create
              the software backbone that keeps cargo moving.
            </p>
          </div>
          <div>
            <h3 className="title-3">Why we are different</h3>
            <p>
              We combine deep aviation industry expertise with modern software engineering, data
              science, and artificial intelligence to build technology that solves real operational
              challenges. By bringing together industry experts and experienced technologists, we
              create practical and scalable solutions designed around how aviation businesses
              actually operate.
            </p>
          </div>
        </div>
      </div>
    </section>

    <section className="section" id="team">
      <div className="container">
        <h2 className="title-1">Two forces. One outcome.</h2>
        <div className="team">
          {TEAM.map((t) => (
            <article key={t.name} className="team-card">
              <p className="team-name">{t.name}</p>
              <h3 className="title-2">{t.title}</h3>
              <p className="secondary">{t.body}</p>
              <ul>
                {t.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  </>
);

/* How many principles have been read, so that each one can set a stone. On narrow
   screens the cairn comes after the list, so it builds itself when it is reached. */
const usePlaced = (ref) => {
  const [placed, setPlaced] = useState(0);

  useEffect(() => {
    const items = [...ref.current.querySelectorAll('li')];
    const cairn = ref.current.querySelector('.cairn');
    const wide = window.matchMedia('(min-width: 761px)');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let observer;
    let timers = [];

    const watch = () => {
      observer?.disconnect();
      timers.forEach(clearTimeout);
      timers = [];
      if (calm.matches) {
        observer = new IntersectionObserver(() => setPlaced(items.length));
        observer.observe(cairn);
      } else if (wide.matches) {
        observer = new IntersectionObserver((entries) => {
          entries.forEach((e) => {
            const i = items.indexOf(e.target);
            // Below the line: this stone lifts off again. On or above it: it is down.
            const below = !e.isIntersecting && e.boundingClientRect.top > 0;
            setPlaced((n) => (below ? Math.min(n, i) : Math.max(n, i + 1)));
          });
        }, { rootMargin: '0px 0px -45% 0px' });
        items.forEach((item) => observer.observe(item));
      } else {
        observer = new IntersectionObserver(([e]) => {
          if (!e.isIntersecting) return;
          observer.disconnect();
          timers = items.map((_, i) => setTimeout(() => setPlaced(i + 1), i * 420));
        }, { threshold: 0.5 });
        observer.observe(cairn);
      }
    };

    watch();
    wide.addEventListener('change', watch);
    calm.addEventListener('change', watch);
    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
      wide.removeEventListener('change', watch);
      calm.removeEventListener('change', watch);
    };
  }, [ref]);

  return placed;
};

export const PrinciplesSection = () => {
  const ref = useRef(null);
  const placed = usePlaced(ref);

  return (
    <section className="section" id="principles">
      <div className="container principles" ref={ref}>
        <div className="principles-stage">
          <h2 className="title-1">What defines our work.</h2>
          <Cairn placed={placed} />
        </div>
        <ul>
          {PRINCIPLES.map(({ icon: Icon, title, desc }, i) => (
            <li key={title} className={i < placed ? 'is-set' : undefined}>
              <Icon size={28} strokeWidth={1.75} aria-hidden="true" />
              <div>
                <h3 className="title-3">{title}</h3>
                <p className="secondary">{desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default AboutSection;
