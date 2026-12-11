import { createElement, lazy, useState } from 'react';
import type { ComponentType } from 'react';

type Params = Record<string, string | undefined>;

/** What a page file may export besides its component: data to fetch before its first render. */
interface PageModule<P> {
  default: ComponentType<P>;
  preload?: (params: Params) => Promise<unknown>;
}

export type LazyPage<P = object> = ComponentType<P> & {
  /** Downloads the page's code (and what its `preload` export asks for). Safe to call many times. */
  preload: (params?: Params) => Promise<unknown>;
};

/**
 * A page in its own chunk, like React.lazy, with one difference: once the chunk is loaded the page
 * renders at once, without going through the Suspense fallback. main.tsx preloads the page of the
 * current URL before the first render, so a prerendered page is replaced by the same page, never by
 * a blank screen.
 */
export function lazyPage<P extends object = object>(load: () => Promise<PageModule<P>>): LazyPage<P> {
  let ready: ComponentType<P> | undefined;
  let loading: Promise<PageModule<P>> | undefined;
  const loadOnce = () => {
    loading ??= load().then(
      (m) => { ready = m.default; return m; },
      (err) => { loading = undefined; throw err; },
    );
    return loading;
  };
  const Lazy = lazy(loadOnce);

  function Page(props: P) {
    // Decided once per mount: switching component type later would remount the page
    const [Component] = useState<ComponentType<P>>(() => ready ?? Lazy);
    return createElement(Component, props);
  }
  Page.preload = (params: Params = {}) => loadOnce().then((m) => m.preload?.(params));
  return Page;
}
