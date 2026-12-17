#!/usr/bin/env node
// render-layout-options: show two or three layout directions for an existing screen without building them,
// by rearranging the live page's own elements in a headless browser and capturing each option.
//
//   node render-layout-options.mjs <url> --options options.mjs [--storage-state auth.json] [--widths 1280,375]
//                                  [--wait-for css] [--out DIR] [--no-current] [--crop 1400]
//
// options.mjs default-exports an array of { name, css?, run? }:
//   name   folder-safe id, also the caption on the contact sheet (two-columns, tabs)
//   css    a stylesheet string added to the page
//   run    a function (arrow, function or method shorthand) run inside the page after load and --wait-for; it is
//          sent as source, so it can't use variables from options.mjs. It moves, wraps or hides the page's
//          existing elements and may be async
// Today's screen is captured first as "current" (skip with --no-current), so every option sits beside it.
// Writes <out>/<name>/w<width>-light-full.png and -top.png per option and width, then one contact sheet per
// width (<out>/sheet-w<width>.png) through contact-sheet.mjs. Exit 2 on a usage or load error, a --wait-for miss,
// or an option whose run throws: that capture is named under "Not captured" and the sheet line lists it as
// MISSING. Node 22+, no npm.
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { Browser } from '../app-kit/scripts/lib/cdp.mjs';
import { HIDE_DEV_OVERLAYS_CSS } from '../app-kit/scripts/lib/defects.mjs';
import { runStep } from './lib/steps.mjs';

const args = process.argv.slice(2);
const flag = (name, def) => { const i = args.indexOf('--' + name); if (i === -1) return def; const v = args[i + 1]; args.splice(i, 2); return v; };
const has = (name) => { const i = args.indexOf('--' + name); if (i === -1) return false; args.splice(i, 1); return true; };
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const outDir = resolve(flag('out', join(tmpdir(), 'uiux-layout-options', stamp)));
const widths = flag('widths', '1280,375').split(',').map(Number).filter(Boolean);
const optionsPath = flag('options', '');
const storagePath = flag('storage-state', '');
const waitFor = flag('wait-for', '');
const crop = flag('crop', '1400');
const withCurrent = !has('no-current');
const url = args[0];
const usage = 'usage: node render-layout-options.mjs <url> --options options.mjs [--storage-state auth.json] [--widths 1280,375] [--wait-for css] [--out DIR] [--no-current] [--crop 1400]';
if (!url || !/^(https?|file):/i.test(url) || !optionsPath || !widths.length) { console.error(usage); process.exit(2); }
if (!existsSync(optionsPath)) { console.error('No such options file: ' + optionsPath); process.exit(2); }

const loaded = (await import(pathToFileURL(resolve(optionsPath)).href)).default;
if (!Array.isArray(loaded) || !loaded.length || loaded.some((o) => !o || !/^[\w-]+$/.test(o.name || '') || (o.run && typeof o.run !== 'function'))) {
  console.error('options.mjs must default-export a non-empty array of { name, css?, run? }, each name made of letters, digits, - or _, and run a function.');
  process.exit(2);
}
const options = [...(withCurrent ? [{ name: 'current' }] : []), ...loaded];
const HEIGHT = { 320: 568, 375: 812, 390: 844, 414: 896, 768: 1024, 1024: 768, 1280: 800, 1440: 900 };

mkdirSync(outDir, { recursive: true });
const browser = await Browser.launch({ extraArgs: ['--ignore-certificate-errors'] });
if (storagePath) {
  if (!existsSync(storagePath)) { console.error('No such storage state: ' + storagePath); await browser.close(); process.exit(2); }
  const n = await browser.useStorageState(JSON.parse(readFileSync(storagePath, 'utf8')));
  if (!n) console.error('Storage state holds no cookies or localStorage; the page opens signed out.');
}

const failed = [];
const loginRe = /\/(wp-)?(login|sign[-_]?in|log-in|auth\/login)(\.php|\/|\?|#|$)/i;
for (const width of widths) {
  for (const option of options) {
    const page = await browser.newPage({ width, height: HEIGHT[width] || Math.round(width * 0.625), dsf: 1, mobile: width < 600, scheme: 'light' });
    const dir = join(outDir, option.name);
    mkdirSync(dir, { recursive: true });
    for (const shot of ['top', 'full']) rmSync(join(dir, `w${width}-light-${shot}.png`), { force: true });
    try {
      await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = ${JSON.stringify(HIDE_DEV_OVERLAYS_CSS)}; document.documentElement.appendChild(s); });` });
      await page.goto(url, { timeoutMs: 30000, settleMs: 700 });
      const finalUrl = await page.eval('location.href').catch(() => url);
      if (loginRe.test(finalUrl) && !loginRe.test(url)) throw new Error(`redirected to sign-in (${finalUrl}): pass --storage-state with a fresh save-login file`);
      const waitError = waitFor && await runStep(page, { waitFor }, { width, pauseMs: 0 });
      if (waitError) throw new Error(`--wait-for ${waitFor}: ${waitError}`);
      await page.eval('document.fonts && document.fonts.ready.then(() => true)').catch(() => {});
      if (option.css) await page.eval(`void document.head.appendChild(Object.assign(document.createElement('style'), { textContent: ${JSON.stringify(option.css)} }))`);
      if (option.run) {
        const source = option.run.toString();
        await page.eval(/^(async\s+)?run\s*\(/.test(source) ? `({ ${source} }).run()` : `(${source})()`);
      }
      await page.eval('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))').catch(() => {});
      const full = join(dir, `w${width}-light-full.png`);
      await page.screenshot({ path: join(dir, `w${width}-light-top.png`), format: 'png' });
      await page.screenshot({ path: full, format: 'png', fullPage: true });
      console.log(`${option.name} w${width}: ${full}`);
    } catch (e) {
      failed.push(`${option.name} w${width}: ${e.message}`);
    } finally {
      await page.close().catch(() => {});
    }
  }
}
await browser.close();

const sheetScript = fileURLToPath(new URL('./contact-sheet.mjs', import.meta.url));
for (const width of widths) {
  const tiles = options.filter((o) => existsSync(join(outDir, o.name, `w${width}-light-full.png`)));
  const missing = options.filter((o) => !tiles.includes(o)).map((o) => o.name);
  if (tiles.length < 2) { failed.push(`sheet w${width}: fewer than two captures, no sheet made`); continue; }
  const sheet = join(outDir, `sheet-w${width}.png`);
  try {
    execFileSync(process.execPath, [sheetScript, ...tiles.map((o) => join(outDir, o.name)), '--capture', `w${width}-light-full`, '--crop', crop, '--out', sheet], { stdio: ['ignore', 'ignore', 'inherit'] });
    console.log(`sheet w${width}: ${sheet} (${tiles.map((o) => o.name).join(' | ')})${missing.length ? `, MISSING ${missing.join(', ')}` : ''}`);
  } catch { failed.push(`sheet w${width}: contact-sheet.mjs failed`); }
}
if (failed.length) { console.error('\nNot captured:\n  ' + failed.join('\n  ')); process.exit(2); }
console.log('\nOpen each sheet before offering the options: a moved element can leave a gap or an orphaned heading the script cannot see.');
