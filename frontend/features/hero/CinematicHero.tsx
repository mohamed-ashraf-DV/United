'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useReducedMotion, type MotionValue } from 'framer-motion';
import type { CinematicHeroConfig } from '@/types';
import { FleetDashboard, MapSvg, CAPABILITIES } from './FleetDashboard';
import { useMediaQuery } from '@/hooks/useReducedMotion';

/**
 * Story: vehicle on the road -> GPS lock -> route -> live status -> camera pushes in -> map -> fleet dashboard.
 * Media and copy come from config (CMS setting `cinematic_hero`). Swap /public/videos/fleet-hero.mp4 or the poster
 * without touching this file. Desktop pins the section and drives the transition with scroll; mobile and
 * reduced-motion users get the poster/video followed by the dashboard, stacked, with no scroll-jacking.
 */
export function CinematicHero({ config }: { config: CinematicHeroConfig }) {
  const reduce = useReducedMotion();
  const desktop = useMediaQuery('(min-width: 1024px)');
  const pinned = desktop && !reduce;
  const pinnedRef = useRef(false);
  pinnedRef.current = pinned;

  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const tf = (inp: number[], out: number[], rest: number) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useTransform(scrollYProgress, (v) => (pinnedRef.current ? interp(v, inp, out) : rest));

  const textOpacity = tf([0, 0.16, 0.26], [1, 1, 0], 1);
  const sceneScale = tf([0.2, 0.52], [1, 1.45], 1);
  const sceneOpacity = tf([0.3, 0.52], [1, 0], 1);
  const mapOpacity = tf([0.36, 0.54, 0.62, 0.8], [0, 1, 1, 0.1], 0);
  const mapScale = tf([0.36, 0.7], [0.82, 1], 1);
  const dashOpacity = tf([0.6, 0.76], [0, 1], 0);
  const dashY = tf([0.6, 0.78], [40, 0], 0);
  const capOpacity = tf([0.78, 0.92], [0, 1], 1);

  return (
    <section ref={ref} className={`relative bg-ink text-paper ${pinned ? 'h-[300vh]' : ''}`} aria-label="Fleet and field operations">
      <div className={pinned ? 'sticky top-16 h-[calc(100svh-4rem)] overflow-hidden' : ''}>
        {/* Scene */}
        <motion.div style={{ scale: sceneScale, opacity: sceneOpacity }} className="relative h-[calc(100svh-4rem)] min-h-[560px] w-full origin-[50%_62%] will-change-transform">
          <HeroMedia config={config} />
          <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, rgba(6,30,48,${config.overlayOpacity * 0.5}) 0%, rgba(6,30,48,${config.overlayOpacity}) 55%, rgba(6,30,48,${Math.min(0.92, config.overlayOpacity + 0.35)}) 100%)` }} />
          {config.showTelemetry && <Telemetry config={config} />}
          <motion.div style={{ opacity: textOpacity }} className="absolute inset-x-0 bottom-0 z-10">
            <div className="wrap pb-10 md:pb-16">
              <p className="eyebrow !text-paper/60">Fleet · IoT · Field operations</p>
              <h1 className="h-display mt-4 max-w-4xl text-[clamp(2.5rem,5.6vw,5rem)]">{config.headline}</h1>
              <p className="mt-5 max-w-xl text-lg text-paper/80">{config.description}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={config.primaryCta.url} className="btn-signal">{config.primaryCta.label}</Link>
                <Link href={config.secondaryCta.url} className="btn-line text-paper">{config.secondaryCta.label}</Link>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Pinned-only overlay: map then dashboard */}
        {pinned && (
          <div className="pointer-events-none absolute inset-0 z-20">
            <motion.div style={{ opacity: mapOpacity, scale: mapScale }} className="absolute inset-0 origin-center"><MapSvg animate /></motion.div>
            <motion.div style={{ opacity: dashOpacity, y: dashY }} className="absolute inset-0 flex items-center">
              <div className="wrap w-full">
                <div className="mb-4 grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
                  <h2 className="h-display text-[clamp(1.8rem,3.6vw,3rem)]">From the road to the decision.</h2>
                  <Capabilities opacity={capOpacity} />
                </div>
                <div className="h-[min(52vh,460px)]"><FleetDashboard animate={false} /></div>
              </div>
            </motion.div>
          </div>
        )}
      </div>

      {/* Stacked version for mobile / reduced motion */}
      {!pinned && (
        <div className="wrap py-14">
          <h2 className="h-display text-[clamp(1.9rem,6vw,3rem)]">From the road to the decision.</h2>
          <div className="mt-4"><Capabilities /></div>
          <div className="mt-8 h-[420px] md:h-[460px]"><FleetDashboard /></div>
        </div>
      )}
    </section>
  );
}

function Capabilities({ opacity }: { opacity?: MotionValue<number> }) {
  return (
    <motion.ul style={opacity ? { opacity } : undefined} className="flex flex-wrap gap-2">
      {CAPABILITIES.map(({ icon: I, label }) => (
        <li key={label} className="flex items-center gap-2 border border-paper/20 px-3 py-1.5 text-sm text-paper/85"><I size={14} strokeWidth={1.6} />{label}</li>
      ))}
    </motion.ul>
  );
}

function interp(v: number, inp: number[], out: number[]) {
  if (v <= inp[0]) return out[0];
  for (let i = 1; i < inp.length; i++) if (v <= inp[i]) { const t = (v - inp[i - 1]) / (inp[i] - inp[i - 1]); return out[i - 1] + (out[i] - out[i - 1]) * t; }
  return out[out.length - 1];
}

/** Poster always renders first; video only mounts when allowed, and quietly falls back to the poster on any failure. */
function HeroMedia({ config }: { config: CinematicHeroConfig }) {
  const reduce = useReducedMotion();
  const vref = useRef<HTMLVideoElement>(null);
  const [allow, setAllow] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const hasVideo = config.videoEnabled !== false && Boolean(config.videoUrl || config.videoWebmUrl);

  useEffect(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
    const slow = nav.connection?.saveData || /(^|-)2g$/.test(nav.connection?.effectiveType ?? '');
    if (!reduce && !slow && hasVideo) {
      const idle = (window as any).requestIdleCallback ?? ((f: () => void) => setTimeout(f, 300));
      idle(() => setAllow(true));
    }
  }, [reduce, hasVideo]);

  useEffect(() => {
    const v = vref.current;
    if (!v || !allow) return;
    const onErr = () => setFailed(true);
    v.addEventListener('error', onErr, true); // <source> errors do not bubble
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => undefined); else v.pause(); }, { threshold: 0.2 });
    io.observe(v);
    return () => { v.removeEventListener('error', onErr, true); io.disconnect(); };
  }, [allow]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-ink">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={(failed && config.fallbackImageUrl) || config.posterUrl || config.fallbackImageUrl || '/images/fleet-hero-poster.webp'} alt="" fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      {allow && !failed && (
        <video ref={vref} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
          muted={config.playback.muted} loop={config.playback.loop} autoPlay={config.playback.autoplay} playsInline preload="metadata"
          poster={config.posterUrl || undefined} onCanPlay={() => setReady(true)} aria-hidden>
          {config.mobileVideoUrl && <source src={config.mobileVideoUrl} media="(max-width: 767px)" type="video/mp4" />}
          {config.videoWebmUrl && <source src={config.videoWebmUrl} type="video/webm" />}
          {config.videoUrl && <source src={config.videoUrl} type="video/mp4" />}
        </video>
      )}
    </div>
  );
}

/** Minimal overlay anchored to the vehicle: GPS lock, route, live status. Position is editable (markerX/markerY, percent). */
function Telemetry({ config }: { config: CinematicHeroConfig }) {
  const reduce = useReducedMotion();
  const mx = config.markerX ?? 50, my = config.markerY ?? 59;
  const [step, setStep] = useState(reduce ? 3 : 0);
  useEffect(() => {
    if (reduce) return;
    const t = [setTimeout(() => setStep(1), 1100), setTimeout(() => setStep(2), 2000), setTimeout(() => setStep(3), 3000)];
    return () => t.forEach(clearTimeout);
  }, [reduce]);
  const routeEnd = { x: 50, y: 44 };
  return (
    <div className="pointer-events-none absolute inset-0 z-[5] hidden md:block" aria-hidden>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <motion.path d={`M ${mx} ${my} C ${mx + 6} ${my - 6}, ${routeEnd.x - 4} ${routeEnd.y + 5}, ${routeEnd.x} ${routeEnd.y}`} fill="none" stroke="#00A9C4" strokeWidth="0.35" strokeDasharray="1.2 0.9" vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0, opacity: 0 }} animate={step >= 2 ? { pathLength: 1, opacity: 1 } : {}} transition={{ duration: 1.4, ease: 'easeOut' }} style={{ strokeWidth: 2 }} />
      </svg>
      <div className="absolute" style={{ left: `${mx}%`, top: `${my}%` }}>
        <motion.div initial={{ scale: 0, opacity: 0 }} animate={step >= 1 ? { scale: 1, opacity: 1 } : {}} transition={{ type: 'spring', stiffness: 260, damping: 18 }} className="-translate-x-1/2 -translate-y-1/2">
          <span className="relative block h-4 w-4 rounded-full border-2 border-paper bg-signal">
            <span className="absolute inset-0 animate-ping rounded-full bg-signal/60" />
          </span>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: -8 }} animate={step >= 3 ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.5 }}
          className="absolute left-8 -top-80 w-56 border border-paper/25 bg-ink/70 p-3 backdrop-blur-[2px]">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
            <span className="flex items-center gap-1.5 text-signal"><i className="h-1.5 w-1.5 rounded-full bg-signal" />Live</span>
            <span className="text-paper/60">Trip active</span>
          </div>
          <div className="mt-2 font-display text-xl">Vehicle {config.vehicleId}</div>
          <dl className="mt-1 grid grid-cols-3 gap-2 font-mono text-[11px] text-paper/75">
            <div><dt className="text-paper/40">Status</dt><dd>Moving</dd></div>
            <div><dt className="text-paper/40">Speed</dt><dd>42 km/h</dd></div>
            <div><dt className="text-paper/40">ETA</dt><dd>14:20</dd></div>
          </dl>
        </motion.div>
      </div>
    </div>
  );
}
