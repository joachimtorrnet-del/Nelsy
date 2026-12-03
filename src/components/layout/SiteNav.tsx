import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { trackSeoCTAClicked } from '@/lib/analytics';
import { ChevronDown } from 'lucide-react';
import { NAV_AUDIENCES, NAV_CTA } from '@/lib/navData';
import { SITE_COPY } from '@/i18n/site';
import { localeOfPath, localizePath, stripLocale } from '@/i18n/locales';

const PINK = '#F52B8C';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F52B8C]';

// Desktop nav link: 15px text in a 40px-high target.
const NAV_LINK = 'flex h-10 items-center whitespace-nowrap rounded-full px-2.5 xl:px-3.5 text-[15px] font-medium transition-colors duration-150';

const matches = (pathname: string, route: string) => pathname === route || pathname.startsWith(route + '/');

// ─── Mobile menu ──────────────────────────────────────────────────────────────

const MOBILE_LINKS = [
  { key: 'home', to: '/' },
  { key: 'pricing', to: '/pricing' },
  { key: 'blog', to: '/blog' },
  { key: 'affiliates', to: '/affiliates' },
] as const;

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

  return (
    <div ref={drawerRef} id="mobile-menu" className="lg:hidden fixed inset-0 z-40 px-3 sm:px-5 pt-3">
      {/* Stan-style: the page dims and the nav pill grows into a card (links, then Log in and the CTA). */}
      <div className="nav-sheet-backdrop absolute inset-0 bg-[#1A1A1A]/70" aria-hidden="true" onClick={onClose} />
      <div
        className="nav-sheet relative bg-white rounded-2xl pt-14 max-h-[calc(100dvh-24px)] overflow-y-auto overscroll-contain"
        style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 4px 20px rgba(0,0,0,0.08)' }}
      >
        <nav aria-label="Mobile" className="nav-sheet-body px-2 pt-2 pb-4">
          <ul>
            {MOBILE_LINKS.map((l) => {
              const current = l.to === '/' ? page === '/' : matches(page, l.to);
              return (
                <li key={l.to}>
                  <Link
                    to={localizePath(l.to, locale)}
                    onClick={onClose}
                    aria-current={current ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center px-3 rounded-xl text-[17px] transition-colors ${FOCUS} ${current ? 'font-semibold text-[#1A1A1A]' : 'font-medium text-gray-600 hover:text-[#1A1A1A]'}`}
                  >
                    {t[l.key]}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                to="/tools"
                onClick={onClose}
                aria-current={matches(page, '/tools') ? 'page' : undefined}
                className={`flex min-h-[44px] items-center px-3 rounded-xl text-[17px] transition-colors ${FOCUS} ${matches(page, '/tools') ? 'font-semibold text-[#1A1A1A]' : 'font-medium text-gray-600 hover:text-[#1A1A1A]'}`}
              >
                {SITE_COPY[locale].footer.links.tools}
              </Link>
            </li>
          </ul>

          <p className="mt-4 px-3 text-[12px] font-bold uppercase tracking-wide text-gray-400">{t.useCases}</p>
          <ul>
            {NAV_AUDIENCES.map((a, i) => (
              <li key={a.route}>
                <Link
                  to={a.route}
                  onClick={onClose}
                  aria-current={page === a.route ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center px-3 rounded-xl text-[17px] transition-colors ${FOCUS} ${page === a.route ? 'font-semibold text-[#1A1A1A]' : 'font-medium text-gray-600 hover:text-[#1A1A1A]'}`}
                >
                  {t.audiences[i]}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-5 space-y-2.5 px-2">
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
  const [useCasesOpen, setUseCasesOpen] = useState(false);
  const useCasesRef = useRef<HTMLDivElement>(null);
  const useCasesBtnRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);

  const trackCta = useCallback(() => trackSeoCTAClicked(pathname, 'nav', NAV_CTA.label), [pathname]);

  // Close everything on navigation.
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  // Escape closes the menu and returns focus to the button that opened it.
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
      const items = [burgerRef.current, ...(drawerRef.current?.querySelectorAll<HTMLElement>('a, button') ?? [])];
      const i = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i === items.length - 1 ? 0 : i + 1);
      e.preventDefault();
      items[next].focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  // Escape closes the "Use cases" menu, whether it was opened by the pointer or the keyboard.
  // Keyboard focus inside the panel goes back to the button.
  useEffect(() => {
    if (!useCasesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const active = document.activeElement;
      if (active !== useCasesBtnRef.current && useCasesRef.current?.contains(active)) useCasesBtnRef.current?.focus();
      setUseCasesOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [useCasesOpen]);

  // When the menu opens, focus stays on the close button (the first stop of the Tab loop),
  // so no link looks selected.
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
  const pricingActive = matches(page, '/pricing');
  const toolsActive = matches(page, '/tools');
  const toolsLabel = SITE_COPY[locale].footer.links.tools;

  return (
    <>
      <nav
        ref={navRef}
        aria-label={t.mainAria}
        className="fixed top-0 w-full z-50 pt-3 pointer-events-none"
      >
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

          {/* Desktop */}
          <div className="hidden lg:flex items-center gap-0.5 flex-1">
            {/* Stan-style: a few plain links. The full map of pages lives in the footer. */}
            {[{ label: t.home, to: '/' }, { label: t.blog, to: '/blog' }].map((l) => (
              <Link
                key={l.to}
                to={localizePath(l.to, locale)}
                aria-current={page === l.to ? 'page' : undefined}
                className={`${NAV_LINK} ${FOCUS} ${page === l.to ? 'text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
              >
                {l.label}
              </Link>
            ))}
            {/* Use cases: opens on hover or keyboard focus, closes on Escape or when the pointer
                and the focus are both gone. The links are always in the HTML. */}
            <div
              ref={useCasesRef}
              className="relative"
              onMouseEnter={() => setUseCasesOpen(true)}
              onMouseLeave={() => {
                // Keep it open while a link inside the panel still has the keyboard focus.
                const active = document.activeElement;
                if (active && active !== useCasesBtnRef.current && useCasesRef.current?.contains(active)) return;
                setUseCasesOpen(false);
              }}
              onFocus={(e) => {
                // Only when focus arrives from outside: moving back to the button after Escape must not reopen it.
                if (!e.currentTarget.contains(e.relatedTarget)) setUseCasesOpen(true);
              }}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setUseCasesOpen(false); }}
            >
              <button
                ref={useCasesBtnRef}
                type="button"
                aria-haspopup="true"
                aria-expanded={useCasesOpen}
                aria-controls="nav-use-cases"
                onClick={() => setUseCasesOpen(true)}
                className={`${NAV_LINK} gap-1 ${FOCUS} ${page.startsWith('/use-cases/') || useCasesOpen ? 'text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
              >
                {t.useCases}
                <ChevronDown className={`h-4 w-4 transition-transform duration-150 ${useCasesOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {/* The top padding bridges the gap between the button and the panel for the pointer. */}
              <div id="nav-use-cases" className={`absolute left-0 top-full z-10 pt-4 transition duration-150 ${useCasesOpen ? 'visible opacity-100' : 'invisible opacity-0'}`}>
                <ul className="w-[300px] rounded-2xl bg-white p-2" style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 12px 32px rgba(0,0,0,0.12)' }}>
                  {NAV_AUDIENCES.map((a, i) => {
                    const Icon = a.icon;
                    return (
                      <li key={a.route}>
                        <Link
                          to={a.route}
                          aria-current={page === a.route ? 'page' : undefined}
                          onClick={() => setUseCasesOpen(false)}
                          className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-[#FFF0F7] ${FOCUS}`}
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ background: '#FFE9F3' }}>
                            <Icon className="h-[18px] w-[18px]" style={{ color: PINK }} aria-hidden="true" />
                          </span>
                          <span className="text-[14px] font-semibold text-gray-900">{t.audiences[i]}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
            <Link
              to="/tools"
              aria-current={toolsActive ? 'page' : undefined}
              className={`${NAV_LINK} ${FOCUS} ${toolsActive ? 'text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
            >
              {toolsLabel}
            </Link>
            <Link
              to="/pricing"
              aria-current={pricingActive ? 'page' : undefined}
              className={`${NAV_LINK} ${FOCUS} ${pricingActive ? 'text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
            >
              {t.pricing}
            </Link>
            <Link
              to="/affiliates"
              aria-current={pathname === '/affiliates' ? 'page' : undefined}
              className={`${NAV_LINK} ${FOCUS} ${pathname === '/affiliates' ? 'text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
            >
              {t.affiliates}
            </Link>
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
