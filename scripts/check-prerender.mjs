// Verifies the output of scripts/prerender.mjs after `npm run build`.
//
// A broken prerender fails quietly: the site still works in a browser, but
// shared links preview as the home page (or 404 on Netlify if a rewrite
// points at a missing file). This checks, for every route in the sitemap:
//   - dist/<route>.html exists, with one <title> and its own canonical URL;
//   - dist/_redirects rewrites the route to that file, above the catch-all;
//   - experiments point og:image at a PNG that exists and is 1200×630.
import { readFile, stat } from 'node:fs/promises';
import { JSDOM } from 'jsdom';

const SITE = 'https://ianalloway.xyz';
const fail = [];
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const routes = [...sitemap.matchAll(/<loc>https:\/\/ianalloway\.xyz(\/[^<]*)<\/loc>/g)]
  .map((m) => m[1])
  // Static folders and files (papers, résumé) serve themselves.
  .filter((p) => p !== '/' && !p.endsWith('/') && !/\.[a-z]+$/.test(p));

const redirects = (await readFile('dist/_redirects', 'utf8')).split('\n');
const catchAll = redirects.findIndex((l) => l.startsWith('/*'));

let cards = 0;
for (const route of routes) {
  const file = `dist${route}.html`;
  let html;
  try {
    html = await readFile(file, 'utf8');
  } catch {
    fail.push(`${route}: ${file} was not generated`);
    continue;
  }
  const { document } = new JSDOM(html).window;
  const titles = document.querySelectorAll('title');
  if (titles.length !== 1) fail.push(`${route}: expected 1 <title>, found ${titles.length}`);
  const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href');
  if (canonical !== `${SITE}${route}`) fail.push(`${route}: canonical is ${canonical}`);

  const rule = redirects.findIndex((l) => l.split(/\s+/)[0] === route);
  if (rule < 0 || rule > catchAll || !redirects[rule].includes(`${route}.html`)) {
    fail.push(`${route}: no rewrite to ${route}.html above the catch-all in _redirects`);
  }

  const image = document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '';
  if (image.startsWith(`${SITE}/og/`)) {
    const png = `dist${image.slice(SITE.length)}`;
    try {
      const head = (await readFile(png)).subarray(0, 24);
      const [w, h] = [head.readUInt32BE(16), head.readUInt32BE(20)];
      if (w !== 1200 || h !== 630) fail.push(`${route}: ${png} is ${w}×${h}, not 1200×630`);
      if ((await stat(png)).size < 5_000) fail.push(`${route}: ${png} looks empty`);
      cards++;
    } catch {
      fail.push(`${route}: og:image ${png} is missing`);
    }
  }
}

if (fail.length) {
  console.error(`Prerender check failed:\n  ${fail.join('\n  ')}`);
  process.exit(1);
}
console.log(`Prerender check passed: ${routes.length} routes, ${cards} share cards.`);
