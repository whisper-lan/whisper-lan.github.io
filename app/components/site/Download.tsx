'use client';
import type { Messages } from '@/lib/i18n';
import type { BuildOption } from '@/lib/downloads';
import { PLATFORM_LABEL } from '@/lib/downloads';
import type { DownloadInfo, PlatformType } from '@/lib/release';
import { Icon, PlatformMark, Reveal } from './primitives';
import { GITHUB } from './links';

type Platform = Exclude<PlatformType, 'unknown'>;
const ORDER: Platform[] = ['mac', 'windows', 'linux', 'android', 'ios'];

export function Steps({ title, items }: { title: string; items: { title: string; desc: string }[] }) {
  return (
    <section className="py-16 sm:py-32">
      <div className="shell">
        <Reveal>
          <h2 className="display text-ink" style={{ fontSize: 'clamp(26px, 4vw, 52px)' }}>
            {title}
          </h2>
        </Reveal>
        {/* phones: a short timeline on a rail; wider screens: three columns */}
        <ol className="mt-8 sm:mt-14 sm:grid sm:grid-cols-3 sm:gap-8">
          {items.map((step, i) => (
            <Reveal as="li" key={step.title} delay={i * 0.08} className="group relative flex gap-4 sm:block">
              <span className="flex flex-col items-center sm:hidden">
                <span className="mono grid h-8 w-8 shrink-0 place-items-center rounded-full border border-hair bg-surface text-[12px] text-ink-2">{i + 1}</span>
                {i < items.length - 1 && <span className="w-px flex-1" style={{ background: 'linear-gradient(var(--ring-b), var(--hair))' }} />}
              </span>
              <div className="pb-7 pt-1 group-last:pb-0 sm:pb-0 sm:pt-0">
                <span className="mono hidden text-[13px] text-faint sm:block">{String(i + 1).padStart(2, '0')}</span>
                <span className="mt-4 hidden h-px w-full sm:block" style={{ background: 'linear-gradient(90deg, var(--ring-a), var(--ring-c) 30%, var(--hair) 30%)' }} />
                <h3 className="display text-[19px] text-ink sm:mt-6 sm:text-[32px]">{step.title}</h3>
                <p className="mt-1 max-w-[22rem] text-[14px] leading-[1.65] text-muted sm:mt-3 sm:text-[15px] sm:leading-[1.7]">{step.desc}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function buildList(platform: Platform, info: DownloadInfo, builds: Partial<Record<PlatformType, BuildOption[]>>, t: Messages) {
  const options = builds[platform] ?? [];
  if (options.length) return options;
  return info[platform].url ? [{ label: platform === 'windows' ? t.download.builds.windows : PLATFORM_LABEL[platform], size: info[platform].size, url: info[platform].url }] : [];
}

function DownloadPill({
  build,
  primary,
  large = false,
  onClick,
}: {
  build: { label: string; size: string; url: string };
  primary: boolean;
  large?: boolean;
  onClick: () => void;
}) {
  return (
    <a
      href={build.url}
      onClick={onClick}
      className={`group inline-flex items-center justify-between gap-3 rounded-full font-medium transition-all duration-150 active:scale-[0.98] ${
        large ? 'h-11 px-5 text-[14px]' : 'h-9 px-4 text-[13px]'
      } ${
        primary
          ? 'bg-accent text-accent-ink shadow-[0_1px_2px_rgba(0,0,0,0.08),0_8px_20px_-8px_color-mix(in_srgb,var(--accent)_52%,transparent)] hover:bg-[var(--accent-hover)]'
          : 'border border-hair bg-surface-2/80 text-ink hover:border-[var(--hair-2)] hover:bg-surface-2'
      }`}
    >
      <span className="flex items-center gap-2 whitespace-nowrap">
        <Icon name="download" className={large ? 'h-4 w-4' : 'h-3.5 w-3.5'} strokeWidth={2} />
        <span>{build.label}</span>
      </span>
      <span className={`mono text-[11.5px] font-normal ${primary ? 'opacity-80' : 'text-faint'}`}>{build.size}</span>
    </a>
  );
}

function PlatformActions({
  t,
  platform,
  list,
  recommended,
  large = false,
  onDownload,
}: {
  t: Messages;
  platform: Platform;
  list: { label: string; size: string; url: string }[];
  recommended: string | null;
  large?: boolean;
  onDownload: () => void;
}) {
  const d = t.download;
  if (list.length > 0) {
    return (
      <div className="flex flex-wrap gap-2.5">
        {list.map((build) => (
          <DownloadPill
            key={build.url}
            build={build}
            primary={build.url === recommended}
            large={large}
            onClick={onDownload}
          />
        ))}
      </div>
    );
  }
  if (platform === 'ios') {
    return (
      <a
        href={GITHUB.releases}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 rounded-full border border-hair bg-surface-2/80 font-medium text-ink transition-colors hover:border-[var(--hair-2)] hover:bg-surface-2 ${
          large ? 'h-11 px-5 text-[14px]' : 'h-9 px-4 text-[13px]'
        }`}
      >
        <span>{d.getIpa}</span>
        <Icon name="arrowUpRight" className="h-3.5 w-3.5 text-muted" />
      </a>
    );
  }
  return (
    <span className="inline-flex h-9 items-center rounded-full border border-dashed border-hair px-4 text-[13px] text-faint">
      {d.unavailable}
    </span>
  );
}

/**
 * Spotlight card for the visitor's own platform — generous Apple hardware
 * presentation with calm ambient light and prominent download actions.
 */
function FeaturedCard({
  t,
  platform,
  isDetected,
  list,
  recommended,
  onDownload,
}: {
  t: Messages;
  platform: Platform;
  isDetected: boolean;
  list: { label: string; size: string; url: string }[];
  recommended: string | null;
  onDownload: () => void;
}) {
  const d = t.download;
  return (
    <Reveal className="card relative overflow-hidden p-6 sm:p-9 lg:p-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 90% at 92% 0%, color-mix(in srgb, var(--ring-a) 9%, transparent), transparent 72%), radial-gradient(45% 80% at 100% 100%, color-mix(in srgb, var(--ring-b) 7%, transparent), transparent 70%)',
        }}
      />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
        <div className="flex items-start gap-4 sm:gap-5">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[16px] border border-hair bg-surface-2 text-ink shadow-[0_1px_0_rgba(255,255,255,0.5)_inset]">
            <PlatformMark platform={platform} className="h-7 w-7" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <h3 className="display text-[24px] text-ink sm:text-[28px]">{PLATFORM_LABEL[platform]}</h3>
              {isDetected && (
                <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11.5px] font-medium text-accent">
                  {d.detected}
                </span>
              )}
              {platform === 'ios' && (
                <span className="rounded-full border border-hair px-2.5 py-0.5 text-[11.5px] font-medium text-muted">
                  {d.experimental}
                </span>
              )}
            </div>
            <p className="mt-1 text-[13.5px] text-muted">{d.platforms[platform].req}</p>
            <p className="mt-2.5 max-w-[34rem] text-[14px] leading-[1.65] text-ink-2">{d.platforms[platform].note}</p>
          </div>
        </div>

        <div className="shrink-0 pl-0 sm:pl-[76px] lg:pl-0">
          <PlatformActions
            t={t}
            platform={platform}
            list={list}
            recommended={recommended}
            large
            onDownload={onDownload}
          />
        </div>
      </div>
    </Reveal>
  );
}

/**
 * Gallery card for each remaining platform — balanced 2x2 Apple Bento feel.
 */
function PlatformCard({
  t,
  platform,
  list,
  recommended,
  delay,
  onDownload,
}: {
  t: Messages;
  platform: Platform;
  list: { label: string; size: string; url: string }[];
  recommended: string | null;
  delay: number;
  onDownload: () => void;
}) {
  const d = t.download;
  const muted = platform === 'ios';
  return (
    <Reveal
      delay={delay}
      className={`card flex flex-col justify-between p-6 sm:p-7 ${muted ? 'bg-surface/65' : ''}`}
    >
      <div>
        <div className="flex items-center gap-3.5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[13px] border border-hair bg-surface-2 text-ink">
            <PlatformMark platform={platform} className="h-[21px] w-[21px]" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-[18px] font-semibold tracking-[-0.015em] text-ink">{PLATFORM_LABEL[platform]}</h3>
              {muted && (
                <span className="rounded-full border border-hair px-2 py-0.5 text-[11px] font-medium text-muted">
                  {d.experimental}
                </span>
              )}
            </div>
            <p className="text-[12.5px] text-faint">{d.platforms[platform].req}</p>
          </div>
        </div>
        <p className="mt-4 text-[13.5px] leading-[1.65] text-muted">{d.platforms[platform].note}</p>
      </div>

      <div className="mt-6 pt-1">
        <PlatformActions
          t={t}
          platform={platform}
          list={list}
          recommended={recommended}
          onDownload={onDownload}
        />
      </div>
    </Reveal>
  );
}

export function Download({
  t,
  info,
  builds,
  version,
  detected,
  recommended,
  onDownload,
}: {
  t: Messages;
  info: DownloadInfo;
  builds: Partial<Record<PlatformType, BuildOption[]>>;
  version: string | null;
  detected: PlatformType;
  recommended: string | null;
  onDownload: () => void;
}) {
  const d = t.download;
  const featured: Platform = detected === 'unknown' ? 'mac' : detected;
  const others = ORDER.filter((p) => p !== featured);

  return (
    <section id="download" className="relative scroll-mt-16 pb-16 pt-4 sm:pb-32 sm:pt-8">
      <div className="shell">
        <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <div>
            <h2 className="display text-ink" style={{ fontSize: 'clamp(30px, 5vw, 64px)' }}>
              {d.title}
            </h2>
            <p className="mt-3 text-[15px] text-muted sm:mt-4 sm:text-[17px]">{d.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px]">
            {version && (
              <span className="chip">
                <span className="text-muted">{d.version}</span>
                <span className="mono font-medium text-ink">v{version}</span>
              </span>
            )}
            <a href={GITHUB.releases} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
              {d.changelog}
              <Icon name="arrowUpRight" className="h-3.5 w-3.5" />
            </a>
          </div>
        </Reveal>

        <div className="mt-8 space-y-4 sm:mt-12 sm:space-y-5">
          <FeaturedCard
            t={t}
            platform={featured}
            isDetected={detected === featured}
            list={buildList(featured, info, builds, t)}
            recommended={recommended}
            onDownload={onDownload}
          />

          <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
            {others.map((platform, i) => (
              <PlatformCard
                key={platform}
                t={t}
                platform={platform}
                list={buildList(platform, info, builds, t)}
                recommended={recommended}
                delay={i * 0.04}
                onDownload={onDownload}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
