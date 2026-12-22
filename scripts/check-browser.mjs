// Loads every route of the production build in Chromium and fails on what
// unit tests cannot see: runtime errors, a page without exactly one <h1>,
// horizontal overflow on a phone or desktop, and axe accessibility
// violations (WCAG 2 A/AA, including colour contrast).
//
// Usage: npm run build && npm run check:browser
// CI installs the browser with `npx playwright install --with-deps chromium`.
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { preview } from 'vite';

const require = createRequire(import.meta.url);
const AXE = await readFile(require.resolve('axe-core/axe.min.js'), 'utf8');
const PORT = 4179;
const BASE = `http://127.0.0.1:${PORT}`;
const VIEWPORTS = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'desktop', width: 1366, height: 900 },
];
const CONCURRENCY = 4;

const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const routes = [
  ...new Set([
    ...[...sitemap.matchAll(/<loc>https:\/\/ianalloway\.xyz(\/[^<]*)<\/loc>/g)]
      .map((m) => m[1])
      // Static folders and files (papers, résumé) are not app routes.
      .filter((p) => p === '/' || (!p.endsWith('/') && !/\.[a-z]+$/.test(p))),
    '/this-page-does-not-exist',
  ]),
];

const server = await preview({ preview: { host: '127.0.0.1', port: PORT, strictPort: true }, logLevel: 'warn' });

const browser = await chromium.launch();
const failures = [];

async function checkRoute(context, route, viewport) {
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    // The 404 page logs the missing path on purpose.
    if (m.type() === 'error' && !m.text().includes('non-existent route')) errors.push(m.text());
  });
  try {
    const res = await page.goto(BASE + route, { waitUntil: 'networkidle', timeout: 30_000 });
    if (!res || res.status() >= 400) failures.push(`${route}: HTTP ${res?.status()}`);
    await page.waitForTimeout(300);

    const { h1, overflow } = await page.evaluate(() => ({
      h1: document.querySelectorAll('h1').length,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    }));
    const at = `${route} @${viewport.name}`;
    if (h1 !== 1) failures.push(`${at}: ${h1} <h1> elements`);
    if (overflow > 1) failures.push(`${at}: ${overflow}px horizontal overflow`);
    for (const e of errors) failures.push(`${at}: ${e.slice(0, 200)}`);

    if (viewport.name === 'desktop') {
      await page.addScriptTag({ content: AXE });
      const violations = await page.evaluate(async () => {
        const r = await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
          resultTypes: ['violations'],
        });
        return r.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
          count: v.nodes.length,
        }));
      });
      for (const v of violations) {
        failures.push(`${route}: axe ${v.id} (${v.count}) e.g. ${v.nodes.join(' | ')}`);
      }
    }
  } catch (e) {
    failures.push(`${route} @${viewport.name}: ${e.message.split('\n')[0]}`);
  } finally {
    await page.close();
  }
}

try {
  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      reducedMotion: 'reduce',
    });
    const queue = [...routes];
    await Promise.all(
      Array.from({ length: CONCURRENCY }, async () => {
        while (queue.length) await checkRoute(context, queue.shift(), viewport);
      }),
    );
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}

if (failures.length) {
  console.error(`Browser check failed (${failures.length}):\n  ${failures.sort().join('\n  ')}`);
  process.exit(1);
}
console.log(`Browser check passed: ${routes.length} routes at ${VIEWPORTS.map((v) => v.width).join(' and ')}px, axe clean.`);
