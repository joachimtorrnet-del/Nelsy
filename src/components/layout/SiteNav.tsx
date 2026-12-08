import { useState, useRef, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { trackSeoCTAClicked } from '@/lib/analytics';
import { ArrowRight, ChevronDown, Plus } from 'lucide-react';
import { NAV_AUDIENCES, NAV_CTA, NAV_MENU_FEATURE_COLUMNS, NAV_USE_CASE_GOALS, NAV_USE_CASE_MORE, featureRoute } from '@/lib/navData';
import { SITE_COPY } from '@/i18n/site';
import type { SiteCopy } from '@/i18n/site';
import { localeOfPath, localizePath, stripLocale } from '@/i18n/locales';

const PINK = '#F52B8C';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F52B8C]';

// Desktop nav link: 15px text in a 40px-high target.
const NAV_LINK = 'flex h-10 items-center whitespace-nowrap rounded-full px-2.5 xl:px-3.5 text-[15px] font-medium transition-colors duration-150';

const PANEL_SHADOW = '0 1px 2px rgba(0,0,0,0.04), 0 12px 32px rgba(0,0,0,0.12)';

const matches = (pathname: string, route: string) => pathname === route || pathname.startsWith(route + '/');

type Menu = SiteCopy['nav']['menu'];

// ─── Menu contents (shared by the desktop panels and the mobile accordions) ───

/** Icon tile + title + one line: the same row in every menu, so each link says what it does. */
function MenuRow({ to, icon: Icon, title, desc, onPick, current }: { to: string; icon: React.ComponentType<{ className?: string; style?: React.CSSProperties; 'aria-hidden'?: boolean }>; title: string; desc: string; onPick: () => void; current: boolean }) {
  return (
    <Link
      to={to}
      onClick={onPick}
      aria-current={current ? 'page' : undefined}
      className={`group flex min-h-[44px] items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-[#FFF0F7] ${FOCUS}`}
    >
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFE9F3]">
        <Icon className="h-[18px] w-[18px]" style={{ color: PINK }} aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-[14px] font-semibold leading-snug text-gray-900">{title}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-gray-500">{desc}</span>
      </span>
    </Link>
  );
}

function FeaturesContent({ m, page, onPick, columns }: { m: Menu; page: string; onPick: () => void; columns: boolean }) {
  return (
    <div className={columns ? 'grid grid-cols-3 gap-x-2' : 'space-y-4'}>
      {NAV_MENU_FEATURE_COLUMNS.map((col, i) => (
        <div key={m.groups[i]}>
          <p className="px-3 pb-1 pt-1 text-[12px] font-bold uppercase tracking-wide text-gray-400">{m.groups[i]}</p>
          <ul>
            {col.map((f) => {
              const [title, desc] = m.items[f.slug];
              const to = featureRoute(f.slug);
              return (
                <li key={f.slug}>
                  <MenuRow to={to} icon={f.icon} title={title} desc={desc} onPick={onPick} current={page === to} />
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

function UseCasesContent({ t, page, onPick, columns }: { t: SiteCopy['nav']; page: string; onPick: () => void; columns: boolean }) {
  const m = t.menu;
  const small = (to: string, label: string) => (
    <li key={to}>
      <Link
        to={to}
        onClick={onPick}
        aria-current={page === to ? 'page' : undefined}
        className={`flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-[14px] font-medium text-gray-700 transition-colors hover:bg-[#FFF0F7] hover:text-gray-900 ${FOCUS}`}
      >
        {label}
      </Link>
    </li>
  );
  return (
    <div className={columns ? 'grid grid-cols-[1.4fr_1fr] gap-x-4' : 'space-y-4'}>
      <ul>
        {NAV_AUDIENCES.map((a, i) => (
          <li key={a.route}>
            <MenuRow to={a.route} icon={a.icon} title={t.audiences[i]} desc={m.audienceDescs[i]} onPick={onPick} current={page === a.route} />
          </li>
        ))}
      </ul>
      <div className={columns ? 'border-l border-gray-100 pl-3' : ''}>
        <p className="px-3 pb-1 pt-1 text-[12px] font-bold uppercase tracking-wide text-gray-400">{m.goalsTitle}</p>
        <ul>{NAV_USE_CASE_GOALS.map((to, i) => small(to, m.goals[i]))}</ul>
        <p className="mt-3 px-3 pb-1 text-[12px] font-bold uppercase tracking-wide text-gray-400">{m.moreTitle}</p>
        <ul>{NAV_USE_CASE_MORE.map((to, i) => small(to, m.more[i]))}</ul>
      </div>
    </div>
  );
}

/** Bottom strip of the Features panel: ways to see the product without signing up. */
function FeaturesFooter({ m, onPick }: { m: Menu; onPick: () => void }) {
  return (
    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 border-t border-gray-100 px-3 pt-3">
      {[{ to: '/demo', label: m.demo }, { to: '/tools', label: m.tools }].map((l) => (
        <Link key={l.to} to={l.to} onClick={onPick} className={`inline-flex min-h-[40px] items-center gap-1.5 rounded text-[14px] font-semibold text-[#E0167A] hover:underline ${FOCUS}`}>
          {l.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}

// ─── Desktop dropdown ─────────────────────────────────────────────────────────

/**
 * Opens on hover or keyboard focus, closes on Escape or when the pointer and the focus are both
 * gone. The links are always in the HTML (crawlable, reachable with Tab).
 */
function NavDropdown({ id, label, active, open, setOpen, children, width }: { id: string; label: string; active: boolean; open: boolean; setOpen: (v: boolean) => void; children: ReactNode; width: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const el = document.activeElement;
      if (el !== btnRef.current && wrapRef.current?.contains(el)) btnRef.current?.focus();
      setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  return (
    <div
      ref={wrapRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => {
        // Keep it open while a link inside the panel still has the keyboard focus.
        const el = document.activeElement;
        if (el && el !== btnRef.current && wrapRef.current?.contains(el)) return;
        setOpen(false);
      }}
      onFocus={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(true); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
    >
      <button
        ref={btnRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(true)}
        className={`${NAV_LINK} gap-1 ${FOCUS} ${active || open ? 'text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
      >
        {label}
        <ChevronDown className={`h-4 w-4 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {/* The top padding bridges the gap between the button and the panel for the pointer. */}
      <div id={id} className={`absolute left-0 top-full z-10 pt-4 transition duration-150 ${open ? 'visible opacity-100' : 'invisible opacity-0'}`}>
        <div className={`${width} rounded-2xl bg-white p-3`} style={{ boxShadow: PANEL_SHADOW }}>{children}</div>
      </div>
    </div>
  );
}

// ─── Mobile menu ──────────────────────────────────────────────────────────────

function MobileSection({ label, children, defaultOpen = false }: { label: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = `m-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={`flex min-h-[48px] w-full items-center justify-between rounded-xl px-3 text-[17px] font-semibold text-[#1A1A1A] ${FOCUS}`}
      >
        {label}
        <Plus className={`h-5 w-5 text-gray-400 transition-transform duration-200 ${open ? 'rotate-45' : ''}`} aria-hidden="true" />
      </button>
      <div id={id} hidden={!open} className="pb-2">{children}</div>
    </li>
  );
}

function MobileMenu({ onClose, onCta, drawerRef, pathname }: { onClose: () => void; onCta: () => void; drawerRef: React.RefObject<HTMLDivElement | null>; pathname: string }) {
  // Lock page scroll while the menu is open.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);
  const locale = localeOfPath(pathname);
  const t = SITE_COPY[locale].nav;
  const page = stripLocale(pathname);

  const plain = (to: string, label: string) => {
    const current = matches(page, to);
    return (
      <li key={to}>
        <Link
          to={localizePath(to, locale)}
          onClick={onClose}
          aria-current={current ? 'page' : undefined}
          className={`flex min-h-[48px] items-center rounded-xl px-3 text-[17px] font-semibold transition-colors ${FOCUS} ${current ? 'text-[#E0167A]' : 'text-[#1A1A1A]'}`}
        >
          {label}
        </Link>
      </li>
    );
  };

  return (
    <div ref={drawerRef} id="mobile-menu" className="lg:hidden fixed inset-0 z-40 px-3 sm:px-5 pt-3">
      {/* The page dims and the nav pill grows into a card (sections, then Log in and the CTA). */}
      <div className="nav-sheet-backdrop absolute inset-0 bg-[#1A1A1A]/70" aria-hidden="true" onClick={onClose} />
      <div
        className="nav-sheet relative bg-white rounded-2xl pt-14 max-h-[calc(100dvh-24px)] overflow-y-auto overscroll-contain"
        style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 4px 20px rgba(0,0,0,0.08)' }}
      >
        <nav aria-label="Mobile" className="nav-sheet-body px-2 pt-2 pb-4">
          <ul className="divide-y divide-gray-100">
            <MobileSection label={t.menu.features}>
              <FeaturesContent m={t.menu} page={page} onPick={onClose} columns={false} />
              <FeaturesFooter m={t.menu} onPick={onClose} />
            </MobileSection>
            <MobileSection label={t.useCases}>
              <UseCasesContent t={t} page={page} onPick={onClose} columns={false} />
            </MobileSection>
            {plain('/pricing', t.pricing)}
            {plain('/affiliates', t.affiliates)}
            {plain('/blog', t.blog)}
          </ul>

          <div className="mt-4 space-y-2.5 px-2">
            <Link
              to="/login"
              onClick={onClose}
              className={`flex min-h-[48px] items-center justify-center rounded-full border border-[#1A1A1A]/20 text-[15px] font-semibold text-[#1A1A1A] hover:border-[#1A1A1A]/40 transition-colors ${FOCUS}`}
            >
              {t.login}
            </Link>
            <Link
              to={NAV_CTA.to}
              onClick={() => { onCta(); onClose(); }}
              className={`flex min-h-[48px] items-center justify-center rounded-full text-[15px] font-bold text-white transition hover:opacity-90 ${FOCUS}`}
              style={{ background: PINK }}
            >
              {t.cta}
            </Link>
          </div>
        </nav>
      </div>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function SiteNav() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'features' | 'useCases' | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);

  const trackCta = useCallback(() => trackSeoCTAClicked(pathname, 'nav', NAV_CTA.label), [pathname]);
  const setFeatures = useCallback((v: boolean) => setOpenMenu((cur) => (v ? 'features' : cur === 'features' ? null : cur)), []);
  const setUseCases = useCallback((v: boolean) => setOpenMenu((cur) => (v ? 'useCases' : cur === 'useCases' ? null : cur)), []);
  const closeMenus = useCallback(() => setOpenMenu(null), []);

  // Close everything on navigation.
  useEffect(() => { setMobileOpen(false); setOpenMenu(null); }, [pathname]);

  // Escape closes the mobile menu and returns focus to the button that opened it.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        burgerRef.current?.focus();
        return;
      }
      if (e.key !== 'Tab' || !burgerRef.current) return;
      // Keep Tab inside the open menu: close button, links, then back to the close button.
      const items = [burgerRef.current, ...[...(drawerRef.current?.querySelectorAll<HTMLElement>('a, button') ?? [])].filter((el) => el.offsetParent !== null)];
      const i = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i === items.length - 1 ? 0 : i + 1);
      e.preventDefault();
      items[next].focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  // When the menu opens, focus stays on the close button (the first stop of the Tab loop).
  useEffect(() => {
    if (mobileOpen) burgerRef.current?.focus();
  }, [mobileOpen]);

  // Leaving mobile width with the drawer open: close it so the scroll lock is released.
  useEffect(() => {
    if (!mobileOpen) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => { if (mq.matches) setMobileOpen(false); };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [mobileOpen]);

  const locale = localeOfPath(pathname);
  const t = SITE_COPY[locale].nav;
  const page = stripLocale(pathname);

  const plainLink = (to: string, label: string) => {
    const active = matches(page, to);
    return (
      <Link
        key={to}
        to={localizePath(to, locale)}
        aria-current={active ? 'page' : undefined}
        className={`${NAV_LINK} ${FOCUS} ${active ? 'text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
      >
        {label}
      </Link>
    );
  };

  return (
    <>
      <nav aria-label={t.mainAria} className="fixed top-0 w-full z-50 pt-3 pointer-events-none">
        {/* Same container as the page content, so the logo and the CTA line up with it. */}
        <div className="mx-auto max-w-[1240px] px-6 sm:px-8 lg:px-12">
        {/* Pill: it extends past the content edges by its own padding. */}
        <div
          className={`relative -mx-3 px-3 lg:-mx-4 lg:px-4 h-14 flex items-center gap-3 xl:gap-4 pointer-events-auto rounded-2xl ${mobileOpen ? 'bg-white' : 'bg-white/95 backdrop-blur-md'}`}
          style={{ boxShadow: mobileOpen ? 'none' : '0 1px 2px rgba(0,0,0,0.04), 0 4px 20px rgba(0,0,0,0.08)' }}
        >
          <Link to={localizePath('/', locale)} aria-label={t.homeAria} className={`flex min-h-[44px] items-center gap-2 shrink-0 rounded ${FOCUS}`}>
            <span className="w-5 h-5 rounded" style={{ backgroundColor: PINK }} aria-hidden="true" />
            <span className="text-[15px] font-extrabold text-gray-900 tracking-tight">Nelsy</span>
          </Link>

          {/* Desktop: what it does, who it is for, then plain links. The full map of pages lives in the footer. */}
          <div className="hidden lg:flex items-center gap-0.5 flex-1 pl-2">
            <NavDropdown id="nav-features" label={t.menu.features} active={page.startsWith('/features/')} open={openMenu === 'features'} setOpen={setFeatures} width="w-[760px]">
              <FeaturesContent m={t.menu} page={page} onPick={closeMenus} columns />
              <FeaturesFooter m={t.menu} onPick={closeMenus} />
            </NavDropdown>
            <NavDropdown id="nav-use-cases" label={t.useCases} active={page.startsWith('/use-cases/')} open={openMenu === 'useCases'} setOpen={setUseCases} width="w-[600px]">
              <UseCasesContent t={t} page={page} onPick={closeMenus} columns />
            </NavDropdown>
            {plainLink('/pricing', t.pricing)}
            {plainLink('/affiliates', t.affiliates)}
            {plainLink('/blog', t.blog)}
          </div>

          <div className="hidden lg:flex items-center gap-2 ml-auto shrink-0">
            <Link
              to="/login"
              className={`inline-flex h-10 items-center whitespace-nowrap rounded-full bg-gray-100 px-4 text-[15px] font-medium text-gray-700 transition-colors duration-150 hover:bg-gray-200 ${FOCUS}`}
            >
              {t.login}
            </Link>
            <Link
              to={NAV_CTA.to}
              onClick={trackCta}
              className={`inline-flex h-10 items-center whitespace-nowrap rounded-full px-5 text-[15px] font-bold text-white transition hover:opacity-90 ${FOCUS}`}
              style={{ backgroundColor: PINK }}
            >
              {t.cta}
            </Link>
          </div>

          {/* Mobile: CTA stays visible, everything else lives in the drawer */}
          <div className="lg:hidden ml-auto flex items-center gap-1">
            <Link
              to={NAV_CTA.to}
              onClick={trackCta}
              className={`${mobileOpen ? 'hidden' : 'inline-flex'} min-h-[44px] items-center whitespace-nowrap text-[14px] font-bold text-white px-4 rounded-full transition hover:opacity-90 ${FOCUS}`}
              style={{ backgroundColor: PINK }}
            >
              {t.cta}
            </Link>
            <button
              ref={burgerRef}
              type="button"
              aria-label={mobileOpen ? t.closeMenu : t.openMenu}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              onClick={() => { setMobileOpen((v) => !v); }}
              className={`flex items-center justify-center w-11 h-11 rounded-full transition ${FOCUS} ${mobileOpen ? 'bg-gray-100 text-[#1A1A1A]' : 'text-gray-700 hover:bg-gray-100'}`}
            >
              {mobileOpen ? (
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <path d="M3 3l12 12M15 3L3 15" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <path d="M3 5h12M3 9h12M3 13h12" />
                </svg>
              )}
            </button>
          </div>
        </div>
        </div>
      </nav>

      {mobileOpen && <MobileMenu drawerRef={drawerRef} pathname={pathname} onClose={() => setMobileOpen(false)} onCta={trackCta} />}
    </>
  );
}
