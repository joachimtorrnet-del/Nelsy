import { Link, useLocation } from 'react-router-dom';
import { LEGAL, legalNoticeReady } from '@/lib/legal';
import { track } from '@/lib/analytics';
import { SITE_COPY } from '@/i18n/site';
import type { SiteCopy } from '@/i18n/site';
import { LOCALES, LOCALE_INFO, localeOfPath, localizePath, switchLocalePath } from '@/i18n/locales';
import { rememberLocale } from '@/i18n/preference';
import {
  NAV_PRODUCT_GROUPS, NAV_AUDIENCES, NAV_CTA, USE_CASE_GOALS, TOOLS,
  liveFeatures, liveCrafts, isLive,
} from '@/lib/navData';
import type { NavLink } from '@/lib/navData';
import { SEO_PAGES } from '@/pages/seo/seoPages';

const PINK = '#F52B8C';

// Built from navData, in the same order as the header, so the two never drift apart
// and only live pages are linked. The footer is the sitewide internal-linking hub:
// dropdown menus are not in the prerendered HTML.
const ALL_FEATURES = NAV_PRODUCT_GROUPS.flatMap((g) => liveFeatures(g.key));
const toLink = (f: (typeof ALL_FEATURES)[number]) => ({ label: f.title, to: f.route });

// `subheading` starts a labelled group inside a column (used for Creator plan features).
const COLUMNS: { title: string; links: (NavLink & { subheading?: string })[] }[] = [
  {
    title: 'Product',
    links: [
      ...ALL_FEATURES.filter((f) => f.plan !== 'creator').map(toLink),
      ...ALL_FEATURES.filter((f) => f.plan === 'creator').map((f, i) => ({ ...toLink(f), subheading: i === 0 ? 'Creator plan' : undefined })),
    ],
  },
  {
    title: 'Who it’s for',
    links: [
      ...NAV_AUDIENCES.map((a) => ({ label: a.title, to: a.route })),
      ...liveCrafts().filter((c) => !NAV_AUDIENCES.some((a) => a.route === c.route)).map((c) => ({ label: c.title, to: c.route })),
      ...USE_CASE_GOALS.map((g) => ({ label: g.title, to: g.route })),
    ],
  },
  {
    title: 'Free tools',
    links: [
      ...TOOLS.filter(isLive).map((t) => ({ label: t.title, to: t.route })),
      { label: 'All free tools', to: '/tools' },
    ],
  },
  {
    title: 'Compare',
    links: [
      { label: 'Best booking apps', to: '/best-booking-app-for-nail-techs' },
      { label: 'Fresha vs Booksy', to: '/blog/fresha-vs-booksy-for-nail-techs' },
      { label: 'GlossGenius vs Booksy', to: '/blog/glossgenius-vs-booksy-nail-techs' },
      { label: 'GlossGenius vs Fresha', to: '/blog/glossgenius-vs-fresha-for-nail-techs' },
      { label: 'Fresha review', to: '/blog/should-nail-techs-use-fresha' },
      { label: 'Is GlossGenius worth it?', to: '/blog/is-glossgenius-worth-it-nail-techs' },
      { label: 'Fresha alternative', to: '/fresha-alternative-nail-techs' },
      { label: 'Booksy alternative', to: '/booksy-alternative-nail-techs' },
      ...SEO_PAGES.filter((p) => p.group === 'compare').map((p) => ({ label: p.label, to: p.path })),
    ],
  },
  {
    title: 'Guides',
    links: SEO_PAGES.filter((p) => p.group === 'guides').map((p) => ({ label: p.label, to: p.path })),
  },
  {
    title: 'By country',
    links: SEO_PAGES.filter((p) => p.group === 'countries').map((p) => ({ label: p.label, to: p.path })),
  },
  {
    title: 'Resources',
    links: [
      { label: 'Blog', to: '/blog' },
      { label: 'Glossary', to: '/glossary' },
      { label: 'Live demo', to: '/demo' },
      { label: 'Make money as a beauty creator', to: '/blog/how-to-make-money-as-a-beauty-creator' },
      { label: 'Collect deposits', to: '/nail-tech-deposits' },
      { label: 'Instagram booking', to: '/instagram-booking-for-nail-techs' },
      { label: 'Pricing guide', to: '/blog/nail-tech-pricing-guide' },
      { label: 'Deposit policy', to: '/blog/nail-tech-deposit-policy' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Pricing', to: '/pricing' },
      { label: 'Affiliates', to: '/affiliates' },
      { label: 'Contact', to: '/contact' },
      { label: 'Log in', to: '/login' },
      { label: NAV_CTA.label, to: NAV_CTA.to },
    ],
  },
];

// What a visitor actually looks for, in three short columns. Everything else stays one tap away
// in "All pages" below: the links are still in the HTML of every page, so no page loses its
// internal links, but the footer no longer reads as a wall of fifty links.
function mainColumns(c: SiteCopy['footer'], cta: string): { title: string; links: NavLink[] }[] {
  return [
    {
      title: c.product,
      links: [
        { label: c.links.bookings, to: '/features/bookings' },
        { label: c.links.deposits, to: '/features/deposits' },
        { label: c.links.payments, to: '/features/payments' },
        { label: c.links.linkInBio, to: '/features/link-in-bio' },
        { label: c.links.pricing, to: '/pricing' },
        { label: c.links.demo, to: '/demo' },
      ],
    },
    {
      title: c.resources,
      links: [
        { label: c.links.blog, to: '/blog' },
        { label: c.links.tools, to: '/tools' },
        { label: c.links.bestApps, to: '/best-booking-app-for-nail-techs' },
        { label: c.links.glossary, to: '/glossary' },
      ],
    },
    {
      title: c.company,
      links: [
        { label: c.links.affiliates, to: '/affiliates' },
        { label: c.links.contact, to: '/contact' },
        { label: c.links.login, to: '/login' },
        { label: cta, to: NAV_CTA.to },
      ],
    },
  ];
}

// 44px tap targets on phones (padding, same text size), compact rows from md up.
const LINK = 'inline-flex min-h-[44px] items-center py-1 md:min-h-0 rounded hover:text-white transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F52B8C]';

export default function SiteFooter() {
  const { pathname } = useLocation();
  const locale = localeOfPath(pathname);
  const copy = SITE_COPY[locale];
  const c = copy.footer;
  const to = (path: string) => localizePath(path, locale);
  return (
    <footer className="bg-gray-950 border-t border-gray-800 pt-12 pb-8">
      {/* Same container as the page content and the header. */}
      <div className="mx-auto max-w-[1240px] px-6 sm:px-8 lg:px-12">
        <div className="grid gap-10 md:grid-cols-[1.3fr_repeat(3,1fr)]">
          <div>
            <Link to={to('/')} className={`gap-2 ${LINK}`}>
              <span className="w-7 h-7 rounded-lg" style={{ backgroundColor: PINK }} aria-hidden="true" />
              <span className="text-lg font-bold text-white">Nelsy</span>
            </Link>
            <p className="mt-3 max-w-[240px] text-sm leading-relaxed text-gray-400">{c.tagline}</p>

            {/* Languages: a small menu under the logo. Plain links inside, one address per language. */}
            <details className="group/lang relative mt-5 inline-block">
              <summary
                aria-label={c.language}
                className="flex h-11 cursor-pointer list-none items-center gap-2.5 rounded-xl border border-gray-800 bg-white/5 pl-3 pr-2.5 text-sm font-medium text-gray-200 hover:bg-white/10 [&::-webkit-details-marker]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F52B8C]"
              >
                <span aria-hidden="true">{LOCALE_INFO[locale].flag}</span>
                {LOCALE_INFO[locale].name}
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="ml-1 text-gray-400 transition-transform group-open/lang:rotate-180">
                  <path d="M3 5.5 7 9.5l4-4" />
                </svg>
              </summary>
              <nav aria-label={c.language} className="absolute bottom-full left-0 z-10 mb-2 w-[200px] overflow-hidden rounded-xl border border-gray-800 bg-gray-900 py-1 shadow-xl">
                {LOCALES.map((l) => {
                  const active = l === locale;
                  return (
                    <Link
                      key={l}
                      to={switchLocalePath(pathname, l)}
                      hrefLang={LOCALE_INFO[l].htmlLang}
                      lang={LOCALE_INFO[l].htmlLang}
                      aria-current={active ? 'true' : undefined}
                      onClick={(e) => {
                        rememberLocale(l);
                        track('language_switched', { from: locale, to: l, path: pathname });
                        (e.currentTarget.closest('details') as HTMLDetailsElement | null)?.removeAttribute('open');
                      }}
                      className={`flex min-h-[44px] items-center gap-2.5 px-3 text-sm transition ${active ? 'font-semibold text-white' : 'text-gray-300 hover:bg-white/10 hover:text-white'}`}
                    >
                      <span aria-hidden="true">{LOCALE_INFO[l].flag}</span>
                      {LOCALE_INFO[l].name}
                    </Link>
                  );
                })}
              </nav>
            </details>
          </div>
          <div className="grid grid-cols-3 gap-6 md:contents">
            {mainColumns(c, copy.nav.cta).map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <p className="mb-2 text-xs font-bold uppercase tracking-widest text-gray-300">{col.title}</p>
                <ul className="space-y-0.5 text-sm text-gray-400">
                  {col.links.map((l) => (
                    <li key={l.to}><Link to={to(l.to)} className={LINK}>{l.label}</Link></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* The full list, folded. Still plain links in the page, for visitors and for search engines. */}
        <details className="group mt-10 border-t border-gray-800 pt-4">
          <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between text-sm font-semibold text-gray-400 hover:text-white [&::-webkit-details-marker]:hidden">
            <span>
              {c.allPages}
              {c.allPagesNote && <span className="ml-2 font-normal text-gray-400">({c.allPagesNote})</span>}
            </span>
            <span aria-hidden="true" className="text-lg leading-none transition-transform group-open:rotate-45">+</span>
          </summary>
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 pb-2 pt-4 sm:grid-cols-3 lg:grid-cols-4" lang="en">
            {COLUMNS.map((col) => (
              <nav key={col.title} aria-label={`All pages: ${col.title}`}>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-gray-300">{col.title}</p>
                <ul className="space-y-0.5 text-[13px] text-gray-400">
                  {col.links.map((l) => (
                    <li key={l.to}>
                      {l.subheading && (
                        <p className="mb-1 mt-4 text-[10px] font-bold uppercase tracking-widest text-gray-300">{l.subheading}</p>
                      )}
                      <Link to={l.to} className={LINK}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </details>

        <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-gray-800 pt-6 sm:flex-row">
          <p className="text-xs text-gray-400">© {new Date().getFullYear()} Nelsy</p>
          <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-5 text-sm text-gray-400">
            <Link to="/privacy" className={LINK}>{c.privacy}</Link>
            <Link to="/terms" className={LINK}>{c.terms}</Link>
            {legalNoticeReady() && <Link to="/legal" className={LINK}>Legal notice</Link>}
            <a href={`mailto:${LEGAL.email}`} className={LINK}>{LEGAL.email}</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
