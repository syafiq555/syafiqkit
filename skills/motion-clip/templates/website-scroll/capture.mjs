import { createRequire } from 'node:module';
import { mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(join(process.env.PLAYWRIGHT_DIR ?? process.cwd(), 'package.json'));
const { chromium } = require('playwright');

const VARIANTS = [
  { key: 'a', url: 'https://example.com/' },
];
const READY = null;
const HEADER = 'header';
const TAP = { selector: 'main a', part: 'phone', at: 2.9 };
const MARKS = {
  prices: { selector: 'main', at: 0.3 },
  pricesFar: { selector: 'main', at: -0.9 },
  contact: { selector: 'footer', at: 0 },
};
const PARTS = {
  phone: {
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, animRate: 0.5,
    keys: [
      { t: 0, y: 0 }, { t: 1.4, y: 0 },
      { t: 2.4, y: 'prices' }, { t: 3.6, y: 'prices' },
      { t: 4.6, y: 'pricesFar' },
      { t: 6.0, y: 'contact', cut: true }, { t: 7.4, y: 'contact' },
    ],
  },
  laptop: {
    viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, isMobile: false, hasTouch: false, animRate: 0.4,
    keys: [
      { t: 0, y: 0 }, { t: 1.3, y: 0 },
      { t: 2.3, y: 'prices' }, { t: 3.1, y: 'prices' },
      { t: 6.0, y: 'pricesFar' },
    ],
  },
};

const FPS = 30;
const STEADY_CSS = 'html { scroll-behavior: auto !important; scrollbar-width: none; } ::-webkit-scrollbar { display: none; }';
const only = process.argv[2] ? process.argv[2].split(',') : VARIANTS.map((v) => v.key);
const parts = process.argv[3] ? process.argv[3].split(',') : Object.keys(PARTS);
const smooth = (x) => x * x * x * (x * (x * 6 - 15) + 10);

function timeline(keys, marks) {
  const ys = keys.map((k) => ({ ...k, y: typeof k.y === 'string' ? marks[k.y] : k.y }));
  const missing = keys.filter((k) => typeof k.y === 'string' && !(k.y in marks)).map((k) => k.y);
  if (missing.length) throw new Error(`timeline names marks that MARKS lacks: ${missing.join(', ')}`);
  const frames = Math.round(ys[ys.length - 1].t * FPS);
  return Array.from({ length: frames }, (_, i) => {
    const t = i / FPS;
    const k = ys.findIndex((p) => p.t > t);
    if (k <= 0) return ys[k === 0 ? 0 : ys.length - 1].y;
    const a = ys[k - 1], b = ys[k];
    if (b.cut) return a.y;
    return a.y + (b.y - a.y) * smooth((t - a.t) / (b.t - a.t));
  });
}

function holdAt(keys, t) {
  const k = keys.findIndex((p) => p.t > t);
  return k > 0 && keys[k - 1].y === keys[k].y && !keys[k].cut;
}

async function open(page) {
  if (READY) await page.waitForFunction(READY);
  await page.addStyleTag({ content: STEADY_CSS });
  await page.evaluate(async () => {
    for (const el of document.querySelectorAll('[loading="lazy"]')) el.loading = 'eager';
    await Promise.all([...document.images].map((im) => im.decode().catch(() => {})));
  });
}

const measure = ({ marks, header }) => {
  const head = (header && document.querySelector(header)?.getBoundingClientRect().height) || 0;
  const max = document.documentElement.scrollHeight - innerHeight;
  return Object.fromEntries(Object.entries(marks).map(([name, { selector, at }]) => {
    const el = document.querySelector(selector);
    if (!el) throw new Error(`mark ${name}: nothing matches ${selector}`);
    const y = el.getBoundingClientRect().top + scrollY - head - at * innerHeight;
    return [name, Math.max(0, Math.min(max, Math.round(y)))];
  }));
};

const metaFile = 'assets/footage/meta.json';
const meta = (() => { try { return JSON.parse(readFileSync(metaFile, 'utf8')); } catch { return {}; } })();
const browser = await chromium.launch();

for (const variant of VARIANTS.filter((v) => only.includes(v.key))) {
  for (const part of parts) {
    const P = PARTS[part];
    const tapAt = TAP && TAP.part === part ? TAP.at : null;
    if (tapAt != null && !holdAt(P.keys, tapAt)) throw new Error(`${part}: TAP.at ${tapAt} s is not inside a hold, so the tap point would move`);
    const dir = `assets/footage/${variant.key}-${part}`;
    const ctx = await browser.newContext({ viewport: P.viewport, deviceScaleFactor: P.deviceScaleFactor, isMobile: P.isMobile, hasTouch: P.hasTouch, reducedMotion: 'no-preference' });
    const page = await ctx.newPage();
    page.on('response', (r) => r.status() >= 400 && console.warn('HTTP', r.status(), r.url()));
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Animation.enable');

    await page.goto(variant.url, { waitUntil: 'networkidle' });
    await open(page);
    if (tapAt != null) await page.locator(TAP.selector).first().click({ force: true });
    const marks = await page.evaluate(measure, { marks: MARKS, header: HEADER });
    const ys = timeline(P.keys, marks);

    await cdp.send('Animation.setPlaybackRate', { playbackRate: P.animRate });
    await page.goto(variant.url, { waitUntil: 'networkidle' });
    await open(page);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });

    let tap = null;
    const started = Date.now();
    for (let i = 0; i < ys.length; i++) {
      if (tapAt != null && i === Math.round(tapAt * FPS)) {
        const target = page.locator(TAP.selector).first();
        const box = await target.boundingBox();
        tap = { frame: i, x: (box.x + box.width / 2) / P.viewport.width, y: (box.y + box.height / 2) / P.viewport.height };
        await target.click({ force: true });
        await page.mouse.move(-10, -10).catch(() => {});
      }
      await page.evaluate(async (y) => {
        window.scrollTo(0, y);
        const raf = () => new Promise((r) => requestAnimationFrame(r));
        await raf(); await raf();
        await Promise.all([...document.querySelectorAll('video')].map((v) => (v.seeking ? new Promise((r) => v.addEventListener('seeked', r, { once: true })) : null)));
      }, ys[i]);
      await page.screenshot({ path: `${dir}/${String(i + 1).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 88 });
    }
    const msPerFrame = Math.round((Date.now() - started) / ys.length);
    meta[`${variant.key}-${part}`] = { n: ys.length, tap, msPerFrame, marks };
    writeFileSync(metaFile, JSON.stringify(meta, null, 2));
    const ideal = (1000 / FPS / P.animRate).toFixed(0);
    console.log(variant.key, part, ys.length, 'frames', msPerFrame, `ms/frame (animRate ${P.animRate} wants ~${ideal})`, JSON.stringify(marks), tap ? `tap ${JSON.stringify(tap)}` : '');
    await ctx.close();
  }
}
await browser.close();
