// Draws one 1200×630 share card for an experiment: satori lays out the
// element tree as SVG (text becomes paths, so no font is needed at raster
// time) and resvg-wasm turns it into a PNG. Both are pure JS/WASM, so the
// build has no platform-specific binaries.
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createElement as h } from 'react';
import satori from 'satori';
import { Resvg, initWasm } from '@resvg/resvg-wasm';

const require = createRequire(import.meta.url);
const fontFile = (weight) =>
  require.resolve(`@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-${weight}-normal.woff`);

// Same palette as the .rd-site pages (src/index.css).
const C = {
  paper: '#0b0c0a',
  panel: '#11130e',
  ink: '#f3f1e8',
  signal: '#d7ff5f',
  muted: '#9a9e8c',
  faint: '#7c8072',
  line: 'rgba(243, 241, 232, 0.14)',
};

// IBM Plex Mono's Latin subset has no Greek; spell the two that titles use.
const plain = (text) => text.replace(/λ/g, 'lambda').replace(/π/g, 'pi');

let fonts;
export async function initCards() {
  await initWasm(readFile(require.resolve('@resvg/resvg-wasm/index_bg.wasm')));
  fonts = await Promise.all(
    [400, 600].map(async (weight) => ({
      name: 'Plex',
      data: await readFile(fontFile(weight)),
      weight,
      style: 'normal',
    })),
  );
}

/** @param {{ path: string, title: string, category: string }} e */
export async function renderCard(e, categoryLabel) {
  const [head, ...rest] = plain(e.title).split(' — ');
  const tagline = rest.join(' — ');
  const headSize = head.length > 28 ? 64 : 78;

  // Fixed 1200×630 frame: a 14px signal bar, then a content column with
  // explicit size (satori adds padding outside percentage sizes).
  const BAR = 14;
  const PAD_X = 72;
  const PAD_Y = 60;
  const card = h(
    'div',
    {
      style: {
        width: 1200,
        height: 630,
        display: 'flex',
        background: C.paper,
        backgroundImage: 'radial-gradient(circle at 88% 8%, rgba(215,255,95,0.10), transparent 420px)',
        color: C.ink,
        fontFamily: 'Plex',
      },
    },
    h('div', { style: { width: BAR, height: 630, background: C.signal } }),
    h(
      'div',
      {
        style: {
          width: 1200 - BAR - 2 * PAD_X,
          height: 630 - 2 * PAD_Y,
          margin: `${PAD_Y}px ${PAD_X}px`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        },
      },
      h(
        'div',
        { style: { display: 'flex', justifyContent: 'space-between', fontSize: 22, letterSpacing: 3 } },
        h('div', { style: { display: 'flex', color: C.muted } }, 'IAN ALLOWAY / LAB'),
        h('div', { style: { display: 'flex', color: C.signal } }, categoryLabel.toUpperCase()),
      ),
      h(
        'div',
        { style: { display: 'flex', flexDirection: 'column' } },
        h(
          'div',
          { style: { display: 'flex', fontSize: headSize, fontWeight: 600, lineHeight: 1.08, letterSpacing: -1, maxWidth: 1000 } },
          head,
        ),
        tagline
          ? h(
              'div',
              { style: { display: 'flex', marginTop: 24, fontSize: 34, lineHeight: 1.3, color: C.muted, maxWidth: 1000 } },
              tagline,
            )
          : null,
      ),
      h(
        'div',
        {
          style: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 28,
            borderTop: `1px solid ${C.line}`,
            fontSize: 24,
          },
        },
        h('div', { style: { display: 'flex', color: C.signal } }, `ianalloway.xyz${e.path}`),
        h('div', { style: { display: 'flex', color: C.faint } }, 'interactive · runs in your browser'),
      ),
    ),
  );

  const svg = await satori(card, { width: 1200, height: 630, fonts });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}
