// Runs after `vite build`. Three jobs, all from the same catalog the app uses:
//
// 1. /toolkit is rendered in full (body and head) and hydrated in the
//    browser, so its repo catalog is readable without JavaScript.
// 2. Every other route gets its own copy of index.html whose <head> carries
//    that route's title, description, canonical URL and share image. Link
//    unfurlers (Slack, LinkedIn, iMessage, X) do not run JavaScript, so
//    without this every shared link previewed as the home page. The body
//    stays the empty app shell: the canvas pages are not server-rendered.
// 3. Every experiment gets a 1200×630 share card at /og/<slug>.png.
//
// The Netlify rewrites that serve each file are written into dist/_redirects
// ahead of the SPA catch-all.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { initCards, renderCard } from './og-card.mjs';

const KEEP = '[data-rh]:not([name="twitter:site"]):not([name="twitter:creator"])';

const vite = await createServer({
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
});
try {
  const { AppRoutes } = await vite.ssrLoadModule('/src/App.tsx');
  const { default: SEO } = await vite.ssrLoadModule('/src/components/SEO.tsx');
  const { HelmetProvider } = await vite.ssrLoadModule('react-helmet-async');
  const { EXPERIMENTS, experimentSeo, ogImagePath } = await vite.ssrLoadModule('/src/lib/experiments.ts');
  const { CATEGORIES } = await vite.ssrLoadModule('/src/lib/experimentCategories.ts');
  const { PAGE_SEO } = await vite.ssrLoadModule('/src/lib/pageSeo.ts');
  const shell = await readFile('dist/index.html', 'utf8');

  /** Copy the built shell, swap its route metadata for `head`, optionally replace #root. */
  const page = (head, root) => {
    const document = new JSDOM(shell).window.document;
    // Keep the built assets, site-wide Twitter handles and form declarations.
    document.head.querySelectorAll(KEEP).forEach((tag) => tag.remove());
    for (const tag of head.children) {
      // main.tsx removes these before a client render so tags are not doubled.
      if (!root) tag.setAttribute('data-prerender-head', '');
      document.head.append(tag.cloneNode(true));
    }
    if (root) document.getElementById('root').replaceWith(root);
    return '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
  };
  const render = (node) => {
    const html = createElement('html', null, createElement('head'), createElement('body', null, node));
    return new JSDOM(renderToString(html)).window.document;
  };

  // 1. Toolkit, rendered in full and hydrated.
  const toolkit = render(
    createElement('div', { id: 'root', 'data-prerendered': '' },
      createElement(StaticRouter, { location: '/toolkit' }, createElement(AppRoutes))),
  );
  if (!toolkit.querySelector('#core tbody a[href]')) {
    throw new Error('The static Toolkit must contain catalog links before JavaScript runs');
  }
  await writeFile('dist/toolkit.html', page(toolkit.head, toolkit.getElementById('root')));

  // 2. Head-only pages for every other route.
  const routes = [
    ...Object.entries(PAGE_SEO)
      .filter(([path]) => path !== '/toolkit')
      .map(([path, seo]) => ({ path, seo })),
    ...EXPERIMENTS.map((e) => ({ path: e.path, seo: experimentSeo(e.path) })),
  ];
  for (const { path, seo } of routes) {
    const doc = render(createElement(HelmetProvider, null, createElement(SEO, { path, ...seo })));
    if (!doc.head.querySelector('title')?.textContent.startsWith(seo.title)) {
      throw new Error(`Prerendered <head> for ${path} is missing its title`);
    }
    // React hoists <title>/<meta>/<link> into <head> but leaves <script> where
    // it was rendered, so bring the JSON-LD block along explicitly.
    doc.head.append(...doc.body.querySelectorAll('script[type="application/ld+json"]'));
    await writeFile(`dist${path}.html`, page(doc.head));
  }

  const rewrites = ['/toolkit', ...routes.map((r) => r.path)].map((p) => `${p}    ${p}.html   200`);
  const redirects = (await readFile('dist/_redirects', 'utf8'))
    .split('\n')
    .filter((line) => !/^\/toolkit\s/.test(line));
  const catchAll = redirects.findIndex((line) => line.startsWith('/*'));
  if (catchAll < 0) throw new Error('dist/_redirects has no SPA catch-all');
  redirects.splice(catchAll, 0, ...rewrites);
  await writeFile('dist/_redirects', redirects.join('\n'));

  // 3. Share cards.
  await initCards();
  await mkdir('dist/og', { recursive: true });
  const label = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));
  for (const e of EXPERIMENTS) {
    await writeFile(`dist${ogImagePath(e.path)}`, await renderCard(e, label[e.category]));
  }

  console.log(`prerender: ${routes.length + 1} routes, ${EXPERIMENTS.length} share cards`);
} finally {
  await vite.close();
}
