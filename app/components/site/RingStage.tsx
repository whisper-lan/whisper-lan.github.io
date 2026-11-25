'use client';
import { useEffect, useId, useRef } from 'react';
import { animate, motion, useInView, useMotionValue, useTransform } from 'framer-motion';
import { useReducedMotion } from './primitives';

// The hero's optical signature: one pure, serene local-network ring echoing
// the app icon — soft breathing glow, delicate inner orbit, gentle ripples,
// and an unbroken luminous pulse travelling around the circumference.

const R = 428; // balanced ring radius inside the -500..500 viewBox
const VIEW = '-500 -500 1000 1000';
const ARC_LENGTH = 54; // degrees of the luminous comet tail
const ORBIT_DURATION = 11; // seconds per full revolution

const rad = (deg: number) => (deg * Math.PI) / 180;
const point = (deg: number, r = R) => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))] as const;

function RingGradient({ id }: { id: string }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="-380" y1="-420" x2="380" y2="420">
      <stop offset="0" stopColor="var(--ring-a)" />
      <stop offset="0.5" stopColor="var(--ring-b)" />
      <stop offset="1" stopColor="var(--ring-c)" />
    </linearGradient>
  );
}

function taper(tip: number, head: number, width: number) {
  const n = 26;
  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const a = tip + (head - tip) * u;
    const w = width * Math.pow(u, 0.78);
    const [ox, oy] = point(a, R + w);
    const [ix, iy] = point(a, R - w);
    outer.push(`${ox.toFixed(1)} ${oy.toFixed(1)}`);
    inner.unshift(`${ix.toFixed(1)} ${iy.toFixed(1)}`);
  }
  return `M ${outer.join(' L ')} L ${inner.join(' L ')} Z`;
}

function OrbitComet({ running }: { running: boolean }) {
  const uid = useId().replace(/:/g, '');
  const angle = useMotionValue(215);

  useEffect(() => {
    if (!running) return;
    const start = angle.get();
    const controls = animate(angle, start + 360, {
      duration: ORBIT_DURATION,
      ease: 'linear',
      repeat: Infinity,
    });
    return () => controls.stop();
  }, [running, angle]);

  const body = useTransform(angle, (a) => taper(a - ARC_LENGTH, a, 2.3));
  const halo = useTransform(angle, (a) => taper(a - ARC_LENGTH * 1.15, a, 9));
  const cx = useTransform(angle, (a) => point(a)[0]);
  const cy = useTransform(angle, (a) => point(a)[1]);
  const tx = useTransform(angle, (a) => point(a - ARC_LENGTH)[0]);
  const ty = useTransform(angle, (a) => point(a - ARC_LENGTH)[1]);

  return (
    <g opacity={running ? 1 : 0}>
      <defs>
        <motion.linearGradient id={`ct-${uid}`} gradientUnits="userSpaceOnUse" x1={tx} y1={ty} x2={cx} y2={cy}>
          <stop offset="0" stopColor="var(--comet)" stopOpacity="0" />
          <stop offset="0.55" stopColor="var(--comet)" stopOpacity="0.3" />
          <stop offset="1" stopColor="var(--comet)" stopOpacity="0.95" />
        </motion.linearGradient>
        <radialGradient id={`ch-${uid}`}>
          <stop offset="0" stopColor="var(--comet)" stopOpacity="0.34" />
          <stop offset="0.45" stopColor="var(--comet)" stopOpacity="0.1" />
          <stop offset="1" stopColor="var(--comet)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <motion.path d={halo} fill={`url(#ct-${uid})`} opacity={0.14} />
      <motion.path d={body} fill={`url(#ct-${uid})`} />
      <motion.circle cx={cx} cy={cy} r={24} fill={`url(#ch-${uid})`} />
      <motion.circle cx={cx} cy={cy} r={4.5} fill="var(--comet-core)" stroke="var(--comet)" strokeWidth={1.9} />
    </g>
  );
}

export function RingStage({
  className = '',
  paused = false,
}: {
  className?: string;
  paused?: boolean;
}) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-10% 0px' });
  const running = !reduce && inView && !paused;
  const layer = 'pointer-events-none absolute inset-0 h-full w-full overflow-visible';

  return (
    <div ref={ref} className={`relative ${className}`} aria-hidden="true">
      {/* Ambient optical glow */}
      <div className="breathe absolute inset-0">
        <svg viewBox={VIEW} className={layer}>
          <defs>
            <RingGradient id={`glow-g-${uid}`} />
            <filter id={`glow-f-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
          </defs>
          <circle
            r={R}
            fill="var(--ring-b)"
            fillOpacity="0.028"
            stroke={`url(#glow-g-${uid})`}
            strokeWidth="11"
            filter={`url(#glow-f-${uid})`}
          />
        </svg>
      </div>

      {/* Whisper-fine inner dashed orbit */}
      <div className={`absolute inset-0 ${reduce ? '' : 'animate-[spin_140s_linear_infinite]'}`}>
        <svg viewBox={VIEW} className={layer}>
          <circle r={R * 0.82} fill="none" stroke="var(--hair-2)" strokeWidth="1" strokeDasharray="1.5 10" opacity="0.65" />
        </svg>
      </div>

      {/* Gentle outward ripples */}
      {!reduce &&
        [0, 3.75].map((delay) => (
          <div key={delay} className="ripple absolute inset-0" style={{ animationDelay: `-${delay}s` }}>
            <svg viewBox={VIEW} className={layer}>
              <defs>
                <RingGradient id={`rip-${uid}-${delay}`} />
              </defs>
              <circle r={R} fill="none" stroke={`url(#rip-${uid}-${delay})`} strokeWidth="1.1" />
            </svg>
          </div>
        ))}

      {/* Single pure gradient ring + luminous comet */}
      <svg viewBox={VIEW} className={layer}>
        <defs>
          <RingGradient id={`ring-${uid}`} />
        </defs>
        <circle r={R} fill="none" stroke={`url(#ring-${uid})`} strokeWidth="1.8" />
        {!reduce && <OrbitComet running={running} />}
      </svg>
    </div>
  );
}
