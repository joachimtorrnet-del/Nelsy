/**
 * Vite plugin: serves `virtual:article-index`, the light list of every blog article
 * (title, excerpt, category, dates, tags: see ArticleSummary in src/lib/articles.ts).
 *
 * Why: an article file holds its metadata and its body together. Lists (blog home, related
 * articles) only need the metadata, so it is extracted here at build time and each article body
 * stays in its own chunk, downloaded only on its own page.
 */
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { loadArticleSummaries, articlesDir } from './load-articles.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const ID = 'virtual:article-index';
const RESOLVED = '\0' + ID;

export function articleIndex() {
  const dir = articlesDir(ROOT);
  return {
    name: 'nelsy-article-index',
    resolveId(id) {
      return id === ID ? RESOLVED : undefined;
    },
    async load(id) {
      if (id !== RESOLVED) return undefined;
      const list = await loadArticleSummaries(ROOT);
      // JSON.parse of one string is parsed faster by browsers than a large object literal
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(list))});`;
    },
    // Dev server: an edited, added or removed article refreshes the list
    configureServer(server) {
      const refresh = (file) => {
        if (!file.startsWith(dir)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED);
        if (!mod) return;
        server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('change', refresh).on('add', refresh).on('unlink', refresh);
    },
  };
}
