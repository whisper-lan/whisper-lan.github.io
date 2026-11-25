'use client';
import type { Language } from '@/lib/i18n';
import type { ReleaseData } from '@/lib/release';
import { SiteFrame } from './site/SiteFrame';
import { Prologue } from './site/Prologue';
import { Chapters } from './site/Chapters';
import { Details } from './site/Details';
import { Security } from './site/Security';
import { Download, Steps } from './site/Download';
import { Faq, Finale } from './site/Closing';

export function HomePage({ initialLanguage = 'zh-CN', initialRelease = null }: { initialLanguage?: Language; initialRelease?: ReleaseData | null }) {
  return (
    <SiteFrame initialLanguage={initialLanguage} initialRelease={initialRelease} title={(t) => t.meta.title}>
      {(site) => {
        const { t, isZh, version, info, builds, detected, recommended, onDirectDownload } = site;
        const heroMeta = [version ? `v${version}` : null, t.hero.meta].filter(Boolean).join('  ·  ');
        return (
          <>
            <Prologue site={site} meta={heroMeta} />
            <Chapters t={t} />
            <Details t={t} />
            <Security t={t} />
            <Steps title={t.steps.title} items={t.steps.items} />
            <Download t={t} info={info} builds={builds} version={version} detected={detected} recommended={recommended} onDownload={onDirectDownload} />
            <Faq t={t} isZh={isZh} />
            <Finale site={site} />
          </>
        );
      }}
    </SiteFrame>
  );
}

export default function Home() {
  return <HomePage />;
}
