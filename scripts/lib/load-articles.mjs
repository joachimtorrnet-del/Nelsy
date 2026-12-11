/**
 * Loads every article's metadata (not its body) by bundling the article files
 * with esbuild, so scripts see exactly what the app sees: title, category,
 * coverTitle, craft and the cover photo picked by coverPhotoFor().
 */
import { readdirSync, mkdtempSync, rmSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { pathToFileURL } from 'url';
import { build } from 'esbuild';

export const articlesDir = (root) => join(root, 'src/pages/learn/articles');

/**
 * Imports every article file and returns `project` evaluated for each article, newest first.
 * `project` is a JS expression where `a` is the full article; getAudiences, getCraft and
 * coverPhotoFor are in scope. `summaries` is what `virtual:article-index` resolves to inside the
 * bundle (coverPhotoFor reads it to spread photos over all articles).
 */
async function runOnArticles(root, project, summaries = []) {
  const dir = articlesDir(root);
  const files = readdirSync(dir).filter((f) => f.endsWith('.tsx')).sort();
  const entry = [
    ...files.map((f, i) => `import * as a${i} from ${JSON.stringify(join(dir, f))};`),
    `import { getRegisteredArticles, getAudiences, getCraft } from ${JSON.stringify(join(root, 'src/lib/articles.ts'))};`,
    `import { coverPhotoFor } from ${JSON.stringify(join(root, 'src/lib/blogLinks.ts'))};`,
    `void [${files.map((_, i) => `a${i}`).join(',')}, getAudiences, getCraft, coverPhotoFor];`,
    `export default getRegisteredArticles().map((a) => (${project}));`,
  ].join('\n');
  const tmp = mkdtempSync(join(tmpdir(), 'nelsy-articles-'));
  const outfile = join(tmp, 'articles.mjs');
  try {
    await build({
      stdin: { contents: entry, resolveDir: root, loader: 'ts' },
      bundle: true,
      platform: 'node',
      format: 'esm',
      outfile,
      jsx: 'automatic',
      logLevel: 'error',
      alias: { '@': join(root, 'src') },
      // Only metadata is read: stub every package and asset import
      plugins: [{
        name: 'stub-packages',
        setup(b) {
          b.onResolve({ filter: /^virtual:article-index$/ }, (args) => ({ path: args.path, namespace: 'article-index' }));
          b.onLoad({ filter: /.*/, namespace: 'article-index' }, () => ({
            contents: `export default ${JSON.stringify(summaries)};`,
            loader: 'js',
          }));
          b.onResolve({ filter: /^[^./]/ }, (args) =>
            args.path.startsWith('@/') ? undefined : { path: args.path, namespace: 'stub' });
          b.onResolve({ filter: /\.(css|png|jpe?g|svg|webp)$/ }, (args) => ({ path: args.path, namespace: 'stub' }));
          b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({
            contents: 'const p = new Proxy(function () { return p; }, { get: (t, k) => (k === "__esModule" ? true : k === Symbol.toPrimitive ? () => "" : p), apply: () => p, construct: () => p }); module.exports = p;',
            loader: 'js',
          }));
        },
      }],
      define: { 'import.meta.env': '{}' },
    });
    const mod = await import(pathToFileURL(outfile).href);
    return { list: mod.default, files };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

export async function loadArticles(root) {
  const summaries = await loadArticleSummaries(root);
  const { list } = await runOnArticles(root, `{ slug: a.slug, title: a.title, category: a.category, excerpt: a.excerpt,
    tags: a.tags, coverTitle: a.coverTitle, craft: getCraft(a), audience: getAudiences(a),
    photo: coverPhotoFor(a.slug, a.category), heroImage: a.heroImage }`, summaries);
  return list;
}

/**
 * The light list behind `virtual:article-index` (type ArticleSummary in src/lib/articles.ts): what
 * cards, related lists and the blog search read. No body, no FAQ, no table of contents.
 * Fails when a file name is not its article's slug, since the app loads an article by file name.
 */
export async function loadArticleSummaries(root) {
  const { list, files } = await runOnArticles(root, `{ slug: a.slug, title: a.title, coverTitle: a.coverTitle,
    excerpt: a.excerpt, category: a.category, audience: a.audience, craft: a.craft, tags: a.tags,
    heroImage: a.heroImage, heroImageAlt: a.heroImageAlt, publishedAt: a.publishedAt, updatedAt: a.updatedAt,
    featured: a.featured, spotlight: a.spotlight, relatedSlugs: a.relatedSlugs,
    tldr: a.featured && a.tldr ? { answer: a.tldr.answer } : undefined }`);
  const slugs = new Set(list.map((a) => a.slug));
  const orphans = files.map((f) => f.replace(/\.tsx$/, '')).filter((f) => !slugs.has(f));
  if (orphans.length || slugs.size !== files.length) {
    throw new Error(`Article file name and slug must match (src/pages/learn/articles): ${orphans.join(', ') || 'duplicate slug'}`);
  }
  return list;
}
