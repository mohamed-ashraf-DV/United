'use client';
import { motion } from 'framer-motion';

const bg = '#0A2A42', line = '#25506C', sig = '#00A9C4', paper = '#F4F9FC';
const loop = (d: number, delay = 0) => ({ duration: d, repeat: Infinity, ease: 'easeInOut' as const, delay });

/** One small, purposeful animation per product. Keyed by slug; unknown slugs get a neutral grid. */
export function ProductVisual({ slug }: { slug: string }) {
  return (
    <svg viewBox="0 0 400 240" className="h-full w-full" role="img" aria-label={`${slug} illustration`}>
      <rect width="400" height="240" fill={bg} />
      <g stroke={line} strokeWidth="1" opacity="0.6">{Array.from({ length: 11 }).map((_, i) => <line key={i} x1={i * 40} y1="0" x2={i * 40} y2="240" />)}{Array.from({ length: 7 }).map((_, i) => <line key={'h' + i} x1="0" y1={i * 40} x2="400" y2={i * 40} />)}</g>
      {slug === 'agentlink' && <>
        <path d="M60 180 L140 110 L230 150 L330 60" fill="none" stroke={line} strokeWidth="2" strokeDasharray="4 4" />
        {[[60, 180], [140, 110], [230, 150], [330, 60]].map(([x, y], i) => (
          <g key={i}><circle cx={x} cy={y} r="9" fill={bg} stroke={paper} strokeWidth="1.5" />
            <motion.path d={`M${x - 4} ${y} l3 3 l5 -6`} fill="none" stroke={sig} strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }} transition={{ ...loop(6, i * 1.2), times: [0, 0.15, 0.85, 1] }} /></g>))}
        <motion.circle r="6" fill={sig} animate={{ cx: [60, 140, 230, 330], cy: [180, 110, 150, 60] }} transition={loop(6)} />
      </>}
      {(slug === 'fleet-iot') && <>
        <path d="M30 190 H370 M120 20 V220 M270 20 V220" stroke={line} strokeWidth="6" />
        <path id="r1" d="M30 190 H120 V110 H270 V50 H370" fill="none" stroke={sig} strokeWidth="2.5" />
        <motion.circle r="7" fill={sig} stroke={paper} strokeWidth="2" animate={{ cx: [30, 120, 120, 270, 270, 370], cy: [190, 190, 110, 110, 50, 50] }} transition={loop(7)} />
        {[[210, 190], [330, 150], [70, 60]].map(([x, y], i) => <motion.rect key={i} x={x} y={y} width="10" height="10" fill="none" stroke={paper} strokeWidth="1.5" animate={{ opacity: [0.3, 1, 0.3] }} transition={loop(2.4, i * 0.6)} />)}
      </>}
      {slug === 'united-vms' && <>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={40 + (i % 2) * 170} y={30 + Math.floor(i / 2) * 95} width="150" height="80" fill="#10120D" stroke={line} />)}
        <motion.rect width="26" height="34" fill="none" stroke={sig} strokeWidth="1.5" animate={{ x: [60, 120, 200, 260], y: [50, 60, 130, 120] }} transition={loop(6)} />
        <motion.text fontSize="9" fill={sig} fontFamily="monospace" animate={{ x: [60, 120, 200, 260], y: [46, 56, 126, 116] }} transition={loop(6)}>PERSON</motion.text>
      </>}
      {slug === 'retail-execution' && <>
        {[0, 1, 2].map((r) => <rect key={r} x="50" y={50 + r * 55} width="300" height="6" fill={line} />)}
        {[0, 1, 2].map((r) => Array.from({ length: 6 }).map((_, c) => (
          <motion.rect key={r + '-' + c} x={60 + c * 48} y={22 + r * 55} width="36" height="28" fill={r === 1 && c === 3 ? 'none' : '#2D3228'} stroke={r === 1 && c === 3 ? sig : 'none'} strokeDasharray="3 2"
            animate={r === 1 && c === 3 ? { opacity: [1, 0.3, 1] } : {}} transition={loop(2)} />)))}
        <motion.text x="224" y="98" fontSize="9" fill={sig} fontFamily="monospace" animate={{ opacity: [0, 1, 0] }} transition={loop(2)}>GAP</motion.text>
      </>}
      {slug === 'facility-management' && <>
        {['Reported', 'Assigned', 'On site', 'Closed'].map((s, i) => (
          <g key={s}><rect x={24 + i * 92} y="90" width="80" height="60" fill="#10120D" stroke={line} /><text x={32 + i * 92} y="124" fontSize="10" fill={paper} fontFamily="monospace">{s}</text></g>))}
        <motion.rect y="96" width="68" height="14" fill={sig} animate={{ x: [30, 122, 214, 306] }} transition={{ ...loop(6), ease: 'linear' }} />
      </>}
      {!['agentlink', 'fleet-iot', 'united-vms', 'retail-execution', 'facility-management'].includes(slug) && <>
        {[0, 1, 2].map((i) => <motion.rect key={i} x={70 + i * 90} y="70" width="70" height="100" fill="#10120D" stroke={line} animate={{ y: [70, 56, 70] }} transition={loop(3, i * 0.4)} />)}
        <motion.rect x="70" y="70" width="70" height="4" fill={sig} animate={{ x: [70, 160, 250] }} transition={loop(4)} />
      </>}
    </svg>
  );
}
