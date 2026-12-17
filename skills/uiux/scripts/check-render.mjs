#!/usr/bin/env node
// check-render: measure a rendered screen (app or public page) for the visible defects a screenshot read misses.
//
//   node check-render.mjs <url | file.html> [--out DIR] [--widths 375,768,1280] [--scheme light|dark|both]
//                         [--storage-state auth.json] [--selector css] [--steps steps.json] [--wait-for css]
//                         [--allow id,id] [--json]
//
// --wait-for holds measuring until an element matching css is visible (20 s cap), for pages that load their
// data after the document does; without it a slow app screen is measured as its spinner.
//
// --steps runs record-clickthrough's step list (click, clickLabel, wait, scroll, type, press) after load and
// before measuring, so a state behind clicks (an open modal, a nested confirm, a typed search) is what gets
// measured; pair it with --selector '[role=dialog]' to measure only that dialog.
//
// Widths default to 320,375,768,1280. Scheme defaults to both when the page has a dark theme a visitor can reach
// (media query, color-scheme, or a class theme the page wears, switches or scripts), else light; --scheme dark forces it.
// Exit code 1 when any FAIL is not in --allow, else 0 (2 for a usage or load error). Node 22+, no npm.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { Browser, sleep } from '../app-kit/scripts/lib/cdp.mjs';
import { defects, darkSupport, HIDE_DEV_OVERLAYS_CSS, CLICK_HOOK } from '../app-kit/scripts/lib/defects.mjs';
import { runStep } from './lib/steps.mjs';

const args = process.argv.slice(2);
const flag = (name, def) => { const i = args.indexOf('--' + name); if (i === -1) return def; const v = args[i + 1]; args.splice(i, 2); return v; };
const has = (name) => { const i = args.indexOf('--' + name); if (i === -1) return false; args.splice(i, 1); return true; };
const asJson = has('json');
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const outDir = resolve(flag('out', join(tmpdir(), 'uiux-check', stamp)));
const widths = flag('widths', '320,375,768,1280').split(',').map(Number).filter(Boolean);
const schemeArg = flag('scheme', 'both');
const storagePath = flag('storage-state', '');
const selector = flag('selector', '');
const stepsPath = flag('steps', '');
const waitFor = flag('wait-for', '');
const allow = flag('allow', '').split(',').map((s) => s.trim()).filter(Boolean);
const target = args[0];
if (!target || target.startsWith('--') || !widths.length || !['light', 'dark', 'both'].includes(schemeArg)) {
  console.error('usage: node check-render.mjs <url | file.html> [--out DIR] [--widths 375,768,1280] [--scheme light|dark|both] [--storage-state file] [--selector css] [--steps steps.json] [--wait-for css] [--allow id,id] [--json]');
  process.exit(2);
}
let url = target;
if (!/^(https?|file):/i.test(target)) {
  if (!existsSync(resolve(target))) { console.error('No such file: ' + resolve(target)); process.exit(2); }
  url = pathToFileURL(resolve(target)).href;
}
if (stepsPath && !existsSync(stepsPath)) { console.error('No such steps file: ' + stepsPath); process.exit(2); }
let steps = [];
try { steps = stepsPath ? JSON.parse(readFileSync(stepsPath, 'utf8')) : []; } catch (e) { console.error(`Steps file ${stepsPath} is not valid JSON: ${e.message}`); process.exit(2); }
if (!Array.isArray(steps)) { console.error(`Steps file ${stepsPath} must hold a JSON array of steps.`); process.exit(2); }
if (waitFor) steps.unshift({ waitFor });
const HEIGHT = { 320: 568, 375: 812, 390: 844, 414: 896, 768: 1024, 1024: 768, 1280: 800, 1440: 900 };
const CAP = 30;

mkdirSync(outDir, { recursive: true });
const browser = await Browser.launch({ extraArgs: ['--ignore-certificate-errors'] });
if (storagePath) {
  if (!existsSync(storagePath)) { console.error('No such storage state: ' + storagePath); await browser.close(); process.exit(2); }
  const n = await browser.useStorageState(JSON.parse(readFileSync(storagePath, 'utf8')));
  if (!n) console.error('Storage state holds no cookies or localStorage; the page opens signed out.');
}

const runs = [];
let dark = null;
let loadError = null;

async function run(width, scheme) {
  const height = HEIGHT[width] || Math.round(width * 0.625);
  const page = await browser.newPage({ width, height, dsf: 1, mobile: width < 600, scheme });
  const tag = `w${width}-${scheme}`;
  try {
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: CLICK_HOOK });
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = ${JSON.stringify(HIDE_DEV_OVERLAYS_CSS)}; document.documentElement.appendChild(s); });` });
    await page.goto(url, { timeoutMs: 30000, settleMs: 700 });
    await page.eval('document.fonts && document.fonts.ready.then(() => true)').catch(() => {});
    const title = await page.eval('document.title').catch(() => '');
    const finalUrl = await page.eval('location.href').catch(() => url);
    const status = await page.eval(`(performance.getEntriesByType('navigation')[0] || {}).responseStatus || 0`).catch(() => 0);
    if (status >= 400) console.error(`HTTP ${status} at ${width}/${scheme}: this is an error page, not the screen you meant to check.`);
    const loginRe = /\/(wp-)?(login|sign[-_]?in|log-in|auth\/login)(\.php|\/|\?|#|$)/i;
    if (loginRe.test(finalUrl) && !loginRe.test(url)) { console.error(`Redirected to a sign-in page (${finalUrl}) at ${width}/${scheme}: this measured the login screen. Pass --storage-state <saved login> for this host.`); loadError = loadError || new Error('redirected to sign-in: ' + finalUrl); }
    if (dark === null) dark = await page.eval(darkSupport).catch(() => ({}));
    if (scheme === 'dark' && dark.classBased && !dark.media) await page.eval(`document.documentElement.classList.add('dark'); document.documentElement.setAttribute('data-theme', 'dark'); document.documentElement.setAttribute('data-bs-theme', 'dark');`).catch(() => {});
    let stepError = null;
    for (const step of steps) {
      const err = await runStep(page, step, { width, pauseMs: 400 });
      if (err) { stepError = `step ${JSON.stringify(step)}: ${err}`; console.error(`Step ${JSON.stringify(step)} at ${width}/${scheme}: ${err}. Measured the state before it.`); break; }
    }
    if (steps.length) await sleep(700);
    // walk the page so lazy images and scroll reveals have fired before measuring
    const total = await page.eval('Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0)').catch(() => height);
    for (let y = height; y < Math.min(total, height * 14); y += height) { await page.eval(`window.scrollTo(0, ${y})`).catch(() => {}); await sleep(120); }
    await page.eval('window.scrollTo(0, 0)').catch(() => {});
    await sleep(500);
    const pageHeight = await page.eval('Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0)').catch(() => height);
    if (selector) {
      const matched = await page.eval(`document.querySelectorAll(${JSON.stringify(selector)}).length`).catch(() => 0);
      if (!matched) { console.error(`Selector ${selector} matched nothing at ${width}/${scheme} on ${finalUrl}: no element was measured. Pass a selector this page has.`); loadError = loadError || new Error(`selector ${selector} matched nothing`); }
    }
    let found = await page.eval(defects, { selector, phase: 'all' });
    if (pageHeight > height + 40) {
      await page.eval('window.scrollTo(0, document.documentElement.scrollHeight)').catch(() => {});
      await sleep(350);
      const moved = await page.eval('window.scrollY').catch(() => 0);
      if (moved > 20) found = found.concat(await page.eval(defects, { selector, phase: 'hit', label: 'at the bottom of the page' }).catch(() => []));
      await page.eval('window.scrollTo(0, 0)').catch(() => {});
      await sleep(250);
    }
    const top = join(outDir, `${tag}-top.png`), full = join(outDir, `${tag}-full.png`);
    await page.screenshot({ path: top, format: 'png' });
    await page.screenshot({ path: full, format: 'png', fullPage: true });
    const blur = {};
    const priorFilter = await page.eval('document.documentElement.style.filter').catch(() => '');
    for (const px of [8, 20]) {
      await page.eval(`document.documentElement.style.filter = 'blur(${px}px)'`).catch(() => {});
      await sleep(120);
      blur[px] = join(outDir, `${tag}-blur${px}.png`);
      await page.screenshot({ path: blur[px], format: 'png' }).catch(() => { delete blur[px]; });
    }
    await page.eval(`document.documentElement.style.filter = ${JSON.stringify(priorFilter || '')}`).catch(() => {});
    const counts = {};
    for (const f of found) { (counts[f.id] ||= { FAIL: 0, WARN: 0 })[f.level]++; f.width = width; f.scheme = scheme; }
    const shown = [], per = {};
    for (const f of found) { per[f.id + f.level] = (per[f.id + f.level] || 0) + 1; if (per[f.id + f.level] <= CAP) shown.push(f); }
    runs.push({ width, scheme, title, url: finalUrl, status, pageHeight, screenshots: { top, full, blur8: blur[8], blur20: blur[20] }, counts, findings: shown, omitted: found.length - shown.length, consoleErrors: page.consoleErrors.length, ...(stepError && { stepError }) });
  } catch (e) {
    if (!runs.length) loadError = e;
    runs.push({ width, scheme, error: String(e.message || e), findings: [], counts: {} });
  } finally { await page.close(); }
}

try {
  if (schemeArg !== 'dark') for (const w of widths) await run(w, 'light');
  if (!loadError) {
    const wantDark = schemeArg === 'dark' || (schemeArg === 'both' && dark && (dark.media || dark.colorScheme || dark.classReachable));
    if (wantDark) for (const w of widths) await run(w, 'dark');
  }
} finally { await browser.close(); }

if (loadError) { console.error('Could not load ' + url + ': ' + loadError.message); process.exit(2); }

const all = runs.flatMap((r) => r.findings);
const failing = all.filter((f) => f.level === 'FAIL' && !allow.includes(f.id));
const errored = runs.filter((r) => r.error);
const stepFailed = runs.filter((r) => r.stepError);
const exitCode = stepFailed.length ? 2 : failing.length ? 1 : errored.length ? 2 : 0;
const darkSkipped = schemeArg === 'both' && Boolean(dark && dark.classBased && !dark.classReachable && !dark.media && !dark.colorScheme);
const report = { url, at: new Date().toISOString(), outDir, widths, schemes: [...new Set(runs.map((r) => r.scheme))], darkTheme: dark, ...(darkSkipped && { darkSkipped: 'class-based dark theme with no switch, class or theme script on the page; pass --scheme dark to grade it' }), allow, selector: selector || null, exit: exitCode, runs };
writeFileSync(join(outDir, 'report.json'), JSON.stringify(report, null, 2));

if (asJson) console.log(JSON.stringify(report, null, 2));
else {
  console.log(`check-render ${url}  (${report.schemes.join('+')}; ${widths.join(', ')}px)`);
  if (darkSkipped) console.log('INFO dark scheme skipped: the CSS has a class-based dark theme, but nothing on the page turns it on (no dark class now, no theme switch, no theme script). Pass --scheme dark to grade it anyway.');
  const ids = [...new Set(all.map((f) => f.id))].sort();
  const pad = (s, n) => String(s).padEnd(n);
  console.log('\n' + pad('id', 16) + pad('level', 7) + pad('width/scheme', 18) + 'count');
  for (const r of runs) {
    if (r.error) { console.log(pad('error', 16) + pad('', 7) + pad(r.width + '/' + r.scheme, 18) + r.error); continue; }
    for (const id of Object.keys(r.counts).sort()) for (const lvl of ['FAIL', 'WARN']) if (r.counts[id][lvl]) console.log(pad(id, 16) + pad(lvl + (lvl === 'FAIL' && allow.includes(id) ? '*' : ''), 7) + pad(r.width + '/' + r.scheme, 18) + r.counts[id][lvl]);
  }
  console.log('\nFindings (first per id and level):');
  for (const id of ids) for (const lvl of ['FAIL', 'WARN']) {
    const hit = all.find((f) => f.id === id && f.level === lvl);
    if (hit) console.log(`  [${lvl}] ${id} @${hit.width}/${hit.scheme} ${hit.selector}\n         ${hit.message}\n         fix: ${hit.fix}`);
  }
  console.log('\nScreenshots:');
  for (const r of runs) if (r.screenshots) console.log('  ' + r.screenshots.top + '\n  ' + r.screenshots.full);
  const blurred = runs.filter((r) => r.screenshots && (r.screenshots.blur8 || r.screenshots.blur20));
  if (blurred.length) console.log('\nBlur check (open these: at 8px the main element and the groups should still separate; 20px shows any hierarchy you did not intend):\n' + blurred.flatMap((r) => [r.screenshots.blur8, r.screenshots.blur20].filter(Boolean).map((p) => '  ' + p)).join('\n'));
  console.log('\nreport: ' + join(outDir, 'report.json'));
  const warns = all.filter((f) => f.level === 'WARN' && !allow.includes(f.id));
  const warnNote = warns.length ? `; ${warns.length} WARN to fix or name as exemptions (ids: ${[...new Set(warns.map((f) => f.id))].join(', ')})` : '';
  const errNote = errored.length ? `; INCOMPLETE: ${errored.length} run(s) errored (${errored.map((r) => r.width + '/' + r.scheme).join(', ')}), so those widths were not checked` : '';
  const stepNote = stepFailed.length ? `STEPS FAILED at ${stepFailed.map((r) => r.width + '/' + r.scheme).join(', ')} (${stepFailed[0].stepError}), so those runs measured the state before the failed step; ` : '';
  console.log(stepNote + (failing.length ? `FAIL: ${failing.length} finding(s) not allowed (ids: ${[...new Set(failing.map((f) => f.id))].join(', ')})` : errored.length || stepFailed.length ? 'NOT CHECKED IN FULL: 0 FAIL in what was measured' : 'PASS: 0 FAIL' + (allow.length ? ' (allowed: ' + allow.join(', ') + ')' : '')) + errNote + warnNote);
}
process.exit(exitCode);
