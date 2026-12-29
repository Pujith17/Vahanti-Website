import React, { useRef, useState } from 'react';
import { Check, CircleCheck, FileText, Layers, Receipt, Truck } from 'lucide-react';
import useCargoJourney from '../hooks/useCargoJourney';
import { ForkliftArt, Shipment, TruckArt } from './CargoJourneyArt';
import './CargoJourney.css';

const STAGES = [
  {
    title: 'Truck Registration',
    module: 'Inbound Operations',
    task: 'Register carrier and schedule intake dock',
    operator: 'Gate Control Room',
    status: 'Truck arrived',
    next: 'Manifest Processing',
  },
  {
    title: 'Intelligent Manifest Processing',
    module: 'Document Processing',
    task: 'Scan the manifest and read the AWB',
    operator: 'OCR Auto-Processor',
    status: 'Extracting data',
    next: 'Shipment Registration',
  },
  {
    title: 'Shipment Registration',
    module: 'Cargo Operations',
    task: 'Generate shipment records and assign tags',
    operator: 'Logistics Desk',
    status: 'Records created',
    next: 'Truck Charges & Departure',
  },
  {
    title: 'Truck Charges & Departure',
    module: 'Gate Billing',
    task: 'Settle inbound handling charges and clear truck for exit',
    operator: 'Gate Billing Desk',
    status: 'Charges settled',
    next: 'Warehouse Breakdown',
  },
  {
    title: 'Warehouse Breakdown',
    module: 'Warehouse Execution',
    task: 'Forklift places shipment into Bay B - Row 01',
    operator: 'Warehouse Floor Team',
    status: 'Moving into storage',
    next: 'Mobile Scanning',
  },
  {
    title: 'Mobile Warehouse Scanning',
    module: 'Mobile Operations',
    task: 'Scan barcode and confirm Bay B - Row 01',
    operator: 'Floor Operator (Handheld)',
    status: 'Barcode linked',
    next: 'Billing & Commercials',
  },
  {
    title: 'Billing & Commercial Operations',
    module: 'Finance & Invoicing',
    task: 'Verify handling and dwell storage charges',
    operator: 'Billing System Engine',
    status: 'Invoice paid',
    next: 'Issue Delivery Order',
  },
  {
    title: 'Warehouse Delivery Order',
    module: 'Release Authorization',
    task: 'Generate WDO checklist and release pass',
    operator: 'Operations Supervisor',
    status: 'Ready for release',
    next: 'Final Cargo Release',
  },
  {
    title: 'Cargo Release',
    module: 'Outbound Operations',
    task: 'Cargo cleared and released from warehouse custody',
    operator: 'Exit Gate Guard',
    status: 'Released',
    next: 'Workflow complete',
  },
];

/* The tracker groups the stages; `at` is the first stage of each step. */
const STEPS = [
  { label: 'Truck', at: 0 },
  { label: 'Manifest', at: 1 },
  { label: 'Charges', at: 3 },
  { label: 'Warehouse', at: 4 },
  { label: 'Scan', at: 5 },
  { label: 'Billing', at: 6 },
  { label: 'WDO', at: 7 },
  { label: 'Release', at: 8 },
];

/* The workspace list: a task is active from its first stage until `done`. */
const TASKS = [
  { label: 'Truck Intake', from: 0, done: 1 },
  { label: 'Manifest OCR', from: 1, done: 3 },
  { label: 'Gate Charges', from: 3, done: 4 },
  { label: 'Warehouse Breakdown', from: 4, done: 6 },
  { label: 'Billing & WDO', from: 6, done: 8 },
];

const AWB = '176-84291375';

/* A pane of glass over the scene. `from` and `to` are times in stages; the hook shows
   and hides anything that carries them. */
const Plate = ({ from, to, className = '', icon: Icon, title, children }) => (
  <div className={`journey-plate glass ${className}`.trim()} data-from={from} data-to={to}>
    {title && <p className="plate-title">{Icon && <Icon size={18} strokeWidth={1.75} />}{title}</p>}
    {children}
  </div>
);

const Rows = ({ rows }) => (
  <dl className="plate-rows">
    {rows.map(([name, value, props]) => (
      <div key={name} {...props}>
        <dt>{name}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);

/* An amount that counts up between two times. */
const Amount = ({ to, from, until }) => (
  <span data-amount={to} data-count-from={from} data-count-until={until}>$0.00</span>
);

const Plates = () => (
  <>
    <Plate from={0.6} to={0.98} title="Truck Registered">
      <Rows rows={[['Carrier', 'Terminal Transport'], ['ID', 'RFS-102'], ['AWB linked', AWB]]} />
    </Plate>

    <Plate from={1.02} to={1.98} className="plate-scan" icon={FileText} title="RFS Manifest Entry">
      <Rows
        rows={[
          ['Carrier', 'Terminal Transport', { 'data-from': 1.3 }],
          ['AWB', AWB, { 'data-from': 1.42 }],
          ['Destination', 'KWI', { 'data-from': 1.54 }],
          ['Weight', '152 kg', { 'data-from': 1.66 }],
          ['Pieces', '8 pcs', { 'data-from': 1.78 }],
        ]}
      />
      <span className="plate-beam" />
    </Plate>

    <div className="journey-fan" data-from={2.02} data-to={2.98}>
      {[
        ['452-9018', '12 pcs, 240 kg'],
        [AWB, '8 pcs, 152 kg'],
        ['810-7351', '4 pcs, 98 kg'],
      ].map(([awb, load]) => (
        <div key={awb} className="journey-card">
          {awb === AWB && <span className="journey-chip">Target shipment</span>}
          <strong>AWB {awb}</strong>
          <span>{load}</span>
          <span>To KWI</span>
        </div>
      ))}
    </div>

    <Plate from={3.02} to={3.98} icon={Receipt} title="Gate Exit Billing">
      <Rows rows={[['Inbound handling and dock charges', <Amount key="a" to={85} from={3.1} until={3.36} />]]} />
      <p className="plate-note" data-from={3.44}><Truck size={16} strokeWidth={1.75} />Truck cleared for exit</p>
      <span className="plate-stamp" data-from={3.4}>Paid</span>
    </Plate>

    <Plate from={4.78} to={4.98} className="plate-low" icon={CircleCheck} title="Breakdown Complete">
      <Rows rows={[['AWB', AWB], ['Located', 'Bay B - Row 01']]} />
    </Plate>

    <Plate from={5.02} to={5.98} className="plate-low journey-phone">
      <div className="phone-view">
        <span className="phone-barcode" />
        <span className="phone-laser" />
      </div>
      <p className="plate-title">RoadLnk Scanner</p>
      <p>AWB {AWB}</p>
      <p className="phone-linked" data-from={5.5}><Check size={16} />Linked to Bay B - Row 01</p>
    </Plate>

    <Plate from={6.02} to={6.98} className="plate-low" icon={Receipt} title="Commercial Accounting">
      <Rows
        rows={[
          ['Handling fees (RFS cargo)', <Amount key="a" to={240} from={6.1} until={6.3} />],
          ['Warehouse storage (1 day dwell)', <Amount key="b" to={120} from={6.25} until={6.45} />],
          ['Accessorial terminal charges', <Amount key="c" to={45} from={6.4} until={6.55} />],
          ['Total invoice charges', <Amount key="d" to={405} from={6.1} until={6.6} />, { className: 'plate-total' }],
        ]}
      />
      <span className="plate-stamp" data-from={6.65}>Paid</span>
    </Plate>

    <Plate from={7.02} to={7.98} className="plate-low" icon={Layers} title="Warehouse Delivery Order (WDO)">
      <ul className="plate-list">
        {['Charges paid ($405.00 invoice)', 'Shipment located (Bay B - Row 01)', 'Warehouse processing complete', 'Delivery order generated'].map((x, i) => (
          <li key={x} data-from={7.15 + i * 0.13}><span><Check size={14} strokeWidth={3} /></span>{x}</li>
        ))}
      </ul>
      <span className="journey-chip" data-from={7.68}>Ready for release</span>
    </Plate>

    <Plate from={8.5} className="plate-low" icon={CircleCheck} title="Cargo Released">
      <Rows rows={[['AWB', AWB], ['Status', 'Released'], ['Time', '10:42 AM'], ['Location', 'Bay B - Row 01']]} />
    </Plate>
  </>
);

const BINS = [
  { bay: 'Bay B - Row 01', target: true },
  { bay: 'Bay B - Row 02' },
  { bay: 'Bay A - Row 01', rows: [3, 2] },
  { bay: 'Bay A - Row 02', rows: [2] },
];

/* The dock on the left, the warehouse on the right. Measured in em, so that the hook
   can scale all of it with one font size. */
const World = () => (
  <div className="journey-world">
    <div className="rack">
      {BINS.map(({ bay, target, rows }) => (
        <div key={bay} className="rack-bin" data-from={target && 4.76} data-to={target && 8.3}>
          <span>{bay}</span>
          {rows && <Shipment rows={rows} />}
        </div>
      ))}
    </div>
    <div className="truck"><TruckArt /></div>
    <div className="forklift"><ForkliftArt /></div>
    <div className="parcel"><Shipment rows={[3, 3, 2]} awb /></div>
  </div>
);

const Intro = () => (
  <div className="container journey-intro">
    <p className="product-kind">Cargo journey</p>
    <h2 className="title-1" id="journey-title">Follow a shipment through every stage of the Road Feeder workflow.</h2>
    <p className="lead">
      Watch how RoadLnk manages every operational step, from truck arrival and manifest processing
      to warehouse handling, billing and final cargo release.
    </p>
  </div>
);

/* For screen readers, and for everyone when the scene is not shown. */
const StageList = ({ className }) => (
  <ol className={className}>
    {STAGES.map((s) => (
      <li key={s.title}>
        <h3 className="title-3">{s.title}</h3>
        <p className="secondary">{s.module}</p>
        <p>{s.task}</p>
        <p className="secondary">{s.operator}: {s.status}</p>
      </li>
    ))}
  </ol>
);

/* One shipment, from the truck to its release, told by scrolling. With reduced motion the stages are a plain list instead. */
const CargoJourney = () => {
  const ref = useRef(null);
  const [stage, setStage] = useState(0);
  const goTo = useCargoJourney(ref, setStage);
  const step = STEPS.findLastIndex((s) => s.at <= stage);

  return (
    <section className="journey" aria-labelledby="journey-title">
      <Intro />
      <StageList className="container journey-list" />

      <div className="journey-track" ref={ref} style={{ '--stages': STAGES.length }}>
        <div className="journey-stage">
          <nav className="journey-steps" aria-label="Cargo journey" style={{ '--step': step }}>
            {STEPS.map((s, i) => (
              <button
                key={s.label}
                type="button"
                className={i < step ? 'is-done' : undefined}
                aria-current={i === step ? 'step' : undefined}
                onClick={() => goTo(s.at)}
              >
                <i />
                <span>{s.label}</span>
              </button>
            ))}
          </nav>

          <div className="journey-view" aria-hidden="true">
            <World />
            <Plates />
            <div className="journey-tasks glass glass--still">
              <p className="plate-title">RoadLnk Workspace</p>
              <ul>
                {TASKS.map((t) => {
                  const state = stage >= t.done ? 'Done' : stage >= t.from ? 'Active' : 'Pending';
                  return <li key={t.label} className={`is-${state.toLowerCase()}`}><span>{t.label}</span><span>{state}</span></li>;
                })}
              </ul>
            </div>
          </div>

          <div className="journey-caption glass glass--still" aria-hidden="true">
            {/* All of them, in one place: the tallest sets the height, so the scene keeps its size */}
            {STAGES.map((s, i) => (
              <div key={s.title} className={i === stage ? 'is-on' : undefined}>
                <div>
                  <h3 className="title-3">{s.title}</h3>
                  <p className="secondary">{s.module}</p>
                </div>
                <dl>
                  <div><dt>Current task</dt><dd>{s.task}</dd></div>
                  <div><dt>Operator</dt><dd>{s.operator}</dd></div>
                  <div><dt>Status</dt><dd>{s.status}</dd></div>
                  <div><dt>Next</dt><dd>{s.next}</dd></div>
                </dl>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CargoJourney;
