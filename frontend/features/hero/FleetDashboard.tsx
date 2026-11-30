'use client';
import { motion, useReducedMotion } from 'framer-motion';
import { MapPin, Gauge, Route, Wrench } from 'lucide-react';

const vehicles = [
  { id: '024', status: 'Moving', speed: '42 km/h', eta: '14:20', on: true },
  { id: '017', status: 'At site', speed: '0 km/h', eta: '-', on: true },
  { id: '031', status: 'Moving', speed: '58 km/h', eta: '14:45', on: true },
  { id: '009', status: 'Idle 12 min', speed: '0 km/h', eta: '-', on: false },
];

export const CAPABILITIES = [
  { icon: MapPin, label: 'Live tracking' }, { icon: Route, label: 'Trips and routes' },
  { icon: Gauge, label: 'Driver performance' }, { icon: Wrench, label: 'Maintenance' },
];

/** Static illustration of the fleet dashboard. Figures are sample data. */
export function FleetDashboard({ animate = true }: { animate?: boolean }) {
  const reduce = useReducedMotion();
  const a = animate && !reduce;
  return (
    <div className="grid h-full w-full grid-rows-[auto_1fr] border border-paper/15 bg-ink-2 text-paper" role="img" aria-label="Fleet dashboard showing vehicles on a live map with trip status">
      <div className="flex items-center justify-between border-b border-paper/10 px-4 py-2.5">
        <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-signal" /><span className="font-mono text-[11px] uppercase tracking-[0.14em]">Fleet dashboard</span></div>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-paper/40">Sample data</span>
      </div>
      <div className="grid min-h-0 grid-cols-1 md:grid-cols-[220px_1fr]">
        <div className="hidden border-r border-paper/10 md:block">
          {[['38 / 42', 'Vehicles active'], ['96%', 'Trips on schedule'], ['6', 'Open alerts']].map(([v, l], i) => (
            <motion.div key={l} initial={a ? { opacity: 0, x: -12 } : false} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 * i }} className="border-b border-paper/10 px-4 py-4">
              <div className="font-display text-3xl tabular-nums">{v}</div>
              <div className="eyebrow !text-paper/50">{l}</div>
            </motion.div>
          ))}
          <div className="px-4 py-4">
            {vehicles.map((v) => (
              <div key={v.id} className="flex items-center justify-between py-1.5 font-mono text-[11px]">
                <span className="flex items-center gap-2"><i className={`h-1.5 w-1.5 rounded-full ${v.on ? 'bg-signal' : 'bg-paper/30'}`} />VH-{v.id}</span>
                <span className="text-paper/55">{v.status}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="relative min-h-[220px]">
          <MapSvg animate={a} />
        </div>
      </div>
    </div>
  );
}

export function MapSvg({ animate = true }: { animate?: boolean }) {
  const route = 'M 60 260 L 60 190 L 170 190 L 170 120 L 330 120 L 330 60 L 470 60';
  return (
    <svg viewBox="0 0 520 300" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="520" height="300" fill="#0A2A42" />
      <g stroke="#2A2E25" strokeWidth="1">
        {Array.from({ length: 14 }).map((_, i) => <line key={'v' + i} x1={i * 40} y1="0" x2={i * 40} y2="300" />)}
        {Array.from({ length: 9 }).map((_, i) => <line key={'h' + i} x1="0" y1={i * 40} x2="520" y2={i * 40} />)}
      </g>
      <g stroke="#25506C" strokeWidth="5" strokeLinecap="square" fill="none"><path d="M0 190 H520 M170 0 V300 M330 0 V300 M0 60 H520" /></g>
      <motion.path d={route} fill="none" stroke="#00A9C4" strokeWidth="3" strokeLinejoin="round"
        initial={animate ? { pathLength: 0 } : { pathLength: 1 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 2.2, ease: 'easeInOut' }} />
      {[[60, 260], [470, 60]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#0A2A42" stroke="#F4F9FC" strokeWidth="2" />)}
      <g>
        <circle r="14" fill="#00A9C4" opacity="0.25"><animate attributeName="r" values="8;18;8" dur="2.4s" repeatCount="indefinite" /></circle>
        <circle r="6" fill="#00A9C4" stroke="#F4F9FC" strokeWidth="2" />
        {animate && <animateMotion dur="9s" repeatCount="indefinite" path={route} />}
      </g>
    </svg>
  );
}
