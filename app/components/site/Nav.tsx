'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FEATURES, type FeatureKey } from '@/lib/features';
import type { Site } from './SiteFrame';
import { Icon, RingMark } from './primitives';
import { GITHUB } from './links';

const EASE = [0.22, 1, 0.36, 1] as const;

const CORE_KEYS: FeatureKey[] = ['fileTransfer', 'fileBrowser', 'windowFlow', 'keyboardMouse', 'audioSharing'];
const MORE_KEYS: FeatureKey[] = ['phoneControl', 'clipboardSync', 'notifications'];

const FEATURE_ICON: Record<FeatureKey, string> = {
  fileTransfer: 'folder',
  fileBrowser: 'desktop',
  windowFlow: 'window',
  keyboardMouse: 'keyboard',
  audioSharing: 'speaker',
  phoneControl: 'phone',
  clipboardSync: 'clipboard',
  notifications: 'bell',
};

const featureByKey = (key: FeatureKey) => FEATURES.find((f) => f.key === key)!;

type MenuProps = {
  site: Site;
  path: string;
  onEnter: () => void;
  onLeave: () => void;
  onPick: () => void;
};

/**
 * Apple-style editorial dropdown curtain: translucent frosted glass extending
 * cleanly from the navbar, softly blurring the page below, with balanced
 * typography-first columns and zero visual clutter.
 */
function Flyout({ site, path, onEnter, onLeave, onPick }: MenuProps) {
  const { t, home, isZh } = site;
  const guide = isZh ? GITHUB.guide.zh : GITHUB.guide.en;

  const quickLinks: { label: string; href: string; external?: boolean }[] = [
    { label: t.nav.quickLinks.overview, href: `${home}#features` },
    { label: t.nav.quickLinks.security, href: `${home}#security` },
    { label: t.nav.quickLinks.guide, href: guide, external: true },
    { label: t.nav.quickLinks.releases, href: GITHUB.releases, external: true },
    { label: t.nav.quickLinks.github, href: GITHUB.repo, external: true },
  ];

  return (
    <>
      {/* Soft blurred page curtain (Apple globalnav style) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.24, ease: EASE }}
        onPointerEnter={onLeave}
        onClick={onPick}
        className="fixed inset-x-0 bottom-0 top-14 hidden backdrop-blur-[8px] md:block"
        style={{ background: 'var(--scrim)' }}
      />

      <motion.div
        id="feature-menu"
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.22, ease: EASE }}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        className="absolute inset-x-0 top-full hidden border-b border-hair md:block"
        style={{
          backgroundColor: 'var(--nav-flyout)',
          boxShadow: 'var(--shadow-float)',
        }}
      >
        <div className="mx-auto max-w-[980px] px-8 pb-12 pt-9">
          <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,0.75fr)] gap-12">
            {/* Column 1: Core Experience — Apple pure typography, zero icon boxes */}
            <div>
              <p className="mb-4 text-[12px] font-normal tracking-[0.01em] text-faint">{t.nav.groups.core}</p>
              <ul className="space-y-3">
                {CORE_KEYS.map((key, i) => {
                  const f = featureByKey(key);
                  const copy = t.features.items[key];
                  const isCurrent = path === `/${f.slug}`;
                  return (
                    <motion.li
                      key={key}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.24, delay: 0.02 + i * 0.025, ease: EASE }}
                    >
                      <a
                        href={`${t.home}/${f.slug}`}
                        aria-current={isCurrent ? 'page' : undefined}
                        onClick={onPick}
                        className="group block"
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`text-[21px] font-semibold leading-[1.25] tracking-[-0.02em] transition-colors duration-150 ${
                              isCurrent ? 'text-accent' : 'text-ink group-hover:text-accent'
                            }`}
                          >
                            {copy.name}
                          </span>
                          {isCurrent && (
                            <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10.5px] font-medium text-accent">
                              {t.features.current}
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block text-[12.5px] text-muted">{copy.summary}</span>
                      </a>
                    </motion.li>
                  );
                })}
              </ul>
            </div>

            {/* Column 2: More Ways to Connect */}
            <div>
              <p className="mb-4 text-[12px] font-normal tracking-[0.01em] text-faint">{t.nav.groups.more}</p>
              <ul className="space-y-3.5">
                {MORE_KEYS.map((key, i) => {
                  const f = featureByKey(key);
                  const copy = t.features.items[key];
                  const isCurrent = path === `/${f.slug}`;
                  return (
                    <motion.li
                      key={key}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.24, delay: 0.05 + i * 0.025, ease: EASE }}
                    >
                      <a
                        href={`${t.home}/${f.slug}`}
                        aria-current={isCurrent ? 'page' : undefined}
                        onClick={onPick}
                        className="group block"
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`text-[15px] font-semibold leading-[1.3] tracking-[-0.01em] transition-colors duration-150 ${
                              isCurrent ? 'text-accent' : 'text-ink group-hover:text-accent'
                            }`}
                          >
                            {copy.name}
                          </span>
                          {isCurrent && (
                            <span className="rounded-full bg-accent-soft px-1.5 py-0.5 text-[10px] font-medium text-accent">
                              {t.features.current}
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block text-[12.5px] leading-[1.5] text-muted">{copy.summary}</span>
                      </a>
                    </motion.li>
                  );
                })}
              </ul>
            </div>

            {/* Column 3: Quick Links */}
            <div>
              <p className="mb-4 text-[12px] font-normal tracking-[0.01em] text-faint">{t.nav.groups.quick}</p>
              <ul className="space-y-2.5">
                {quickLinks.map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, delay: 0.08 + i * 0.02, ease: EASE }}
                  >
                    <a
                      href={item.href}
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noopener noreferrer' : undefined}
                      onClick={onPick}
                      className="group inline-flex items-center gap-1 text-[13.5px] font-medium text-ink-2 transition-colors hover:text-ink"
                    >
                      <span>{item.label}</span>
                      <Icon
                        name={item.external ? 'arrowUpRight' : 'arrowRight'}
                        className="h-3.5 w-3.5 text-faint transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink-2"
                      />
                    </a>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}

export function Nav({
  site,
  path,
  isDark,
  swapping,
  onToggleLanguage,
  onToggleTheme,
}: {
  site: Site;
  // the page below the language, "" on the home page
  path: string;
  isDark: boolean;
  swapping: boolean;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
}) {
  const { t, home, isZh } = site;
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(Boolean(path));
  const [overDark, setOverDark] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [pinned, setPinned] = useState(false);
  const header = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const showMenu = () => {
    window.clearTimeout(timer.current);
    setMenu(true);
  };
  const hideMenu = () => {
    window.clearTimeout(timer.current);
    if (pinned) return;
    timer.current = window.setTimeout(() => setMenu(false), 140);
  };
  const closeMenu = (restoreFocus = false) => {
    window.clearTimeout(timer.current);
    setMenu(false);
    setPinned(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setPastHero(Boolean(path) || y > window.innerHeight * 0.55);
      const sec = document.getElementById('security');
      if (sec) {
        const r = sec.getBoundingClientRect();
        const vh = window.innerHeight;
        // Match Security.tsx's exact full-screen dark dim window on desktop
        // (enter 0.7→0.4, leave 0.8→0.5) and section bounds on mobile.
        setOverDark(window.innerWidth >= 768 ? r.top <= vh * 0.55 && r.bottom >= vh * 0.65 : r.top <= 28 && r.bottom >= 80);
      } else {
        setOverDark(false);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [path]);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu(true);
    };
    const onDown = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) closeMenu(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [menu]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const links: [string, string][] = [
    [`${home}#security`, t.nav.security],
    [`${home}#download`, t.nav.download],
    [`${home}#faq`, t.nav.faq],
  ];

  const iconButton =
    'grid h-8 w-8 place-items-center rounded-full text-ink-2 transition-colors hover:bg-[var(--hair)] hover:text-ink active:scale-95';
  const label = `transition-opacity duration-200 ${swapping ? 'opacity-0' : 'opacity-100'}`;
  const darkSurface = overDark && !menu && !open;

  return (
    <header
      ref={header}
      onBlur={(e) => {
        if (menu && e.relatedTarget && !header.current?.contains(e.relatedTarget as Node)) {
          closeMenu(false);
        }
      }}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${darkSurface ? 'dark' : ''}`}
      style={{ backgroundColor: menu || open ? 'var(--nav-flyout)' : 'transparent' }}
    >
      {/* Seamless atmospheric top-edge feather when scrolled: melts the navbar
          into the page below with zero hard horizontal dividing line. */}
      <div
        aria-hidden="true"
        className={`nav-feather pointer-events-none fixed inset-x-0 top-0 -z-10 h-[78px] transition-opacity duration-300 ${
          scrolled && !menu && !open ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div className="shell-wide flex h-14 items-center justify-between">
        <a href={home || '#top'} className="flex items-center gap-2.5" aria-label={t.a11y.home}>
          <RingMark className="h-[20px] w-[20px]" strokeWidth={3} />
          <span className="text-[16px] font-semibold tracking-[-0.02em] text-ink">Whisper</span>
        </a>

        <nav className={`absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex ${label}`} aria-label="Primary">
          <button
            ref={triggerRef}
            type="button"
            onClick={() => {
              if (menu && pinned) {
                closeMenu(false);
              } else {
                setPinned(true);
                showMenu();
              }
            }}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch' && window.matchMedia('(hover: hover)').matches) {
                showMenu();
              }
            }}
            onPointerLeave={hideMenu}
            aria-expanded={menu}
            aria-controls="feature-menu"
            className={`flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors hover:text-ink ${
              menu ? 'text-ink' : 'text-ink-2'
            }`}
          >
            {t.nav.features}
            <Icon
              name="chevronDown"
              className={`h-3 w-3 opacity-70 transition-transform duration-200 ${menu ? 'rotate-180' : ''}`}
              strokeWidth={2.2}
            />
          </button>
          {links.map(([href, text]) => (
            <a
              key={href}
              href={href}
              onPointerEnter={() => closeMenu(false)}
              className="rounded-full px-3.5 py-1.5 text-[13.5px] font-medium text-ink-2 transition-colors hover:text-ink"
            >
              {text}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <a href={GITHUB.repo} target="_blank" rel="noopener noreferrer" className={`${iconButton} hidden sm:grid`} aria-label={t.a11y.github}>
            <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" fill="currentColor" aria-hidden="true">
              <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
            </svg>
          </a>
          <button type="button" onClick={onToggleLanguage} className={`${iconButton} text-[12.5px] font-medium`} aria-label={t.a11y.language}>
            <span className={label}>{isZh ? 'EN' : '中'}</span>
          </button>
          <button type="button" onClick={onToggleTheme} className={iconButton} aria-label={t.a11y.theme} aria-pressed={isDark}>
            <Icon name={isDark ? 'sun' : 'moon'} className="h-[17px] w-[17px]" />
          </button>
          <a
            href={`${home}#download`}
            onClick={() => closeMenu(false)}
            tabIndex={pastHero ? 0 : -1}
            aria-hidden={!pastHero}
            className={`btn btn-primary hidden h-8 text-[13px] transition-all duration-300 md:inline-flex ${
              pastHero
                ? 'ml-1.5 max-w-[120px] px-4 opacity-100'
                : 'pointer-events-none ml-0 max-w-0 overflow-hidden px-0 opacity-0'
            }`}
          >
            <span className={label}>{t.nav.getApp}</span>
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={`${iconButton} md:hidden`}
            aria-label={open ? t.a11y.close : t.a11y.menu}
            aria-expanded={open}
          >
            <Icon name={open ? 'close' : 'menu'} className="h-5 w-5" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menu && (
          <Flyout
            site={site}
            path={path}
            onEnter={showMenu}
            onLeave={hideMenu}
            onPick={() => closeMenu(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="overflow-hidden border-t border-hair md:hidden"
          >
            <div className="shell-wide flex max-h-[calc(100dvh-3.5rem)] flex-col overflow-y-auto pb-6 pt-3">
              <p className="py-1.5 text-[11.5px] font-medium text-faint">{t.nav.groups.core}</p>
              <div className="space-y-0.5 border-b border-hair pb-3">
                {CORE_KEYS.map((key) => {
                  const f = featureByKey(key);
                  const copy = t.features.items[key];
                  return (
                    <a
                      key={key}
                      href={`${t.home}/${f.slug}`}
                      aria-current={path === `/${f.slug}` ? 'page' : undefined}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-[10px] py-2"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] border border-hair bg-surface text-ink-2">
                        <Icon name={FEATURE_ICON[key]} className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1 leading-tight">
                        <span className="block text-[15.5px] font-medium text-ink">{copy.name}</span>
                        <span className="mt-0.5 block truncate text-[12px] text-muted">{copy.summary}</span>
                      </span>
                    </a>
                  );
                })}
              </div>

              <p className="pb-1 pt-3 text-[11.5px] font-medium text-faint">{t.nav.groups.more}</p>
              <div className="space-y-0.5 border-b border-hair pb-3">
                {MORE_KEYS.map((key) => {
                  const f = featureByKey(key);
                  const copy = t.features.items[key];
                  return (
                    <a
                      key={key}
                      href={`${t.home}/${f.slug}`}
                      aria-current={path === `/${f.slug}` ? 'page' : undefined}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-[10px] py-2"
                    >
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[8px] border border-hair bg-surface text-muted">
                        <Icon name={FEATURE_ICON[key]} className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0 flex-1 leading-tight">
                        <span className="block text-[14.5px] font-medium text-ink">{copy.name}</span>
                        <span className="mt-0.5 block truncate text-[12px] text-muted">{copy.summary}</span>
                      </span>
                    </a>
                  );
                })}
              </div>

              {links.map(([href, text]) => (
                <a key={href} href={href} onClick={() => setOpen(false)} className="border-b border-hair py-3 text-[15.5px] font-medium text-ink">
                  {text}
                </a>
              ))}
              <a href={GITHUB.repo} target="_blank" rel="noopener noreferrer" className="py-3 text-[15.5px] font-medium text-ink">
                GitHub
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
