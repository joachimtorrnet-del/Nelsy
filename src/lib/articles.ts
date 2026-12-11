import type { ReactNode } from 'react';
import type { PagePath, ToolPath } from './blogLinks';

// ─── Category definitions ────────────────────────────────────────────────────

export type ArticleCategory =
  | 'get-clients'
  | 'instagram-content'
  | 'pricing-money'
  | 'booking-software'
  | 'policies-clients'
  | 'start-your-business'
  | 'nail-education'
  | 'nail-inspo'
  | 'comparisons'
  | 'branding-growth'
  | 'beauty-creators'
  | 'salons';

export const CATEGORY_LABELS: Record<ArticleCategory, string> = {
  'get-clients': 'Get Clients',
  'instagram-content': 'Instagram & Content',
  'pricing-money': 'Pricing & Money',
  'booking-software': 'Booking & Software',
  'policies-clients': 'Policies & Clients',
  'start-your-business': 'Start Your Business',
  'nail-education': 'Nail Education',
  'nail-inspo': 'Nail Inspo',
  comparisons: 'Comparisons',
  'branding-growth': 'Branding & Growth',
  'beauty-creators': 'Beauty Creators',
  salons: 'Salons & Teams',
};

export const CATEGORY_COLORS: Record<ArticleCategory, { bg: string; text: string }> = {
  'get-clients':        { bg: '#FDF0F7', text: '#C8197A' },
  'instagram-content':  { bg: '#FFF0F5', text: '#B8185E' },
  'pricing-money':      { bg: '#FFF5E6', text: '#A05C00' },
  'booking-software':   { bg: '#F0F4FF', text: '#2D4FB8' },
  'policies-clients':   { bg: '#F0FDF4', text: '#166534' },
  'start-your-business':{ bg: '#FDF4FF', text: '#7E22CE' },
  'nail-education':     { bg: '#FFF1F1', text: '#9B1C1C' },
  'nail-inspo':         { bg: '#FFF9F0', text: '#92400E' },
  comparisons:          { bg: '#F0FFFE', text: '#0D6E6E' },
  'branding-growth':    { bg: '#FFF8F0', text: '#9A3412' },
  'beauty-creators':    { bg: '#F5F0FF', text: '#6D28D9' },
  salons:               { bg: '#EEF6FF', text: '#1E5A8C' },
};

// ─── Audience and craft ──────────────────────────────────────────────────────
// Who an article is written for, and which beauty craft it is about. Both are
// filters on the blog home (/blog?audience=creators, /blog?craft=lashes).

export type ArticleAudience = 'pros' | 'creators' | 'salons';
export type ArticleCraft = 'nails' | 'lashes' | 'brows' | 'makeup' | 'hair' | 'skin' | 'all';

export const AUDIENCE_LABELS: Record<ArticleAudience, string> = {
  pros: 'Beauty pros',
  creators: 'Beauty creators',
  salons: 'Salons',
};

export const CRAFT_LABELS: Record<Exclude<ArticleCraft, 'all'>, string> = {
  nails: 'Nails',
  lashes: 'Lashes',
  brows: 'Brows',
  makeup: 'Makeup',
  hair: 'Hair',
  skin: 'Skin',
};

// ─── TOC section ─────────────────────────────────────────────────────────────

export interface TocSection {
  id: string;
  label: string;
}

// ─── Article data model ───────────────────────────────────────────────────────

export interface ArticleMeta {
  slug: string;
  title: string;
  /** Short headline (2 to 6 words) printed on the generated cover image in public/blog-covers/. */
  coverTitle?: string;
  seoTitle?: string;
  excerpt: string;
  seoDescription?: string;
  category: ArticleCategory;
  /** Who the article is for. Defaults to ['creators'] for beauty-creators, ['salons'] for salons, ['pros'] otherwise. */
  audience?: ArticleAudience | ArticleAudience[];
  /** Craft the article is about ('all' = every craft). Defaults to 'nails'. */
  craft?: ArticleCraft;
  tags: string[];
  // Hero image: public path (e.g. '/og-image.png') or gradient CSS string
  heroImage: string;
  heroImageAlt: string;
  author: string;
  authorRole: string;
  publishedAt: string;   // ISO date string
  updatedAt?: string;
  featured?: boolean;
  spotlight?: boolean;
  toc: TocSection[];
  relatedSlugs?: string[];
  /** Nelsy feature slugs to show in the RelatedFeatures block at the bottom of the article */
  relatedFeatureSlugs?: string[];
  faq?: Array<{ q: string; a: string }>;
  /** Short answer shown at the top of the article (Stan-style TL;DR): one-sentence answer, optional "best for" list. */
  tldr?: { answer: string; detail?: string; points?: Array<{ label: string; text: string }> };
  /**
   * Curated internal links shown by the article template. Defaults come from
   * CATEGORY_LINKS in blogLinks.ts; set this to pick a more specific tool or pages.
   */
  relatedLinks?: { tool?: ToolPath; pages?: PagePath[] };
}

// Content is a React render function: keeps it in TSX, no MDX needed
export type ArticleContentFn = () => ReactNode;

export interface Article extends ArticleMeta {
  content: ArticleContentFn;
}

/**
 * The light version of an article, used by every list (blog home, related articles, use case pages).
 * Built at compile time by scripts/lib/vite-article-index.mjs and served as `virtual:article-index`,
 * so a list never downloads an article body. `tldr` is only kept for featured articles (the featured
 * card on the blog home is the only card that prints it).
 */
export type ArticleSummary = Pick<
  ArticleMeta,
  'slug' | 'title' | 'coverTitle' | 'excerpt' | 'category' | 'audience' | 'craft' | 'tags' | 'heroImage'
  | 'heroImageAlt' | 'publishedAt' | 'updatedAt' | 'featured' | 'spotlight' | 'relatedSlugs'
> & { tldr?: { answer: string } };

// ─── Registry of loaded articles ─────────────────────────────────────────────
// An article file registers itself when it is imported. In the browser that happens one article at a
// time (src/lib/articleRegistry.ts); build scripts import every file (scripts/lib/load-articles.mjs).

const registry = new Map<string, Article>();

export function registerArticle(article: Article) {
  registry.set(article.slug, article);
}

/** The full article, when its file has been loaded. */
export function getLoadedArticle(slug: string): Article | undefined {
  return registry.get(slug);
}

/** Every article whose file has been loaded, newest first. Build scripts only: lists use articleIndex.ts. */
export function getRegisteredArticles(): Article[] {
  return Array.from(registry.values()).sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}

type AudienceFields = Pick<ArticleMeta, 'audience' | 'category'>;

export function getAudiences(a: AudienceFields): ArticleAudience[] {
  if (a.audience) return Array.isArray(a.audience) ? a.audience : [a.audience];
  if (a.category === 'beauty-creators') return ['creators'];
  if (a.category === 'salons') return ['salons'];
  return ['pros'];
}

export function getCraft(a: Pick<ArticleMeta, 'craft'>): ArticleCraft {
  return a.craft ?? 'nails';
}

/** An article matches a craft filter when it is about that craft or about every craft. */
export function matchesCraft(a: Pick<ArticleMeta, 'craft'>, craft: ArticleCraft): boolean {
  const c = getCraft(a);
  return craft === 'all' || c === craft || c === 'all';
}

/** Client-facing inspiration content doesn't get the pro guides block. */
export function isProArticle(article: AudienceFields): boolean {
  return article.category !== 'nail-inspo' && getAudiences(article).includes('pros');
}

// Pages that convert nail techs: linked from every article written for pros
export const PRO_GUIDES: { path: string; label: string }[] = [
  { path: '/best-booking-app-for-nail-techs', label: 'Best booking app for nail techs' },
  { path: '/fresha-alternative-nail-techs', label: 'Fresha alternative for nail techs' },
  { path: '/booksy-alternative-nail-techs', label: 'Booksy alternative for nail techs' },
  { path: '/glossgenius-alternative-nail-techs', label: 'GlossGenius alternative for nail techs' },
  { path: '/nail-tech-deposits', label: 'How to take deposits as a nail tech' },
  { path: '/no-show-protection-for-nail-techs', label: 'No-show protection for nail techs' },
  { path: '/online-booking-system-for-nail-techs', label: 'Online booking system for nail techs' },
  { path: '/instagram-booking-for-nail-techs', label: 'Instagram booking for nail techs' },
  { path: '/tools/nail-tech-pricing-calculator', label: 'Nail tech pricing calculator' },
  { path: '/tools/nail-tech-cancellation-policy-generator', label: 'Cancellation policy generator' },
  { path: '/tools/nail-tech-appointment-reminder-templates', label: 'Appointment reminder templates' },
];

/** The short version shown under inspiration articles, for the nail techs who read them. */
export const INSPO_PRO_GUIDES = PRO_GUIDES.filter((g) =>
  ['/best-booking-app-for-nail-techs', '/instagram-booking-for-nail-techs', '/nail-tech-deposits', '/tools/nail-tech-pricing-calculator'].includes(g.path),
);

