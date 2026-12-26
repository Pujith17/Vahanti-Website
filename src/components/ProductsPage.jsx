import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  BarChart2,
  Gauge,
  Brain,
  Truck,
  Database,
  Boxes,
  Receipt,
  FileCheck,
  Layers,
  Radar,
  Eye,
  Sparkles,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Calendar,
  Plane,
  Check,
} from 'lucide-react';
import Cairn from './Cairn';
import CargoJourney from './CargoJourney';
import Segmented from './Segmented';
import useProductColour from '../hooks/useProductColour';
import './ProductsPage.css';
import skylinkLogo from '../assets/skylnk-logo.png';
import cargoPulseDashboard from '../assets/cargo-pulse-dashboard.jpeg';

/* 'HIGH CONFIDENCE' -> 'High confidence'; codes with digits stay as they are. */
const sentence = (s) => {
  const t = s.split(' ').map((w) => (/\d|^API$/.test(w) ? w : w.toLowerCase())).join(' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
};

const PREDICTION_SCENARIOS = [
  {
    title: 'Q4 Peak Holiday Season',
    dateRange: 'Nov 15 - Dec 31, 2026',
    weight: '85.4T',
    pieces: '1,280 pcs',
    confidence: '96.8% (High)',
    confidenceClass: 'confidence-high',
    yoy: '+18.4%',
    yoyClass: 'yoy-up',
    chartPoints: [35, 42, 38, 55, 62, 75, 85.4],
    chartLabels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7'],
    airlines: [
      { name: 'Apex Air Freighters', val: '29.9T', pct: 35 },
      { name: 'AeroLink Cargo', val: '25.6T', pct: 30 },
      { name: 'Nova Sky Freight', val: '17.1T', pct: 20 },
      { name: 'Summit Air Logistics', val: '12.8T', pct: 15 }
    ],
    commodities: [
      { name: 'Electronics', val: '38.4T', pct: 45 },
      { name: 'E-commerce', val: '29.9T', pct: 35 },
      { name: 'General Cargo', val: '17.1T', pct: 20 }
    ]
  },
  {
    title: 'Monsoon Season Disruption',
    dateRange: 'Jul 01 - Jul 31, 2026',
    weight: '38.2T',
    pieces: '540 pcs',
    confidence: '88.5% (Medium)',
    confidenceClass: 'confidence-medium',
    yoy: '-14.2%',
    yoyClass: 'yoy-down',
    chartPoints: [65, 58, 44, 49, 41, 35, 38.2],
    chartLabels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7'],
    airlines: [
      { name: 'Horizon Cargo Express', val: '15.3T', pct: 40 },
      { name: 'SwiftWing Freighters', val: '9.6T', pct: 25 },
      { name: 'Beacon Cargo Lines', val: '7.6T', pct: 20 },
      { name: 'Other Carriers', val: '5.7T', pct: 15 }
    ],
    commodities: [
      { name: 'General Cargo', val: '22.9T', pct: 60 },
      { name: 'Industrial Parts', val: '11.5T', pct: 30 },
      { name: 'Perishables', val: '3.8T', pct: 10 }
    ]
  },
  {
    title: 'Pharmaceutical Export Surge',
    dateRange: 'Sep 01 - Sep 30, 2026',
    weight: '64.8T',
    pieces: '920 pcs',
    confidence: '94.5% (High)',
    confidenceClass: 'confidence-high',
    yoy: '+22.1%',
    yoyClass: 'yoy-up',
    chartPoints: [42, 45, 48, 52, 58, 61, 64.8],
    chartLabels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7'],
    airlines: [
      { name: 'Summit Air Logistics', val: '29.2T', pct: 45 },
      { name: 'Nova Sky Freight', val: '16.2T', pct: 25 },
      { name: 'AeroLink Cargo', val: '13.0T', pct: 20 },
      { name: 'Other Carriers', val: '6.4T', pct: 10 }
    ],
    commodities: [
      { name: 'Pharmaceuticals', val: '45.4T', pct: 70 },
      { name: 'Temp-Controlled', val: '13.0T', pct: 20 },
      { name: 'Chemical Materials', val: '6.4T', pct: 10 }
    ]
  },
  {
    title: 'Air Cargo Capacity Expansion',
    dateRange: 'Oct 01 - Oct 31, 2026',
    weight: '112.5T',
    pieces: '1,650 pcs',
    confidence: '95.2% (High)',
    confidenceClass: 'confidence-high',
    yoy: '+14.8%',
    yoyClass: 'yoy-up',
    chartPoints: [88, 92, 95, 102, 108, 110, 112.5],
    chartLabels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7'],
    airlines: [
      { name: 'Nova Sky Freight', val: '39.4T', pct: 35 },
      { name: 'Vanguard Freighters', val: '33.8T', pct: 30 },
      { name: 'Pacific Cargo Lines', val: '22.5T', pct: 20 },
      { name: 'Global Freightways', val: '16.8T', pct: 15 }
    ],
    commodities: [
      { name: 'Textiles & Garments', val: '45.0T', pct: 40 },
      { name: 'General Cargo', val: '39.4T', pct: 35 },
      { name: 'E-commerce', val: '28.1T', pct: 25 }
    ]
  },
  {
    title: 'Post-Festival Slowdown',
    dateRange: 'Jan 15 - Feb 15, 2026',
    weight: '42.6T',
    pieces: '590 pcs',
    confidence: '91.0% (High)',
    confidenceClass: 'confidence-high',
    yoy: '-8.5%',
    yoyClass: 'yoy-down',
    chartPoints: [58, 52, 48, 45, 43, 40, 42.6],
    chartLabels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7'],
    airlines: [
      { name: 'AeroLink Cargo', val: '12.8T', pct: 30 },
      { name: 'Nova Sky Freight', val: '10.7T', pct: 25 },
      { name: 'Apex Air Freighters', val: '10.7T', pct: 25 },
      { name: 'Other Carriers', val: '8.4T', pct: 20 }
    ],
    commodities: [
      { name: 'General Cargo', val: '21.3T', pct: 50 },
      { name: 'Electronics', val: '12.8T', pct: 30 },
      { name: 'Retail Goods', val: '8.5T', pct: 20 }
    ]
  }
];

const RISE_DIP_SCENARIOS = [
  {
    title: 'Cargo Increase During Festival Season',
    status: 'Significant Rise',
    statusType: 'rise',
    confidence: 'HIGH CONFIDENCE',
    yoy: '+24.8%',
    yoyClass: 'yoy-up',
    selectedPeriod: 'Oct 15 - Nov 10, 2026',
    previousPeriod: 'Same period last year',
    absoluteChange: '+5,420 pieces',
    selectedMetricVal: '27,240',
    previousMetricVal: '21,820',
    contextName: 'WINTER SALE PROMOTIONS',
    aiSummary: 'Year-over-year cargo volume at BLR increased by 24.8%, driven by a significant 3,120-piece rise from SZX and a 1,850-piece rise from HKG, primarily due to peak seasonal e-commerce demand. Domestic inbound shipments from DEL also saw a substantial rise of 450 pieces. Managers should ensure adequate landside capacity to handle elevated inbound sorting volumes.',
    signals: [
      { type: 'route', text: 'SZX → BLR: +3,120pcs (+185.0% YoY)', impact: 'HIGH', impactType: 'high' },
      { type: 'route', text: 'HKG → BLR: +1,850pcs (+120.4% YoY)', impact: 'HIGH', impactType: 'high' },
      { type: 'event', text: 'E-Commerce Peak: Winter Sale logistics window', impact: 'HIGH', impactType: 'high' },
      { type: 'route', text: 'DEL → BLR: +450pcs (+32.1% YoY)', impact: 'MEDIUM', impactType: 'medium' }
    ],
    routes: [
      { route: 'SZX → BLR', val: '4,808 pcs', prev: '1,688 pcs', change: '+3,120 pcs', yoy: '+185.0%', contrib: '57.5%' },
      { route: 'HKG → BLR', val: '3,386 pcs', prev: '1,536 pcs', change: '+1,850 pcs', yoy: '+120.4%', contrib: '34.1%' },
      { route: 'DEL → BLR', val: '1,850 pcs', prev: '1,400 pcs', change: '+450 pcs', yoy: '+32.1%', contrib: '8.3%' }
    ],
    airports: [
      { airport: 'SZX (Shenzhen)', role: 'Origin', performance: '+185.0% YoY', status: 'High Growth' },
      { airport: 'HKG (Hong Kong)', role: 'Origin', performance: '+120.4% YoY', status: 'High Growth' },
      { airport: 'DEL (Delhi)', role: 'Origin', performance: '+32.1% YoY', status: 'Moderate Growth' },
      { airport: 'BLR (Bengaluru Terminal)', role: 'Destination / Hub', performance: '+24.8% YoY', status: 'Overall Destination Growth' }
    ]
  },
  {
    title: 'Cargo Decline Due to Weather Disruption',
    status: 'Significant Dip',
    statusType: 'dip',
    confidence: 'HIGH CONFIDENCE',
    yoy: '-18.5%',
    yoyClass: 'yoy-down',
    selectedPeriod: 'Jul 01 - Jul 15, 2026',
    previousPeriod: 'Same period last year',
    absoluteChange: '-3,240 pieces',
    selectedMetricVal: '14,270',
    previousMetricVal: '17,510',
    contextName: 'TYPHOON CORRIDOR CLOSED',
    aiSummary: 'Year-over-year cargo volume at BLR decreased by 18.5% due to severe weather conditions in East Asia disrupting inbound flights. Shipments from TPE and PVG dropped by a combined 2,800 pieces, offsetting a minor gain of 450 pieces from LHR. Flight delays at BLR landside have led to a temporary capacity deficit.',
    signals: [
      { type: 'route', text: 'TPE → BLR: -1,950pcs (-100% YoY)', impact: 'HIGH', impactType: 'high' },
      { type: 'route', text: 'PVG → BLR: -850pcs (-45.2% YoY)', impact: 'HIGH', impactType: 'high' },
      { type: 'event', text: 'Typhoon Gaemi air corridor closures in Taiwan Strait', impact: 'HIGH', impactType: 'high' },
      { type: 'route', text: 'LHR → BLR: +450pcs (+22.5% YoY)', impact: 'MEDIUM', impactType: 'medium' }
    ],
    routes: [
      { route: 'TPE → BLR', val: '0 pcs', prev: '1,950 pcs', change: '-1,950 pcs', yoy: '-100%', contrib: '60.1%' },
      { route: 'PVG → BLR', val: '1,030 pcs', prev: '1,880 pcs', change: '-850 pcs', yoy: '-45.2%', contrib: '26.2%' },
      { route: 'LHR → BLR', val: '2,450 pcs', prev: '2,000 pcs', change: '+450 pcs', yoy: '+22.5%', contrib: '-13.9%' }
    ],
    airports: [
      { airport: 'TPE (Taipei)', role: 'Origin', performance: '-100.0% YoY', status: 'Cessation of Shipments' },
      { airport: 'PVG (Shanghai)', role: 'Origin', performance: '-45.2% YoY', status: 'Significant Decline' },
      { airport: 'LHR (London)', role: 'Origin', performance: '+22.5% YoY', status: 'Moderate Growth' },
      { airport: 'BLR (Bengaluru Terminal)', role: 'Destination / Hub', performance: '-18.5% YoY', status: 'Overall Destination Decline' }
    ]
  },
  {
    title: 'Pharmaceutical Export Growth',
    status: 'Significant Rise',
    statusType: 'rise',
    confidence: 'HIGH CONFIDENCE',
    yoy: '+16.2%',
    yoyClass: 'yoy-up',
    selectedPeriod: 'May 01 - May 31, 2026',
    previousPeriod: 'Same period last year',
    absoluteChange: '+2,890 pieces',
    selectedMetricVal: '20,730',
    previousMetricVal: '17,840',
    contextName: 'GLOBAL API PEAK DEMAND',
    aiSummary: 'Year-over-year cargo volume at BLR increased by 16.2%, driven by a major spike in pharmaceutical exports to FRA and ORD. Temp-controlled shipments grew by 35% compared to the prior year. General cargo remained flat. Additional warehouse cold-chain capacity is recommended for these routes.',
    signals: [
      { type: 'route', text: 'BLR → FRA: +1,650pcs (+42.5% YoY)', impact: 'HIGH', impactType: 'high' },
      { type: 'route', text: 'BLR → ORD: +980pcs (+31.8% YoY)', impact: 'HIGH', impactType: 'high' },
      { type: 'event', text: 'Peak Demand: Temp-sensitive Pharma API cargo', impact: 'HIGH', impactType: 'high' },
      { type: 'route', text: 'BLR → SIN: +260pcs (+12.0% YoY)', impact: 'MEDIUM', impactType: 'medium' }
    ],
    routes: [
      { route: 'BLR → FRA', val: '5,530 pcs', prev: '3,880 pcs', change: '+1,650 pcs', yoy: '+42.5%', contrib: '57.1%' },
      { route: 'BLR → ORD', val: '4,060 pcs', prev: '3,080 pcs', change: '+980 pcs', yoy: '+31.8%', contrib: '33.9%' },
      { route: 'BLR → SIN', val: '2,420 pcs', prev: '2,160 pcs', change: '+260 pcs', yoy: '+12.0%', contrib: '9.0%' }
    ],
    airports: [
      { airport: 'FRA (Frankfurt)', role: 'Destination', performance: '+42.5% YoY', status: 'High Growth' },
      { airport: 'ORD (Chicago)', role: 'Destination', performance: '+31.8% YoY', status: 'High Growth' },
      { airport: 'SIN (Singapore)', role: 'Destination', performance: '+12.0% YoY', status: 'Moderate Growth' },
      { airport: 'BLR (Bengaluru Terminal)', role: 'Origin / Hub', performance: '+16.2% YoY', status: 'Overall Origin Growth' }
    ]
  },
  {
    title: 'Airline Capacity Increase',
    status: 'Significant Rise',
    statusType: 'rise',
    confidence: 'HIGH CONFIDENCE',
    yoy: '+11.5%',
    yoyClass: 'yoy-up',
    selectedPeriod: 'Mar 01 - Mar 31, 2026',
    previousPeriod: 'Same period last year',
    absoluteChange: '+1,920 pieces',
    selectedMetricVal: '18,610',
    previousMetricVal: '16,690',
    contextName: 'NOVA B777F FREIGHTER UPGRADE',
    aiSummary: 'Year-over-year cargo volume at BLR rose 11.5% due to Nova Sky Freight adding a daily freighter route from DOH. This increased capacity led to an additional 1,450 pieces of general cargo. Minor increases were also noted on AeroLink Cargo routes.',
    signals: [
      { type: 'route', text: 'DOH → BLR: +1,450pcs (+65.4% YoY)', impact: 'HIGH', impactType: 'high' },
      { type: 'route', text: 'DXB → BLR: +380pcs (+12.5% YoY)', impact: 'MEDIUM', impactType: 'medium' },
      { type: 'event', text: 'Freighter Upgrade: Daily DOH route added', impact: 'HIGH', impactType: 'high' }
    ],
    routes: [
      { route: 'DOH → BLR', val: '3,666 pcs', prev: '2,216 pcs', change: '+1,450 pcs', yoy: '+65.4%', contrib: '75.5%' },
      { route: 'DXB → BLR', val: '3,420 pcs', prev: '3,040 pcs', change: '+380 pcs', yoy: '+12.5%', contrib: '19.8%' }
    ],
    airports: [
      { airport: 'DOH (Doha)', role: 'Origin', performance: '+65.4% YoY', status: 'Significant Capacity Spike' },
      { airport: 'DXB (Dubai)', role: 'Origin', performance: '+12.5% YoY', status: 'Moderate Growth' },
      { airport: 'BLR (Bengaluru Terminal)', role: 'Destination / Hub', performance: '+11.5% YoY', status: 'Overall Destination Growth' }
    ]
  },
  {
    title: 'Seasonal Export Slowdown',
    status: 'Significant Dip',
    statusType: 'dip',
    confidence: 'MEDIUM CONFIDENCE',
    yoy: '-7.2%',
    yoyClass: 'yoy-down',
    selectedPeriod: 'Jan 05 - Jan 25, 2026',
    previousPeriod: 'Same period last year',
    absoluteChange: '-1,150 pieces',
    selectedMetricVal: '14,820',
    previousMetricVal: '15,970',
    contextName: 'POST-NEW YEAR WINTER SLUMP',
    aiSummary: 'Year-over-year cargo volume decreased by 7.2%, reflecting a typical post-New Year manufacturing slowdown in Europe and Asia. Inbound cargo from FRA fell by 820 pieces, while outbound shipments to regional hubs remained stable. This dip is within expected seasonal variance range (±10%).',
    signals: [
      { type: 'route', text: 'FRA → BLR dropped 820pcs (-22.4% YoY), contributing 71.3% to total change', impact: 'HIGH', impactType: 'high' },
      { type: 'route', text: 'SIN → BLR dropped 280pcs (-9.5% YoY), contributing 24.3% to total change', impact: 'MEDIUM', impactType: 'medium' },
      { type: 'event', text: 'Post-holiday factory closures and reduced scheduled freighter frequencies', impact: 'MEDIUM', impactType: 'medium' }
    ],
    routes: [
      { route: 'FRA → BLR', val: '2,840 pcs', prev: '3,660 pcs', change: '-820 pcs', yoy: '-22.4%', contrib: '71.3%' },
      { route: 'SIN → BLR', val: '2,660 pcs', prev: '2,940 pcs', change: '-280 pcs', yoy: '-9.5%', contrib: '24.3%' }
    ],
    airports: [
      { airport: 'FRA (Frankfurt)', role: 'Origin', performance: '-22.4% YoY', status: 'Seasonal Drop' },
      { airport: 'SIN (Singapore)', role: 'Origin', performance: '-9.5% YoY', status: 'Minor Drop' },
      { airport: 'BLR (Bengaluru Terminal)', role: 'Destination / Hub', performance: '-7.2% YoY', status: 'Overall Destination Drop' }
    ]
  }
];

const PRODUCTS = [
  {
    id: 'skylnk',
    name: 'Skylnk',
    tagline: 'Operational & Financial Intelligence for Air Cargo',
    platformNote: 'Skylnk combines operational dashboards, business intelligence, predictive analytics, and AI-powered insights into one intelligent cargo platform.',
    description: 'Skylnk unifies operational dashboards, business intelligence, predictive forecasting, and AI-powered insights into a single platform for air cargo operations. Monitor performance, forecast demand, measure station efficiency, and understand operational trends—all from one source of truth.',
    tag: 'Cargo Intelligence Platform',
    audience: [
      { name: 'Cargo Terminal Managers', benefit: 'Terminal performance & cargo visibility' },
      { name: 'Executive Teams', benefit: 'Track business health & revenue trends' },
      { name: 'Ground Handling Agents', benefit: 'Improve turnaround efficiency' },
      { name: 'Airport Operators', benefit: 'Monitor station operations' }
    ],
    outcomes: [
      {
        title: 'Cargo Handling Performance',
        how: 'Tracks airline tonnage, revenue and market share across stations.',
        impact: 'Easily identify business strengths and opportunities for growth.'
      },
      {
        title: 'Benchmark Cargo Agents',
        how: 'Compare agent performance, tonnage contribution and growth trends.',
        impact: 'Benchmark partners and support better commercial decisions.'
      },
      {
        title: 'Station Efficiency (S-score)',
        how: 'Measure station performance using an industry first performance indicator for evaluating station performance across all cargo handling activities.',
        impact: 'Identify operational inefficiencies and improve station productivity.',
      },
      {
        title: 'Anticipate Cargo Throughput',
        how: 'Predict future cargo volumes, with specifics covering commodity, airline and agents.',
        impact: 'Improved future planning: optimize workforce, warehouse, and cargo readiness.'
      },
      {
        title: 'Understand Cargo Trends',
        how: 'Using AI and publicly available information to provide a sophisticated review of drivers of cargo volumes.',
        impact: 'Gives a holistic picture of the highs and lows of the cargo business during selected time periods.'
      },
      {
        title: 'Improve Operational Decisions',
        how: 'Combine monitoring, analytics, forecasting, and AI insights in one platform',
        impact: 'Enable faster, data-driven operational decisions.'
      }
    ],
    features: [
      {
        icon: BarChart2,
        title: 'Business Intelligence & Analytics',
        description: 'Explore airline, agent, commodity, revenue, and tonnage performance with station and regional drill-down analysis.',
        bullets: [
          <>Airline Performance Analytics</>,
          <>Cargo Agent Benchmarking</>,
          <>Commodity Analytics</>,
          <>Regional & Station Drill-downs</>
        ],
      },
      {
        icon: Gauge,
        title: 'Operations Dashboard',
        description: 'Monitor SLA milestones, EDI message health, and warehouse operations in real time.',
        bullets: [
          <>SLA monitoring</>,
          <>EDI message monitoring</>,
          <>Live operational dashboards</>,
          <>Cargo processing visibility</>,
          <>Exception monitoring</>
        ],
      },
      {
        icon: Brain,
        title: 'Predictive Analytics',
        description: 'Forecast future cargo demand using historical operational data.',
        bullets: [
          <>Manifested weight forecasting</>,
          <>Shipment pieces forecasting</>,
          <>Airline demand forecasting</>,
          <>Commodity forecasting</>,
          <>Date and period-based predictions</>
        ],
      },
      {
        icon: Sparkles,
        title: 'Operational Insights powered by AI',
        description: 'Understand why cargo trends change using AI-powered insights.',
        bullets: [
          <>Key drivers of rise and dip</>,
          <>AI-generated operational explanations</>,
          <>Trend interpretation</>,
          <>Data-driven decisions based on evidence</>
        ],
      },
      {
        icon: Layers,
        title: 'Station Performance Intelligence',
        description: 'Powered by Skylnk\'s proprietary Station Performance Intelligence (S-Score) framework with drill-down visibility into landside and airside activities.',
        bullets: [
          <>Station efficiency scoring</>,
          <>Landside performance analysis</>,
          <>Airside performance analysis</>,
          <>Activity-level drill-downs</>,
          <>Performance benchmarking</>
        ],
      }
    ]
  },
  {
    id: 'roadlnk',
    name: 'RoadLnk',
    tagline: 'A cargo operations platform that streamlines shipments through the warehouse lifecycle.',
    platformNote: 'RoadLnk is Pebbl\'s cargo operations platform, designed to reduce manual operational effort, improve logistics visibility, and ensure smooth cargo handling across the warehouse lifecycle.',
    description: 'From manifest processing and shipment breakdown to billing, customs clearance, and cargo release, RoadLnk provides a centralized system for managing cargo operations efficiently and accurately.',
    tag: 'Cargo Operations Platform',
    audience: [
      { name: 'Cargo Handlers', benefit: 'Streamline breakdown and sorting.' },
      { name: 'Warehouse Operators', benefit: 'Reduce manual effort and track layout.' },
      { name: 'Logistics Teams', benefit: 'Optimize coordination and clearance.' }
    ],
    outcomes: [
      {
        title: 'Accelerate Manifest Processing',
        how: 'Uses automated data extraction and validation rules to parse incoming messages.',
        impact: 'Eliminates manual input errors and lets warehouse staff prep for intake early.'
      },
      {
        title: 'Optimize Shipment Breakdown',
        how: 'Provides digital checklist guiding sorting staff based on cargo weight, shape, and SHCs.',
        impact: 'Reduces damage risks and speeds up availability times.'
      },
      {
        title: 'Automate Billing & Invoicing',
        how: 'Integrates billing engine directly with weight receipt and dwell time tracking.',
        impact: 'Prevents manual billing errors and secures payment before cargo release.'
      },
      {
        title: 'Streamline Customs Clearance',
        how: 'Directly interfaces with local customs systems to query release permissions.',
        impact: 'Prevents delays, reduces storage dwell time, and avoids compliance penalties.'
      },
      {
        title: 'Ensure Smooth Cargo Release',
        how: 'Uses digital gate-passes and barcode scans to confirm identity and payment status.',
        impact: 'Decreases truck waiting times and ensures cargo is delivered to the correct vehicle.'
      },
      {
        title: 'Reduce Manual Warehouse Effort',
        how: 'Replaces clipboards with mobile terminal applications for real-time status updates.',
        impact: 'Increases staff productivity and keeps the warehouse layout clean.'
      }
    ],
    features: [
      {
        icon: Database,
        title: 'Manifest & Cargo Intake',
        bullets: [
          <>Automatically ingest and parse inbound air cargo manifests</>,
          <>Instantly identify data anomalies and mismatched shipping bills</>,
        ],
      },
      {
        icon: Boxes,
        title: 'Shipment Breakdown & Sorting',
        bullets: [
          <>Track physical breakdown of shipments inside the warehouse</>,
          <>Verify piece counts and locate inventory locations</>,
        ],
      },
      {
        icon: Receipt,
        title: 'Automated Billing Engine',
        bullets: [
          <>Calculate accurate handling, storage, and accessorial fees</>,
          <>Generate ready-to-pay invoices directly from operational data</>,
        ],
      },
      {
        icon: FileCheck,
        title: 'Customs Clearance & Compliance',
        bullets: [
          <>Monitor customs release status and clearance paperwork in real-time</>,
          <>Ensure full compliance with airport cargo regulations</>,
        ],
      },
      {
        icon: Layers,
        title: 'Intelligent Cargo Release',
        bullets: [
          <>Manage deliver-to-truck handoffs with digital signature validation</>,
          <>Ensure seamless transfer of custody from warehouse to carrier</>,
        ],
      }
    ]
  },
  {
    id: 'control-tower',
    name: 'Control Tower',
    tagline: 'An agentic cargo control center that gives stakeholders a live, shared view of operations.',
    platformNote: 'Pebbl\'s Control Tower actively drives the internal workforce toward checkpoints, SLAs, and daily goals, keeping teams aligned from handoff to milestone.',
    description: 'Control Tower combines real-time visibility, workflow orchestration, predictive alerts, and centralized communication so warehouse teams, agents, and airlines stay aligned from the first handoff to the final milestone.',
    tag: 'Agentic Control Center',
    audience: [
      { name: 'Warehouse Teams', benefit: 'Align workforce dynamically with SLAs.' },
      { name: 'Ground Handling Agents', benefit: 'Enforce compliance and audit histories.' },
      { name: 'Airline Operators', benefit: 'Live shared view of milestone statuses.' }
    ],
    outcomes: [
      {
        title: 'Establish Live Shared View',
        how: 'Aggregates disparate data systems into a unified status board.',
        impact: 'Replaces constant status phone calls and emails with trustable self-serve metrics.'
      },
      {
        title: 'Enforce SLA Checkpoints',
        how: 'Sounds alerts and highlights shipments as they approach milestone deadlines.',
        impact: 'Avoids costly carrier penalties and builds customer confidence.'
      },
      {
        title: 'Orchestrate Warehouse Workflows',
        how: 'Directs tasks dynamically based on queue sizes and shipment priorities.',
        impact: 'Optimizes labor allocation and improves daily terminal handling capacity.'
      },
      {
        title: 'Predict Critical Bottlenecks',
        how: 'Uses history models to identify queues building at specific work centers.',
        impact: 'Lets managers reallocate resources proactively to keep shipments moving.'
      },
      {
        title: 'Centralize Team Communications',
        how: 'Pins contextual messaging threads directly to shipment records.',
        impact: 'Ensures the entire team shares the same operational context when resolving issues.'
      },
      {
        title: 'Accelerate Handout Milestones',
        how: 'Signals readiness alerts to operators and transport teams automatically.',
        impact: 'Minimizes idle time between logistics legs, improving cargo transit speeds.'
      }
    ],
    features: [
      {
        icon: Eye,
        title: 'Live Shared Visibility',
        bullets: [
          <>A single, <strong>live shared operations view</strong> for all internal and external stakeholders</>,
          <>Instantly sync real-time cargo status across airlines, agents and warehouses</>,
        ],
      },
      {
        icon: Layers,
        title: 'Workflow Orchestration',
        bullets: [
          <>Actively direct workforce assignments to meet operational milestones</>,
          <>Automate chore assignments based on queue length and SLA pressure</>,
        ],
      },
      {
        icon: Radar,
        title: 'Predictive SLA Alerting',
        bullets: [
          <>Surface proactive exception alerts before SLA breaches occur</>,
          <>Identify cargo bottlenecks before they impact terminal performance</>,
        ],
      },
      {
        icon: CheckCircle,
        title: 'Centralized Coordination Hub',
        bullets: [
          <>Keep operators, supervisors and airlines in full alignment</>,
          <>Contextual team communication pinned directly to target shipments</>,
        ],
      },
      {
        icon: BarChart2,
        title: 'End-to-End SLA Auditing',
        bullets: [
          <>Comprehensive tracking from first physical handoff to final milestone</>,
          <>Enforce check-in SLA standards dynamically to prevent cargo delays</>,
        ],
      }
    ]
  }
];

const DEMO_MODULES = [
  { id: 'cargo-pulse', label: 'Business Intelligence & Cargo Pulse' },
  { id: 'predictions', label: 'Cargo Forecasting' },
  { id: 'rise-dip', label: 'AI Driven Diagnosis' },
];

const PLATFORM_INCLUDES = [
  'Business Intelligence & Cargo Pulse dashboards',
  'Airline, Agent & Commodity performance analytics',
  'Regional, Country, Station & Shed-level drill-down reporting',
  'SLA & EDI operational monitoring dashboards',
  'AI-powered cargo forecasting',
];

/* ---------- Simulated product tour ---------- */
const SkylnkDemo = () => {
  // App active tab state
  const [appActiveTab, setAppActiveTab] = useState('cargo-pulse');

  // Business Intelligence states
  const [biLoading, setBiLoading] = useState(false);
  const [biLoaded, setBiLoaded] = useState(false);
  const [biLoadingStep, setBiLoadingStep] = useState('');

  // Predictive Analytics states
  const [predLoading, setPredLoading] = useState(false);
  const [predLoaded, setPredLoaded] = useState(false);
  const [predScenario, setPredScenario] = useState(null);
  const [predLoadingStepIndex, setPredLoadingStepIndex] = useState(-1);
  const [predRevealStep, setPredRevealStep] = useState(0);
  const [predTab, setPredTab] = useState('airlines');

  // AI Rise/Dip states
  const [rdLoading, setRdLoading] = useState(false);
  const [rdLoaded, setRdLoaded] = useState(false);
  const [rdScenario, setRdScenario] = useState(null);
  const [rdLoadingStepIndex, setRdLoadingStepIndex] = useState(-1);
  const [rdTab, setRdTab] = useState('overview');
  const [rdRevealStep, setRdRevealStep] = useState(0);

  // Handlers
  const handleLaunchBI = () => {
    setBiLoading(true);
    setBiLoaded(false);
    const steps = [
      'Establishing secure gateway connection...',
      'Loading Power BI visualization workspace...',
      'Fetching live operational datasets...',
      'Optimizing chart layouts and widgets...',
      'Finalizing dashboard tile rendering...'
    ];
    let currentStep = 0;
    setBiLoadingStep(steps[currentStep]);
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setBiLoadingStep(steps[currentStep]);
      } else {
        clearInterval(interval);
        setBiLoading(false);
        setBiLoaded(true);
      }
    }, 300); // 1.5s total
  };

  const handleRunPredict = () => {
    setPredLoading(true);
    setPredLoaded(false);
    setPredScenario(null);
    setPredLoadingStepIndex(0);
    setPredRevealStep(0);

    const stepsCount = 5;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < stepsCount) {
        setPredLoadingStepIndex(currentStep);
      } else {
        clearInterval(interval);
        const randomIndex = Math.floor(Math.random() * PREDICTION_SCENARIOS.length);
        setPredScenario(PREDICTION_SCENARIOS[randomIndex]);
        setPredLoading(false);
        setPredLoaded(true);

        // Staggered reveal steps (150ms delay each)
        let reveal = 0;
        const revealInterval = setInterval(() => {
          reveal++;
          setPredRevealStep(reveal);
          if (reveal >= 4) {
            clearInterval(revealInterval);
          }
        }, 150);
      }
    }, 500); // 2.5s total
  };

  const handleRunAnalysis = () => {
    setRdLoading(true);
    setRdLoaded(false);
    setRdScenario(null);
    setRdLoadingStepIndex(0);
    setRdRevealStep(0);
    setRdTab('overview');

    const stepsCount = 5;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < stepsCount) {
        setRdLoadingStepIndex(currentStep);
      } else {
        clearInterval(interval);
        const randomIndex = Math.floor(Math.random() * RISE_DIP_SCENARIOS.length);
        setRdScenario(RISE_DIP_SCENARIOS[randomIndex]);
        setRdLoading(false);
        setRdLoaded(true);

        // Staggered reveal steps (150ms delay each)
        let reveal = 0;
        const revealInterval = setInterval(() => {
          reveal++;
          setRdRevealStep(reveal);
          if (reveal >= 5) {
            clearInterval(revealInterval);
          }
        }, 150);
      }
    }, 500); // 2.5s total
  };

  const done = { 'cargo-pulse': biLoaded, predictions: predLoaded, 'rise-dip': rdLoaded };

  return (
    <section className="demo" aria-labelledby="demo-title">
      <h2 className="title-1" id="demo-title">Experience Skylnk in real time.</h2>
      <p className="lead">
        A simulated product tour with realistic sample data, covering selected Business Intelligence
        dashboards, predictive forecasting, and AI-powered insights. The complete platform includes
        more analytics, drill-down reports, and enterprise capabilities.
      </p>

      <div className="app-window">
        <div className="app-sidebar">
          <div className="app-brand">
            <img src={skylinkLogo} alt="" width="24" height="27" />
            <span>SkyLnk</span>
          </div>
          <nav aria-label="Demo modules">
            {DEMO_MODULES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-current={appActiveTab === m.id ? 'true' : undefined}
                onClick={() => setAppActiveTab(m.id)}
              >
                <span>{m.label}</span>
                {done[m.id] && <Check size={16} aria-label="Viewed" />}
              </button>
            ))}
          </nav>
          <div className="app-user">
            <span aria-hidden="true">SR</span>
            <p>Sam Rogers<br /><small>Operations Hub, BLR</small></p>
          </div>
        </div>

        <div className="app-main">
          <div className="app-toolbar">
            <strong>{DEMO_MODULES.find((m) => m.id === appActiveTab).label}</strong>
            <span>Sample data</span>
          </div>

                  <div className="app-main-workspace">

                    {/* 2. Cargo Pulse View (BI) */}
                    {appActiveTab === 'cargo-pulse' && (
                      <div className="app-page-cargo-pulse">
                        {!biLoading && !biLoaded && (
                          <div className="app-launch-card">
                            <div className="launch-card-icon-wrap"><BarChart2 size={32} strokeWidth={1.5} aria-hidden="true" /></div>
                            <h3>Launch BI & Cargo Pulse Dashboard</h3>
                            <p>
                              Explore airline, agent, commodity, revenue, and tonnage performance with shed, station, and regional drill-down analysis.
                            </p>
                            <button className="btn btn--prominent" onClick={handleLaunchBI}>
                              Launch BI Demo
                            </button>
                          </div>
                        )}

                        {biLoading && (
                          <div className="app-loading-container" role="status">
                            <div className="app-loading-spinner-wrap">
                              <div className="loading-spinner"></div>
                            </div>
                            <p className="app-loading-step-text">{biLoadingStep}</p>
                          </div>
                        )}

                        {biLoaded && (
                          <div className="bi-preview-container">
                            <div className="bi-preview-header">
                              <div className="bi-preview-header-left">
                                <h4 className="bi-preview-title">Cargo Pulse Dashboard</h4>
                                <span className="bi-preview-subtitle">Business Intelligence Preview</span>
                              </div>
                              <div className="bi-preview-header-right">
                                <span className="bi-preview-badge">Sample Operational Data</span>
                              </div>
                            </div>
                            <div className="bi-preview-viewport">
                              <img
                                src={cargoPulseDashboard}
                                alt="Skylnk Business Intelligence & Cargo Pulse Dashboard Preview"
                              />
                            </div>
                            <p className="bi-preview-caption">
                              Explore airline, agent, commodity, revenue, and cargo performance through interactive Business Intelligence dashboards with regional, country, station, and shed-level drill-down analytics.
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* 3. Predictions View */}
                    {appActiveTab === 'predictions' && (
                      <div className="app-page-predictions">
                        {!predLoading && !predLoaded && (
                          <div className="app-launch-card">
                            <div className="launch-card-icon-wrap"><Brain size={32} strokeWidth={1.5} aria-hidden="true" /></div>
                            <h3>Cargo Forecasting Engine</h3>
                            <p>
                              Forecast cargo weight and volumes using historical shipment patterns across airlines and commodities.
                            </p>
                            <button className="btn btn--prominent" onClick={handleRunPredict}>
                              Forecast Cargo Demand
                            </button>
                          </div>
                        )}

                        {predLoading && (
                          <div className="app-loading-container" role="status">
                            <div className="app-checklist-loading">
                              {[
                                'Loading historical cargo data...',
                                'Processing historical trends',
                                'Running forecasting model',
                                'Computing confidence interval',
                                'Generating forecast'
                              ].map((step, idx) => {
                                const isDone = predLoadingStepIndex > idx;
                                const isCurrent = predLoadingStepIndex === idx;
                                return (
                                  <div key={idx} className={`app-checklist-item-row ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''}`}>
                                    <div className="app-check-marker">
                                      {isDone ? <CheckCircle size={14} /> : <div className="app-check-spinner" />}
                                    </div>
                                    <span>{step}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {predLoaded && predScenario && (
                          <div className="app-results-container">
                            {/* Actions bar at the top */}
                            <div className="predictions-top-actions">
                              <button className="btn btn--plain app-small-btn" onClick={handleRunPredict}>
                                <RefreshCw size={14} />
                                <span>Run Another Forecast</span>
                              </button>
                            </div>

                            {/* Active filters */}
                            <div className="forecast-filters">
                                <div className="forecast-date">
                                  <Calendar size={14} />
                                  <span>{predScenario.dateRange}</span>
                                </div>
                                <span className="forecast-pill">All Airlines</span>
                                <span className="forecast-pill">All Commodities</span>
                            </div>

                            {/* Sub-tabs Navigation */}
                            <Segmented
                              label="Forecast breakdown"
                              idBase="forecast"
                              className="segmented--small"
                              items={[
                                { id: 'airlines', label: 'Airlines' },
                                { id: 'totals', label: 'Totals' },
                                { id: 'commodities', label: 'Commodities' },
                                { id: 'daily', label: 'Daily' },
                              ]}
                              value={predTab}
                              onChange={setPredTab}
                            />

                            {/* Tab CONTENT: Airlines */}
                            {predTab === 'airlines' && (
                              <div className="predictions-tab-content" role="tabpanel" id="forecast-panel" aria-labelledby={`forecast-tab-${predTab}`}>
                                <div className="table-title-row">
                                  <h5>Airline Breakdown</h5>
                                  <span className="row-count">10 of 23 shown</span>
                                </div>
                                <div className="pred-table-wrap">
                                  <table className="pred-data-table">
                                    <thead>
                                      <tr>
                                        <th scope="col">Airline</th>
                                        <th scope="col">Stated weight (kg)</th>
                                        <th scope="col">Received weight (kg)</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {[
                                        { name: 'Apex Air Freighters', sw: '29,335', rw: '68,953' },
                                        { name: 'Summit Air Logistics', sw: '26,063', rw: '73,756' },
                                        { name: 'AeroLink Cargo', sw: '23,324', rw: '58,098' },
                                        { name: 'Nova Sky Freight', sw: '22,653', rw: '59,304' },
                                        { name: 'Pacific Cargo Lines', sw: '19,545', rw: '42,356' },
                                        { name: 'Beacon Cargo Lines', sw: '15,500', rw: '29,714' },
                                        { name: 'SwiftWing Freighters', sw: '14,990', rw: '34,719' },
                                        { name: 'Vanguard Freighters', sw: '14,548', rw: '49,374' },
                                        { name: 'Global Freightways', sw: '10,408', rw: '27,639' },
                                        { name: 'Horizon Cargo Express', sw: '10,050', rw: '39,464' }
                                      ].map((row, idx) => (
                                        <tr key={idx}>
                                          <td className="airline-name-cell"><strong>{row.name}</strong></td>
                                          <td className="bold-weight-cell">{row.sw}</td>
                                          <td>{row.rw}</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            )}

                            {/* Tab CONTENT: Totals */}
                            {predTab === 'totals' && (
                              <div className="predictions-tab-content" role="tabpanel" id="forecast-panel" aria-labelledby={`forecast-tab-${predTab}`}>
                                <div className="results-metrics-grid">
                                  <div className="results-metric-card-inner">
                                    <span className="rm-lbl">Forecast Weight</span>
                                    <span className="rm-val">{predScenario.weight}</span>
                                  </div>
                                  <div className="results-metric-card-inner">
                                    <span className="rm-lbl">Confidence</span>
                                    <span className={`confidence-badge-val ${predScenario.confidenceClass}`}>
                                      {predScenario.confidence}
                                    </span>
                                  </div>
                                  <div className="results-metric-card-inner">
                                    <span className="rm-lbl">YoY Change</span>
                                    <span className={`yoy-badge-val ${predScenario.yoyClass}`}>
                                      {predScenario.yoy}
                                    </span>
                                  </div>
                                </div>

                                <div className="results-chart-container">
                                  <span className="chart-header-title"><TrendingUp size={14} /> 7-Week Manifest Tonnage Trend</span>
                                  <div className="results-svg-wrapper">
                                    <svg viewBox="0 0 500 150" className="line-chart" role="img" aria-label={`Seven-week tonnage trend, ending at ${predScenario.weight}`}>
                                      <defs>
                                        <linearGradient id="chartGradApp" x1="0" y1="0" x2="0" y2="1">
                                          <stop offset="0%" stopColor="var(--accent-text)" stopOpacity="0.25" />
                                          <stop offset="100%" stopColor="var(--accent-text)" stopOpacity="0" />
                                        </linearGradient>
                                      </defs>
                                      <line x1="0" y1="30" x2="500" y2="30" stroke="var(--separator)" strokeDasharray="3,3" />
                                      <line x1="0" y1="75" x2="500" y2="75" stroke="var(--separator)" strokeDasharray="3,3" />
                                      <line x1="0" y1="120" x2="500" y2="120" stroke="var(--separator)" strokeDasharray="3,3" />

                                      <path
                                        d={`M 0 150 L 0 ${150 - predScenario.chartPoints[0] * 1.2} L 83 ${150 - predScenario.chartPoints[1] * 1.2} L 166 ${150 - predScenario.chartPoints[2] * 1.2} L 249 ${150 - predScenario.chartPoints[3] * 1.2} L 332 ${150 - predScenario.chartPoints[4] * 1.2} L 415 ${150 - predScenario.chartPoints[5] * 1.2} L 500 ${150 - predScenario.chartPoints[6] * 1.2} L 500 150 Z`}
                                        fill="url(#chartGradApp)"
                                      />
                                      <path
                                        d={`M 0 ${150 - predScenario.chartPoints[0] * 1.2} L 83 ${150 - predScenario.chartPoints[1] * 1.2} L 166 ${150 - predScenario.chartPoints[2] * 1.2} L 249 ${150 - predScenario.chartPoints[3] * 1.2} L 332 ${150 - predScenario.chartPoints[4] * 1.2} L 415 ${150 - predScenario.chartPoints[5] * 1.2} L 500 ${150 - predScenario.chartPoints[6] * 1.2}`}
                                        fill="none"
                                        stroke="var(--accent-text)"
                                        strokeWidth="3.5"
                                        className="svg-line-path"
                                      />
                                      {predScenario.chartPoints.map((pt, pidx) => (
                                        <circle
                                          key={pidx}
                                          cx={(pidx * 500) / 6}
                                          cy={150 - pt * 1.2}
                                          r="5"
                                          fill="var(--bg-cell)"
                                          stroke="var(--accent-text)"
                                          strokeWidth="2.5"
                                          className="svg-chart-circle"
                                        />
                                      ))}
                                    </svg>
                                  </div>
                                  <div className="chart-labels-row">
                                    {predScenario.chartLabels.map((lbl, lidx) => (
                                      <span key={lidx}>{lbl}</span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Tab CONTENT: Commodities */}
                            {predTab === 'commodities' && (
                              <div className="predictions-tab-content" role="tabpanel" id="forecast-panel" aria-labelledby={`forecast-tab-${predTab}`}>
                                <div className="table-title-row">
                                  <h5>Commodity Breakdown</h5>
                                  <span className="row-count">5 of 32 shown</span>
                                </div>
                                <div className="pred-table-wrap">
                                  <table className="pred-data-table">
                                    <thead>
                                      <tr>
                                        <th scope="col">Commodity</th>
                                        <th scope="col">Stated weight (kg)</th>
                                        <th scope="col">Received weight (kg)</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {[
                                        { name: 'Pharmaceuticals & APIs', sw: '22,450', rw: '48,500' },
                                        { name: 'High-Tech Electronics', sw: '19,820', rw: '39,120' },
                                        { name: 'E-commerce Packets', sw: '14,350', rw: '42,900' },
                                        { name: 'Perishable Logistics', sw: '8,200', rw: '18,560' },
                                        { name: 'Automotive & Industrial', sw: '7,150', rw: '16,210' }
                                      ].map((row, idx) => (
                                        <tr key={idx}>
                                          <td className="airline-name-cell"><strong>{row.name}</strong></td>
                                          <td>{row.sw}</td>
                                          <td className="bold-weight-cell">{row.rw}</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            )}

                            {/* Tab CONTENT: Daily */}
                            {predTab === 'daily' && (
                              <div className="predictions-tab-content" role="tabpanel" id="forecast-panel" aria-labelledby={`forecast-tab-${predTab}`}>
                                <div className="table-title-row">
                                  <h5>Daily Cargo Forecast</h5>
                                  <span className="row-count">7 days</span>
                                </div>
                                <div className="pred-table-wrap">
                                  <table className="pred-data-table">
                                    <thead>
                                      <tr>
                                        <th scope="col">Day</th>
                                        <th scope="col">Predicted weight (kg)</th>
                                        <th scope="col">Status</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {[
                                        { day: 'Day 1 (Monday)', mw: '4,850', status: 'Optimal' },
                                        { day: 'Day 2 (Tuesday)', mw: '5,920', status: 'Optimal' },
                                        { day: 'Day 3 (Wednesday)', mw: '4,100', status: 'Optimal' },
                                        { day: 'Day 4 (Thursday)', mw: '6,800', status: 'Peak Inbound' },
                                        { day: 'Day 5 (Friday)', mw: '7,500', status: 'Peak Inbound' },
                                        { day: 'Day 6 (Saturday)', mw: '6,120', status: 'Optimal' },
                                        { day: 'Day 7 (Sunday)', mw: '5,710', status: 'Optimal' }
                                      ].map((row, idx) => (
                                        <tr key={idx}>
                                          <td className="airline-name-cell"><strong>{row.day}</strong></td>
                                          <td className="bold-weight-cell">{row.mw}</td>
                                          <td>
                                            <span className={row.status === 'Peak Inbound' ? 'pill pill--caution' : 'pill'}>
                                              {row.status}
                                            </span>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* 4. Rise / Dip View */}
                    {appActiveTab === 'rise-dip' && (
                      <div className="app-page-rise-dip">
                        {!rdLoading && !rdLoaded && (
                          <div className="app-launch-card">
                            <div className="launch-card-icon-wrap"><Radar size={32} strokeWidth={1.5} aria-hidden="true" /></div>
                            <h3>AI Root Cause Analysis</h3>
                            <p>
                              Compare cargo movements between periods, detect anomalies, and view AI-generated insights.
                            </p>
                            <button className="btn btn--prominent" onClick={handleRunAnalysis}>
                              Run AI Diagnosis
                            </button>
                          </div>
                        )}

                        {rdLoading && (
                          <div className="app-loading-container" role="status">
                            <div className="app-checklist-loading">
                              {[
                                'Loading operational history...',
                                'Comparing historical periods',
                                'Detecting anomalies',
                                'Running AI analysis',
                                'Generating operational insights'
                              ].map((step, idx) => {
                                const isDone = rdLoadingStepIndex > idx;
                                const isCurrent = rdLoadingStepIndex === idx;
                                return (
                                  <div key={idx} className={`app-checklist-item-row ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''}`}>
                                    <div className="app-check-marker">
                                      {isDone ? <CheckCircle size={14} /> : <div className="app-check-spinner" />}
                                    </div>
                                    <span>{step}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {rdLoaded && rdScenario && (
                          <div className="app-results-container">
                            <div className="app-results-header">
                              <div className="results-header-info">
                                <span className="results-badge-meta">Compared with the prior period</span>
                                <h4>{rdScenario.title}</h4>
                              </div>
                              <button className="btn btn--plain app-small-btn" onClick={handleRunAnalysis}>
                                <RefreshCw size={14} />
                                <span>Run Another Analysis</span>
                              </button>
                            </div>

                            {/* Staggered Reveal Blocks */}
                            {rdRevealStep >= 1 && (
                              <div className="results-summary-card rd-summary-top-card fade-in-up">
                                <div className="rd-top-left">
                                  {rdScenario.statusType === 'rise' ? <TrendingUp size={20} aria-hidden="true" /> : <TrendingDown size={20} aria-hidden="true" />}
                                  <span className={`rd-top-status status-${rdScenario.statusType}`}>{rdScenario.status}</span>
                                  <span className="rd-top-conf">{sentence(rdScenario.confidence)}</span>
                                  <span className="rd-top-context">{sentence(rdScenario.contextName)}</span>
                                </div>
                                <div className={`rd-top-right-yoy ${rdScenario.yoyClass}`}>
                                  {rdScenario.yoy}
                                  <span className="rd-top-yoy-sub">YoY change</span>
                                </div>
                              </div>
                            )}

                            {rdRevealStep >= 2 && (
                              <div className="results-metrics-grid rd-metrics-row fade-in-up">
                                <div className="results-metric-card-inner">
                                  <span className="rm-lbl">Selected Period</span>
                                  <span className="rm-val">{rdScenario.selectedMetricVal}</span>
                                  <span className="rm-lbl-sub">{rdScenario.selectedPeriod}</span>
                                </div>
                                <div className="results-metric-card-inner">
                                  <span className="rm-lbl">Previous Period</span>
                                  <span className="rm-val">{rdScenario.previousMetricVal}</span>
                                  <span className="rm-lbl-sub">{rdScenario.previousPeriod}</span>
                                </div>
                                <div className="results-metric-card-inner">
                                  <span className="rm-lbl">Absolute Change</span>
                                  <span className={`rm-val ${rdScenario.yoyClass}`}>{rdScenario.absoluteChange}</span>
                                  <span className="rm-lbl-sub">pieces / kgs</span>
                                </div>
                              </div>
                            )}

                            {rdRevealStep >= 3 && (
                              <Segmented
                                label="Diagnosis detail"
                                idBase="diagnosis"
                                className="segmented--small"
                                items={[
                                  { id: 'overview', label: 'Overview' },
                                  { id: 'routes', label: 'Routes' },
                                  { id: 'airports', label: 'Airports' },
                                ]}
                                value={rdTab}
                                onChange={setRdTab}
                              />
                            )}

                            {/* Tab Content Overview */}
                            {rdRevealStep >= 4 && rdTab === 'overview' && (
                              <div className="rd-tab-content-panel fade-in-up" role="tabpanel" id="diagnosis-panel" aria-labelledby={`diagnosis-tab-${rdTab}`}>
                                <div className="rd-ai-callout-box">
                                  <div className="rd-ai-callout-title">
                                    <Sparkles size={14} />
                                    <span>AI Analysis</span>
                                  </div>
                                  <p>{rdScenario.aiSummary}</p>
                                </div>

                                <div className="rd-signals-breakdown">
                                  <h5>{rdScenario.signals.length} signals detected</h5>
                                  <div className="rd-signals-stack">
                                    {rdScenario.signals.map((sig, sidx) => (
                                      <div key={sidx} className={`rd-signal-card impact-${sig.impactType}`}>
                                        <div className="rd-signal-card-left">
                                          {sig.type === 'route' ? <Truck size={14} /> : <Calendar size={14} />}
                                          <span>{sig.text}</span>
                                        </div>
                                        <span className={`rd-signal-impact-tag impact-${sig.impactType}`}>{sentence(sig.impact)} impact</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Tab Content Routes */}
                            {rdRevealStep >= 4 && rdTab === 'routes' && (
                              <div className="rd-tab-content-panel fade-in-up" role="tabpanel" id="diagnosis-panel" aria-labelledby={`diagnosis-tab-${rdTab}`}>
                                <div className="rd-table-wrap">
                                  <table className="rd-data-table-app">
                                    <thead>
                                      <tr>
                                        <th scope="col">Route</th>
                                        <th scope="col">Current Vol</th>
                                        <th scope="col">Prior Vol</th>
                                        <th scope="col">Abs Change</th>
                                        <th scope="col">YoY Change</th>
                                        <th scope="col">Contribution</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {rdScenario.routes.map((rt, ridx) => (
                                        <tr key={ridx}>
                                          <td><strong>{rt.route}</strong></td>
                                          <td>{rt.val}</td>
                                          <td>{rt.prev}</td>
                                          <td className={rt.change.startsWith('+') ? 'yoy-up' : 'yoy-down'}>{rt.change}</td>
                                          <td className={rt.yoy.startsWith('+') ? 'yoy-up' : 'yoy-down'}>{rt.yoy}</td>
                                          <td>{rt.contrib}</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            )}

                            {/* Tab Content Airports */}
                            {rdRevealStep >= 4 && rdTab === 'airports' && (
                              <div className="rd-tab-content-panel fade-in-up" role="tabpanel" id="diagnosis-panel" aria-labelledby={`diagnosis-tab-${rdTab}`}>
                                <div className="rd-airports-grid-app">
                                  {rdScenario.airports.map((ap, apidx) => (
                                    <div key={apidx} className="rd-airport-card-app">
                                      <div className="rd-ap-header">
                                        <Plane size={14} />
                                        <strong>{ap.airport}</strong>
                                      </div>
                                      <div className="rd-ap-body">
                                        <div className="rd-ap-row">
                                          <span>Role</span>
                                          <strong>{ap.role}</strong>
                                        </div>
                                        <div className="rd-ap-row">
                                          <span>Performance</span>
                                          <strong className={ap.performance.startsWith('+') ? 'yoy-up' : 'yoy-down'}>{ap.performance}</strong>
                                        </div>
                                        <div className="rd-ap-row">
                                          <span>Status</span>
                                          <span className="pill">{ap.status}</span>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
        </div>
      </div>

      {rdLoaded && (
        <div className="demo-more">
          <div>
            <h3 className="title-2">Explore the full Skylnk platform</h3>
            <p className="secondary">
              A personalized demonstration includes the complete analytics platform, live operational
              workflows, and advanced reporting.
            </p>
            <Link to="/#contact" className="btn btn--plain">Book a Personalized Demo</Link>
          </div>
          <ul>
            {PLATFORM_INCLUDES.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </div>
      )}
    </section>
  );
};

/* ---------- Page ---------- */
const ProductsPage = () => {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const switcherRef = useRef(null);
  const product = PRODUCTS.find((p) => p.id === hash.slice(1)) ?? PRODUCTS[0];

  // Arriving from a deep link such as /products#roadlnk lands on that product.
  useEffect(() => {
    if (window.location.hash) switcherRef.current?.scrollIntoView({ behavior: 'instant' });
  }, []);

  const introRef = useRef(null);
  const changeColour = useProductColour(product.id);
  const select = (id) => {
    if (id === product.id) return;
    const stone = introRef.current.querySelector(`[data-grab="${id}"]`);
    changeColour(stone, () => navigate(`#${id}`, { replace: true, preventScrollReset: true }));
  };

  return (
    <main className="products" id="main">
      <header className="container products-hero">
        <h1><span>Software built for aviation. </span><span>Not adapted for it.</span></h1>
        <p className="lead">
          Designed specifically for airlines, cargo terminals and ground handling operations.
          Pebbl’s products transform operational data into actionable intelligence that improves
          visibility, efficiency and decision-making.
        </p>
      </header>

      <div className="products-switcher" ref={switcherRef}>
        <Segmented
          label="Products"
          idBase="product"
          items={PRODUCTS.map((p) => ({ id: p.id, label: p.name }))}
          value={product.id}
          onChange={select}
        />
      </div>

      <div role="tabpanel" id="product-panel" aria-labelledby={`product-tab-${product.id}`}>
        <section className="container product-intro" ref={introRef}>
          <div>
            <h2 className="product-name">{product.name}</h2>
            <p className="product-kind">{product.tag}</p>
            <p className="title-2">{product.tagline}</p>
            <p className="secondary">{product.description}</p>
            <Link to="/#contact" className="btn btn--prominent">Request a Demo</Link>
          </div>
          <Cairn active={product.id} onPick={select} />
        </section>

        <section className="container product-audience" aria-label={`Who ${product.name} is for`}>
          <h3 className="title-3">Ideal for</h3>
          <dl>
            {product.audience.map((a) => (
              <div key={a.name}>
                <dt>{a.name}</dt>
                <dd>{a.benefit}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="section section--grouped">
          <div className="container">
            <h2 className="title-1">Business outcomes</h2>
            <div className="outcomes">
              {product.outcomes.map((o) => (
                <article key={o.title}>
                  <h3 className="title-3">{o.title}</h3>
                  <p className="secondary">{o.how}</p>
                  <p>{o.impact}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {product.id === 'skylnk' && (
          <div className="section"><div className="container"><SkylnkDemo /></div></div>
        )}
        {product.id === 'roadlnk' && <CargoJourney />}

        <section className={`section${product.id === 'skylnk' ? ' section--grouped' : ''}`}>
          <div className="container">
            <h2 className="title-1">What {product.name} does</h2>
            <div className="features">
              {product.features.map(({ icon: Icon, title, description, bullets }) => (
                <article key={title}>
                  <Icon size={28} strokeWidth={1.75} aria-hidden="true" />
                  <div>
                    <h3 className="title-3">{title}</h3>
                    {description && <p className="secondary">{description}</p>}
                  </div>
                  <ul>
                    {bullets.map((b, i) => <li key={i}>{b}</li>)}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section product-cta">
          <div className="container">
            <h2 className="title-1">
              {product.id === 'skylnk'
                ? 'Operational intelligence for better cargo decisions.'
                : `See how ${product.name} can improve cargo operational performance.`}
            </h2>
            <p className="lead">
              {product.id === 'skylnk'
                ? 'Discover how Skylnk combines business intelligence, operational monitoring, predictive analytics, and AI-powered insights to help cargo businesses make faster, smarter operational decisions.'
                : 'Schedule a tailored demonstration based on your cargo environment, operational workflows and business objectives.'}
            </p>
            <Link to="/#contact" className="btn btn--prominent">
              {product.id === 'skylnk' ? 'Request a Skylnk Demo' : 'Book a Demo Call'}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
};

export default ProductsPage;
