import { readFile, writeFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

// Render the same route, catalog and SEO components as the browser.
const vite = await createServer({
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
});
try {
  const { AppRoutes } = await vite.ssrLoadModule('/src/App.tsx');
  const routes = createElement(StaticRouter, { location: '/toolkit' }, createElement(AppRoutes));
  const root = createElement('div', { id: 'root', 'data-prerendered': '' }, routes);
  const page = createElement('html', null, createElement('head'), createElement('body', null, root));
  const rendered = new JSDOM(renderToString(page)).window.document;
  if (!rendered.querySelector('#core tbody a[href]')) {
    throw new Error('The static Toolkit must contain catalog links before JavaScript runs');
  }
  const template = new JSDOM(await readFile('dist/index.html', 'utf8'));
  const document = template.window.document;
  // Keep the built assets, site-wide Twitter handles and form declarations.
  // Everything else marked for Helmet is replaced by the route's own metadata.
  document.head.querySelectorAll('[data-rh]:not([name="twitter:site"]):not([name="twitter:creator"])')
    .forEach(tag => tag.remove());
  document.head.append(...rendered.head.children);
  document.getElementById('root').replaceWith(rendered.getElementById('root'));

  await writeFile('dist/toolkit.html', template.serialize());
} finally {
  await vite.close();
}
