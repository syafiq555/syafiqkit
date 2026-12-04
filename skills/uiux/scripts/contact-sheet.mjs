#!/usr/bin/env node
// contact-sheet.mjs: put several screen captures side by side in one PNG, so a
// set of screens (directions, pages, rounds) is compared and read as one image.
//
//   node contact-sheet.mjs <check-render --out dir | png> ... [--capture w375-light-full]
//        [--crop 1400] [--columns N] [--gap 20] [--max 2000] [--no-labels] [--out sheet.png]
//
// A folder argument takes its <capture>.png (check-render names: w375-light-top,
// w1280-dark-full, w375-light-blur8 ...); a .png argument is used as is. Each tile
// keeps the top --crop source pixels and is scaled so the whole sheet stays within
// --max pixels on its longer side (the Read tool downsamples anything larger).

import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { Browser } from '../app-kit/scripts/lib/cdp.mjs';

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const at = argv.indexOf(name);
  return at === -1 ? fallback : argv[at + 1];
};
const valueFlags = new Set(['--capture', '--crop', '--columns', '--gap', '--max', '--out']);
const inputs = argv.filter((arg, i) => !arg.startsWith('--') && !valueFlags.has(argv[i - 1]));

if (inputs.length === 0 || argv.includes('--help')) {
  console.error('Usage: node contact-sheet.mjs <capture dir | png> ... [--capture w375-light-full] [--crop 1400] [--columns N] [--gap 20] [--max 2000] [--no-labels] [--out sheet.png]');
  process.exit(2);
}

const capture = flag('--capture', 'w375-light-full');
const crop = Number(flag('--crop', '1400'));
const gap = Number(flag('--gap', '20'));
const max = Number(flag('--max', '2000'));
const columns = Math.max(1, Math.min(inputs.length, Number(flag('--columns', String(inputs.length)))));
const labels = !argv.includes('--no-labels');
const out = resolve(flag('--out', join(tmpdir(), `contact-sheet-${Date.now()}.png`)));

const tiles = inputs.map((input) => {
  const path = resolve(input);
  const file = existsSync(path) && statSync(path).isDirectory() ? join(path, `${capture}.png`) : path;

  if (!existsSync(file)) {
    console.error(`Not found: ${file}`);
    process.exit(2);
  }

  return { file, label: basename(statSync(path).isDirectory() ? path : dirname(path)) + (statSync(path).isDirectory() ? '' : ` / ${basename(path, '.png')}`) };
});

const rows = Math.ceil(tiles.length / columns);
const html = `<!doctype html><meta charset="utf-8"><style>
  html,body{margin:0;background:#fff;font:600 14px system-ui,sans-serif;color:#222}
  .grid{display:grid;grid-template-columns:repeat(${columns},var(--w));gap:${gap}px;padding:${gap}px;width:max-content}
  .tile{width:var(--w)} .crop{overflow:hidden;border:1px solid #ddd}
  .crop img{display:block;width:100%} .label{padding:6px 0 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
</style><div class="grid">${tiles.map((t) => `<div class="tile"><div class="crop"><img src="${pathToFileURL(t.file).href}"></div>${labels ? `<div class="label">${t.label.replace(/</g, '&lt;')}</div>` : ''}</div>`).join('')}</div>
<script>
  window.layout = async (crop, columns, rows, gap, max, labelHeight) => {
    const imgs = [...document.images];
    await Promise.all(imgs.map((i) => i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; })));
    const srcW = Math.max(...imgs.map((i) => i.naturalWidth || 1));
    const srcH = Math.min(crop, Math.max(...imgs.map((i) => i.naturalHeight || 1)));
    const byWidth = (max - gap * (columns + 1)) / columns;
    const byHeight = ((max - gap * (rows + 1) - labelHeight * rows) / rows) * (srcW / srcH);
    const w = Math.floor(Math.min(srcW, byWidth, byHeight));
    document.documentElement.style.setProperty('--w', w + 'px');
    imgs.forEach((i) => { i.parentElement.style.height = Math.round(Math.min(crop, i.naturalHeight) * w / (i.naturalWidth || 1)) + 'px'; });
    const grid = document.querySelector('.grid').getBoundingClientRect();
    return { width: Math.ceil(grid.width), height: Math.ceil(grid.height), tileWidth: w };
  };
</script>`;

const htmlPath = join(tmpdir(), `contact-sheet-${process.pid}.html`);
writeFileSync(htmlPath, html);
mkdirSync(dirname(out), { recursive: true });

const browser = await Browser.launch({ extraArgs: ['--allow-file-access-from-files'] });

try {
  const page = await browser.newPage({ width: max, height: max, dsf: 1, mobile: false, scheme: 'light' });

  try {
    await page.goto(pathToFileURL(htmlPath).href, { timeoutMs: 30000, settleMs: 200 });
    const size = await page.eval(`window.layout(${crop}, ${columns}, ${rows}, ${gap}, ${max}, ${labels ? 32 : 0})`);
    await page.send('Emulation.setDeviceMetricsOverride', { width: size.width, height: size.height, deviceScaleFactor: 1, mobile: false });
    await page.screenshot({ path: out, format: 'png' });
    console.log(`${out}  ${size.width}x${size.height}px, ${tiles.length} tiles at ${size.tileWidth}px wide, ${Math.round(statSync(out).size / 1024)} KB`);
  } finally {
    await page.close();
  }
} finally {
  await browser.close();
}
