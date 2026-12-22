/**
 * Counts the links placed inside the sentences of blog articles (not the footer, not the template
 * boxes every article shares). Read from the article source files, so it needs no build.
 *
 * A link counts as "in-text" when it sits in the article's own `content` and the paragraph, list
 * item or callout around it holds real words besides the link itself.
 *
 * Used by scripts/seo-audit.mjs. Run alone for the full table:
 *   node scripts/lib/in-text-links.mjs            (summary + pages under the target)
 *   node scripts/lib/in-text-links.mjs --all      (every commercial page, every anchor, every unlinked article)
 */
import { readFileSync, readdirSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

// The five commercial pages routed by hand in src/App.tsx; the others come from src/pages/seo/seoPages.ts.
const HAND_ROUTED = [
  '/best-booking-app-for-nail-techs',
  '/nail-tech-deposits',
  '/instagram-booking-for-nail-techs',
  '/fresha-alternative-nail-techs',
  '/booksy-alternative-nail-techs',
];

export const MIN_IN_TEXT_LINKS = 5;   // under this the audit complains
export const GOAL_IN_TEXT_LINKS = 8;  // "done" line of task S3 (audit of 2026-12-11)

const BLOCK_OPEN = /<(p|li|td|ArticleCallout|ArticleTip|ArticleQuote)\b[^>]*>/g;
const MIN_WORDS_AROUND = 4;

const plain = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\{[^{}]*\}/g, ' ').replace(/\s+/g, ' ').trim();

export function commercialPages(root) {
  const src = readFileSync(join(root, 'src/pages/seo/seoPages.ts'), 'utf8');
  return [...HAND_ROUTED, ...[...src.matchAll(/path: '([^']+)'/g)].map((m) => m[1])];
}

/** Every in-text internal link of one article body: [{ to, anchor }] */
function linksIn(body) {
  const out = [];
  for (const m of body.matchAll(/<(Link|a)\s[^>]*?(?:to|href)="(\/[^"#?]*)[^"]*"[^>]*>([\s\S]*?)<\/\1>/g)) {
    // The block the link sits in: from the last block opening before it to the next block closing after it
    let open = null;
    BLOCK_OPEN.lastIndex = 0;
    for (let b; (b = BLOCK_OPEN.exec(body)) && b.index < m.index;) open = b;
    if (!open) continue;
    const closeAt = body.indexOf(`</${open[1]}>`, m.index + m[0].length);
    if (closeAt < 0) continue;
    const block = body.slice(open.index + open[0].length, closeAt);
    const around = plain(block.replace(/<(Link|a)\b[\s\S]*?<\/\1>/g, ' '));
    if (around.split(' ').filter((w) => /\w/.test(w)).length < MIN_WORDS_AROUND) continue;
    out.push({ to: m[2].replace(/\/$/, '') || '/', anchor: plain(m[3]).replace(/\s*→$/, '') });
  }
  return out;
}

export function measureInTextLinks(root) {
  const dir = join(root, 'src/pages/learn/articles');
  const commercial = commercialPages(root);
  const toCommercial = Object.fromEntries(commercial.map((p) => [p, new Map()])); // page -> slug -> anchor
  const articles = {};
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.tsx')).sort()) {
    const src = readFileSync(join(dir, f), 'utf8');
    const at = src.indexOf('content:');
    const slug = src.match(/slug: '([^']+)'/)?.[1] ?? f.replace(/\.tsx$/, '');
    articles[slug] = {
      category: src.match(/category: '([^']+)'/)?.[1] ?? '',
      links: at < 0 ? [] : linksIn(src.slice(at)),
      from: new Set(),
    };
  }
  for (const [slug, a] of Object.entries(articles)) {
    for (const { to, anchor } of a.links) {
      if (toCommercial[to] && !toCommercial[to].has(slug)) toCommercial[to].set(slug, anchor);
      const target = to.match(/^\/blog\/([^/]+)$/)?.[1];
      if (target && target !== slug && articles[target]) articles[target].from.add(slug);
    }
  }
  const counts = Object.fromEntries(commercial.map((p) => [p, toCommercial[p].size]));
  const isCommercial = new Set(commercial);
  return {
    commercial,
    toCommercial,
    counts,
    articles,
    articleCount: Object.keys(articles).length,
    articlesLinkingCommercial: Object.values(articles).filter((a) => a.links.some((l) => isCommercial.has(l.to))).length,
    under: (n) => commercial.filter((p) => counts[p] < n),
    unlinkedArticles: Object.entries(articles).filter(([, a]) => a.from.size === 0).map(([s]) => s),
    thinlyLinkedArticles: Object.entries(articles).filter(([, a]) => a.from.size === 1).map(([s]) => s),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
  const r = measureInTextLinks(root);
  const all = process.argv.includes('--all');
  const n = r.commercial.length;
  console.log(`Commercial pages: ${n} · articles: ${r.articleCount}`);
  console.log(`  articles with an in-text link to a commercial page: ${r.articlesLinkingCommercial}`);
  console.log(`  commercial pages with 0 in-text links:   ${r.under(1).length}`);
  console.log(`  commercial pages with >= ${MIN_IN_TEXT_LINKS} in-text links: ${n - r.under(MIN_IN_TEXT_LINKS).length}`);
  console.log(`  commercial pages with >= ${GOAL_IN_TEXT_LINKS} in-text links: ${n - r.under(GOAL_IN_TEXT_LINKS).length}`);
  const unlinked = r.unlinkedArticles;
  const inspo = unlinked.filter((s) => r.articles[s].category === 'nail-inspo').length;
  console.log(`  articles with no in-text link from another article: ${unlinked.length} (${inspo} nail-inspiration, ${unlinked.length - inspo} others)`);
  console.log(`  articles with exactly one: ${r.thinlyLinkedArticles.length}`);
  console.log('');
  for (const p of [...r.commercial].sort((a, b) => r.counts[a] - r.counts[b])) {
    if (!all && r.counts[p] >= GOAL_IN_TEXT_LINKS) continue;
    console.log(`${String(r.counts[p]).padStart(3)}  ${p}`);
    if (all) for (const [slug, anchor] of r.toCommercial[p]) console.log(`       ${slug}: "${anchor}"`);
  }
  if (all) {
    console.log('\nArticles with no in-text link from another article:');
    for (const s of unlinked) console.log(`  [${r.articles[s].category}] ${s}`);
  }
}
