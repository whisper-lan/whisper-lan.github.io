'use client';
import { memo, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { easeIn, motion, useMotionValueEvent, useTransform, type MotionValue } from 'framer-motion';
import type { Messages } from '@/lib/i18n';
import type { Site } from './SiteFrame';
import { AlternateBuildLinks, PrimaryDownloadButton } from './DownloadMenu';
import { EASE_OUT, useReducedMotion, useScrollProgress } from './primitives';
import { RingStage } from './RingStage';
import { useSnapShots } from './scroll';

// Chinese reveals character by character but wraps only between clauses;
// other languages reveal and wrap by word.
function clauses(text: string, cjk: boolean): string[][] {
  if (!cjk) return text.split(/\s+/).filter(Boolean).map((word) => [word]);
  const groups: string[][] = [[]];
  let prev = '';
  for (const ch of Array.from(text)) {
    groups[groups.length - 1].push(ch);
    if (/[，。、；：！？]/.test(ch) || (ch === '—' && prev === '—')) groups.push([]);
    prev = ch;
  }
  return groups.filter((g) => g.length);
}

function Token({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const y = useTransform(progress, range, ['0.12em', '0em']);
  return (
    <motion.span className="inline-block" style={{ opacity, y }}>
      {children}
    </motion.span>
  );
}

const WAVE = 6;

const ManifestoText = memo(function ManifestoText({ t, isZh, progress }: { t: Messages; isZh: boolean; progress?: MotionValue<number> }) {
  const lines = t.manifesto.body.split('\n').map((line) => clauses(line, isZh));
  const total = lines.flat().reduce((n, g) => n + g.length, 0);
  const span = 1 / (total + WAVE);
  let index = 0;
  return (
    <div className="mx-auto max-w-[1160px] text-center">
      <p className="display text-ink" style={{ fontSize: isZh ? 'clamp(22px, 3.2vw, 46px)' : 'clamp(20px, 2.7vw, 38px)', lineHeight: isZh ? 1.7 : 1.4, fontWeight: 500 }}>
        {lines.map((groups, l) => (
          <span key={l} className={groups.length ? 'block [text-wrap:balance]' : 'block h-[0.8em]'}>
            {groups.map((group, g) => (
              <span key={g} className={isZh ? 'inline-block' : 'inline-block pr-[0.28em]'}>
                {group.map((token) => {
                  const i = index++;
                  return progress ? (
                    <Token key={i} progress={progress} range={[i * span, (i + WAVE) * span]}>
                      {token}
                    </Token>
                  ) : (
                    <span key={i}>{token}</span>
                  );
                })}
              </span>
            ))}
          </span>
        ))}
      </p>
    </div>
  );
});

const HeroCopy = memo(function HeroCopy({
  site,
  meta,
  parts = 'all',
}: {
  site: Site;
  meta: string;
  parts?: 'all' | 'title' | 'body';
}) {
  const { t, cta } = site;

  const eyebrow = (
    <p
      className="rise mb-3 text-[12.5px] font-medium tracking-[0.04em] text-muted md:mb-4 md:text-[13.5px]"
      style={{ animationDelay: '0.04s' }}
    >
      {t.hero.eyebrow}
    </p>
  );

  const title = (
    <h1 className="rise display text-ink" style={{ fontSize: 'var(--hero-h1)', animationDelay: '0.1s' }}>
      <span className="block">{t.hero.title[0]}</span>
      <span className="block" style={{ color: 'var(--title-2)' }}>
        {t.hero.title[1]}
      </span>
    </h1>
  );

  if (parts === 'title') {
    return (
      <div className="flex flex-col items-center text-center">
        {eyebrow}
        {title}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center">
      {parts === 'all' && eyebrow}
      {parts === 'all' && title}

      <p
        className={`rise ${parts === 'all' ? 'mt-5 md:mt-6' : ''} break-keep text-muted [text-wrap:balance]`}
        style={{ fontSize: 'var(--hero-lead)', lineHeight: 1.65, maxWidth: 'var(--hero-copy)', animationDelay: '0.24s' }}
      >
        {t.hero.lead.map((line, i) => (
          <span key={line} className="md:block">
            {i > 0 && !/[\u3000-\u9fff]/.test(line) && ' '}
            {line}
          </span>
        ))}
      </p>

      <div className="rise mt-7 flex items-center justify-center md:mt-9" style={{ animationDelay: '0.34s' }}>
        <PrimaryDownloadButton site={site} />
      </div>

      <p className="rise mt-5 flex flex-wrap items-center justify-center text-[12.5px] text-faint" style={{ animationDelay: '0.44s' }}>
        {cta.archLabel && <span>{cta.archLabel}</span>}
        <AlternateBuildLinks site={site} />
        {(cta.archLabel || (cta.direct && cta.hasAlternatives)) && (
          <span aria-hidden="true" className="mx-2 opacity-50">
            ·
          </span>
        )}
        <span className="mono tracking-wide">{meta}</span>
      </p>
    </div>
  );
});

// where the opening shot comes to rest: the manifesto fully lit
export const OPENING_REST = 0.88;
const REST = OPENING_REST;

// Generous ring proportions with clean breathing room inside the viewport
const STAGE_VARS = { '--stage': 'min(clamp(800px, 91vh, 1000px), calc(100vw - 48px))' } as CSSProperties;

export function Prologue({ site, meta }: { site: Site; meta: string }) {
  const { t, isZh } = site;
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const p = useScrollProgress(ref, ['start start', 'end end']);
  useSnapShots(ref, [[0, REST]], !reduce);

  const copyOpacity = useTransform(p, [0, 0.12], [1, 0]);
  const copyY = useTransform(p, [0, 0.16], [0, -84]);
  const ringScale = useTransform(p, [0, 0.34], [1, 3.1], { ease: easeIn });
  const ringOpacity = useTransform(p, [0.2, 0.33], [1, 0]);
  const slot = useRef<HTMLDivElement>(null);
  const shift = useRef(0);
  const ringY = useTransform(p, (v) => Math.min(1, v / 0.24) * shift.current);
  const roomLight = useTransform(p, [0.08, 0.34, 0.9, 1], [0, 1, 1, 0]);
  const ambientLight = useTransform(p, [0.9, 1], [1, 0]);
  const manifestoOpacity = useTransform(p, [0.24, 0.36], [0, 1]);
  const manifestoScale = useTransform(p, [0.22, 0.42], [0.92, 1]);
  const reveal = useTransform(p, [0.32, REST - 0.01], [0, 1]);

  const range = useRef(2520);
  useLayoutEffect(() => {
    const measure = () => {
      if (ref.current) range.current = Math.max(1, ref.current.offsetHeight - window.innerHeight);
      const s = slot.current;
      if (s) shift.current = ((s.offsetParent as HTMLElement | null)?.clientHeight ?? window.innerHeight) / 2 - (s.offsetTop + s.offsetHeight / 2);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  const departure = useTransform(p, (v) => {
    const c = Math.min(0.1, 260 / range.current);
    const x = Math.max(0, v - (1 - c));
    return (-range.current * x * x) / (2 * c);
  });

  const [zoomed, setZoomed] = useState(false);
  useMotionValueEvent(p, 'change', (v) => setZoomed(v > 0.03));

  const ambient = (
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          'radial-gradient(60% 50% at 50% 46%, color-mix(in srgb, var(--ring-b) 8%, transparent), transparent 70%), radial-gradient(40% 30% at 20% 20%, color-mix(in srgb, var(--ring-a) 7%, transparent), transparent 70%), radial-gradient(40% 30% at 80% 85%, color-mix(in srgb, var(--ring-c) 5%, transparent), transparent 70%)',
      }}
    />
  );

  if (reduce) {
    return (
      <>
        <section id="top" className="hero relative overflow-hidden" style={STAGE_VARS}>
          {ambient}
          <div className="relative mx-auto flex max-w-[1360px] flex-col items-center px-5 pb-20 pt-28">
            <HeroCopy site={site} meta={meta} />
            <div className="relative mt-12 aspect-square w-full max-w-[460px]">
              <RingStage className="h-full w-full" />
            </div>
          </div>
        </section>
        <section className="shell py-28">
          <ManifestoText t={t} isZh={isZh} />
        </section>
      </>
    );
  }

  return (
    <section ref={ref} id="top" className="hero relative h-[340vh]" style={STAGE_VARS}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div className="absolute inset-0" style={{ opacity: ambientLight }}>
          {ambient}
        </motion.div>
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: roomLight,
            background:
              'radial-gradient(75% 70% at 50% 50%, color-mix(in srgb, var(--ring-b) 10%, transparent), transparent 80%), radial-gradient(50% 50% at 15% 85%, color-mix(in srgb, var(--ring-a) 7%, transparent), transparent 75%), radial-gradient(50% 50% at 85% 15%, color-mix(in srgb, var(--ring-c) 6%, transparent), transparent 75%)',
          }}
        />

        {/* Desktop */}
        <div className="hidden md:contents">
          <div className="pointer-events-none absolute left-1/2 top-[calc(50%+24px)] aspect-square w-[var(--stage)] -translate-x-1/2 -translate-y-1/2">
            <motion.div className="h-full w-full will-change-transform" style={{ scale: ringScale, opacity: ringOpacity }}>
              <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.4, ease: EASE_OUT }} className="h-full w-full">
                <RingStage className="h-full w-full" paused={zoomed} />
              </motion.div>
            </motion.div>
          </div>
          <motion.div className="absolute inset-0 flex items-center justify-center px-5 pt-14" style={{ opacity: copyOpacity, y: copyY }}>
            <HeroCopy site={site} meta={meta} />
          </motion.div>
        </div>

        {/* Mobile */}
        <div className="absolute inset-0 flex flex-col items-center justify-center px-5 pb-4 pt-16 md:hidden">
          <div ref={slot} className="relative aspect-square w-[min(86vw,380px)] shrink-0">
            <motion.div className="h-full w-full will-change-transform" style={{ scale: ringScale, opacity: ringOpacity, y: ringY }}>
              <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.4, ease: EASE_OUT }} className="h-full w-full">
                <RingStage className="h-full w-full" paused={zoomed} />
              </motion.div>
            </motion.div>
            <motion.div className="absolute inset-0 flex items-center justify-center px-[8%]" style={{ opacity: copyOpacity, y: copyY }}>
              <HeroCopy site={site} meta={meta} parts="title" />
            </motion.div>
          </div>
          <motion.div className="mt-6 w-full" style={{ opacity: copyOpacity, y: copyY }}>
            <HeroCopy site={site} meta={meta} parts="body" />
          </motion.div>
        </div>

        {/* Inside the ring */}
        <motion.div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6" style={{ opacity: manifestoOpacity, scale: manifestoScale, y: departure }}>
          <ManifestoText t={t} isZh={isZh} progress={reveal} />
        </motion.div>
      </div>
    </section>
  );
}
