/**
 * Loads full articles, one file at a time.
 *
 * Each file under src/pages/learn/articles/ is its own chunk: it is downloaded only when its page is
 * opened, and it calls registerArticle() on import. Lists and cards never need this: they read the
 * light index in articleIndex.ts.
 *
 * To add a new article: create src/pages/learn/articles/<slug>.tsx (the file name is the slug).
 * Nothing else needs to change.
 */
import { use } from 'react';
import { getLoadedArticle } from './articles';
import type { Article } from './articles';

// Lazy glob: one dynamic import per article file, picked up automatically.
const loaders = import.meta.glob('../pages/learn/articles/*.tsx');
const loaderFor = (slug: string) => loaders[`../pages/learn/articles/${slug}.tsx`];

const pending = new Map<string, Promise<Article | undefined>>();

/** Downloads one article (once) and returns it. Undefined when no article has this slug. */
export function loadArticle(slug: string): Promise<Article | undefined> {
  let p = pending.get(slug);
  if (!p) {
    const load = loaderFor(slug);
    p = load ? load().then(() => getLoadedArticle(slug)) : Promise.resolve(undefined);
    // A failed download (offline, old tab after a deploy) can be tried again on the next visit
    p.catch(() => pending.delete(slug));
    pending.set(slug, p);
  }
  return p;
}

/**
 * The full article for a page. Already loaded (first page view: main.tsx loads it before the first
 * render): returned at once. Otherwise the component suspends; on a link click the router keeps the
 * current page on screen until the article has arrived.
 */
export function useArticle(slug: string): Article | undefined {
  const loaded = getLoadedArticle(slug);
  if (loaded) return loaded;
  if (!loaderFor(slug)) return undefined;
  return use(loadArticle(slug));
}

// Re-export the data model and the list helpers so consumers only need this one file.
export * from './articleIndex';
