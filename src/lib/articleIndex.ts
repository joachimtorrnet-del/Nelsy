/**
 * Article lists: the blog home, related articles, "more in this category", search.
 *
 * Everything here works on ArticleSummary (title, excerpt, category, dates, tags...), read from
 * `virtual:article-index`. That module is generated at build time from the article files
 * (scripts/lib/vite-article-index.mjs), so this file never pulls an article body into a bundle.
 * To read a full article, use useArticle() / loadArticle() from articleRegistry.ts.
 */
import summaries from 'virtual:article-index';
import { CATEGORY_LABELS } from './articles';
import type { ArticleCategory, ArticleSummary } from './articles';

// Newest first (sorted at build time)
const all: ArticleSummary[] = summaries;
const bySlug = new Map(all.map((a) => [a.slug, a]));

export function getArticleSummary(slug: string): ArticleSummary | undefined {
  return bySlug.get(slug);
}

export function getAllArticles(): ArticleSummary[] {
  return all;
}

export function getArticlesByCategory(category: ArticleCategory): ArticleSummary[] {
  return all.filter((a) => a.category === category);
}

export function getFeaturedArticle(): ArticleSummary | undefined {
  return all.find((a) => a.featured);
}

export function getSpotlightArticles(): ArticleSummary[] {
  return all.filter((a) => a.spotlight).slice(0, 3);
}

// Deterministic pseudo-random order so links spread evenly across a category
function linkHash(a: string, b: string): number {
  let h = 2166136261;
  for (const ch of `${a}|${b}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

function keywords(a: ArticleSummary): Set<string> {
  return new Set(
    [a.title, ...a.tags].join(' ').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3),
  );
}

/** Hand-picked related slugs first, then the closest articles of the same category. */
export function getRelatedArticles(slug: string, limit = 3): ArticleSummary[] {
  const article = bySlug.get(slug);
  if (!article) return [];
  const picked = (article.relatedSlugs ?? [])
    .map((s) => bySlug.get(s))
    .filter((a): a is ArticleSummary => !!a && a.slug !== slug);
  if (picked.length >= limit) return picked.slice(0, limit);

  const own = keywords(article);
  const ownTags = new Set(article.tags.map((t) => t.toLowerCase()));
  const taken = new Set([slug, ...picked.map((a) => a.slug)]);
  // Same category first, scored by shared tags (strong signal) then shared title/tag words
  const fill = all
    .filter((a) => !taken.has(a.slug) && a.category === article.category)
    .map((a) => {
      let overlap = 0;
      for (const t of a.tags) if (ownTags.has(t.toLowerCase())) overlap += 3;
      for (const w of keywords(a)) if (own.has(w)) overlap++;
      return { a, overlap, h: linkHash(slug, a.slug) };
    })
    .sort((x, y) => y.overlap - x.overlap || x.h - y.h)
    .map((x) => x.a);
  return [...picked, ...fill].slice(0, limit);
}

/** More articles of the same category, spread so every article receives inbound links. */
export function getMoreInCategory(slug: string, exclude: string[] = [], limit = 6): ArticleSummary[] {
  const article = bySlug.get(slug);
  if (!article) return [];
  const skip = new Set([slug, ...exclude]);
  return all
    .filter((a) => !skip.has(a.slug) && a.category === article.category)
    .sort((x, y) => linkHash(slug, x.slug) - linkHash(slug, y.slug))
    .slice(0, limit);
}

export function searchArticles(query: string): ArticleSummary[] {
  const q = query.toLowerCase().trim();
  if (!q) return all;
  return all.filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      a.excerpt.toLowerCase().includes(q) ||
      a.tags.some((t) => t.toLowerCase().includes(q)) ||
      CATEGORY_LABELS[a.category].toLowerCase().includes(q),
  );
}

// The data model (types, labels) comes along so list pages import from this one file.
export * from './articles';
