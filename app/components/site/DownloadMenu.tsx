'use client';
import type { Site } from './SiteFrame';
import { PLATFORM_LABEL, type BuildOption } from '@/lib/downloads';
import type { PlatformType } from '@/lib/release';
import { Icon } from './primitives';

type Platform = Exclude<PlatformType, 'unknown'>;

function buildListFor(platform: Platform, site: Site): BuildOption[] {
  const options = site.builds[platform] ?? [];
  if (options.length) return options;
  const fallback = site.info[platform];
  if (!fallback.url) return [];
  return [
    {
      key: platform,
      label: platform === 'windows' ? site.t.download.builds.windows : PLATFORM_LABEL[platform],
      ...fallback,
    },
  ];
}

/**
 * Alternate direct-download link(s) for the current platform when the primary
 * pill already targets the detected build (e.g., showing "Intel" quietly below
 * the Apple Silicon macOS button, or "Universal" below Android ARM64).
 */
export function AlternateBuildLinks({ site }: { site: Site }) {
  const { detected, cta, builds, onDirectDownload, isZh } = site;
  if (!cta.direct || detected === 'unknown' || detected === 'ios') return null;
  const list = builds[detected] ?? [];
  const alts = list.filter((b) => b.url !== cta.href);
  if (alts.length === 0) return null;

  // On Android, surface only the Universal fallback beside ARM64 to keep the line calm.
  const shown = detected === 'android' ? alts.filter((b) => b.key === 'androidUniversal') : alts;
  if (shown.length === 0) return null;

  return (
    <>
      {shown.map((build) => (
        <span key={build.url} className="inline-flex items-center">
          <span aria-hidden="true" className="mx-2 opacity-50">
            ·
          </span>
          <a
            href={build.url}
            onClick={onDirectDownload}
            className="text-muted underline decoration-hair-2 underline-offset-4 transition-colors hover:text-accent hover:decoration-current"
          >
            {isZh ? `${build.label}版` : build.label}
          </a>
        </span>
      ))}
    </>
  );
}

/**
 * Primary download CTA — zero popovers, zero split-button clutter:
 * - Known single target (Apple Silicon/Intel Mac, Windows, Android): one pure
 *   Apple-blue pill that downloads in a single click.
 * - Multi-variant platform whose exact build can't be guessed (Safari Mac,
 *   Linux): clean inline choices right in place, never guessing and never
 *   opening an awkward floating dropdown over the hero.
 * - Unknown / iOS: transitions smoothly to `#download`.
 */
export function PrimaryDownloadButton({ site }: { site: Site; align?: 'start' | 'center' | 'end' }) {
  const { home, cta, detected, onDirectDownload, isZh } = site;

  if (cta.direct) {
    return (
      <a href={cta.href} onClick={onDirectDownload} className="btn btn-primary h-11 px-6 text-[0.9375rem]">
        <Icon name="download" className="h-[16px] w-[16px]" strokeWidth={2} />
        <span>{cta.label}</span>
      </a>
    );
  }

  // Safari Mac (arch unknown) or Linux (distro unknown): clean inline direct choices
  const currentPlatform: Platform | null = detected === 'mac' || detected === 'linux' ? detected : null;
  const list = currentPlatform ? buildListFor(currentPlatform, site) : [];

  if (currentPlatform && list.length > 0) {
    const [first, ...rest] = list;
    return (
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
        <a href={first.url} onClick={onDirectDownload} className="btn btn-primary h-11 px-6 text-[0.9375rem]">
          <Icon name="download" className="h-[16px] w-[16px]" strokeWidth={2} />
          <span>{currentPlatform === 'mac' ? `${PLATFORM_LABEL.mac} · ${first.label}` : `Linux · ${first.label}`}</span>
        </a>
        <div className="flex items-center gap-4 text-[0.9375rem]">
          {rest.map((build) => (
            <a
              key={build.url}
              href={build.url}
              onClick={onDirectDownload}
              className="inline-flex items-center gap-1 font-medium text-accent transition-opacity hover:opacity-80"
            >
              <span>{currentPlatform === 'mac' && isZh ? `${build.label}版` : build.label}</span>
              <Icon name="download" className="h-3.5 w-3.5 opacity-80" strokeWidth={2} />
            </a>
          ))}
        </div>
      </div>
    );
  }

  return (
    <a href={`${home}#download`} className="btn btn-primary h-11 px-6 text-[0.9375rem]">
      <Icon name="download" className="h-[16px] w-[16px]" strokeWidth={2} />
      <span>{cta.label}</span>
    </a>
  );
}
