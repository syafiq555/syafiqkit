#!/usr/bin/env node
// Runs `impeccable detect` on a page behind a login. The detector takes no cookies and its --cdp
// mode neither navigates nor resizes, so this opens the page signed in, at each width, and points it there.
//   node detect-signed-in.mjs <url> --storage-state auth.json [--widths 1280,390] [--scheme light|dark]
//        [--steps steps.json] [--allow-password-field] [--out DIR]
// --steps takes the file record-clickthrough.mjs reads (waitFor, click, type...), for a slow page or a
// state behind a click. --allow-password-field is for a page that has one of its own (a change-password
// form); any other page showing one is taken for a sign-in form. Exit 0 no findings, 1 findings, 2 a width could not be scanned.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { Browser } from '../app-kit/scripts/lib/cdp.mjs';
import { runStep } from './lib/steps.mjs';

const args = process.argv.slice(2);
const flag = (name, fallback = '') => {
  const i = args.indexOf('--' + name);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : fallback;
};
const fail = (message) => {
  console.error(message);
  process.exit(2);
};
// A parse error quotes the file, and a login file holds live cookies, so its text stays out of the message.
const readJson = (path, what, fix = '') => {
  if (!existsSync(path)) fail(`No such ${what}: ${path}${fix}`);
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return fail(`The ${what} ${path} is not valid JSON${fix}`);
  }
};

const url = args[0] && !args[0].startsWith('--') ? args[0] : '';
const storage = flag('storage-state');
const widths = flag('widths', '1280,390').split(',').map(Number);
const scheme = flag('scheme', 'light');
const allowPassword = args.includes('--allow-password-field');
const out = flag('out') && resolve(flag('out'));

if (!url || !storage) fail('usage: node detect-signed-in.mjs <url> --storage-state <auth.json from save-login.mjs> [--widths 1280,390] [--scheme light|dark] [--steps steps.json] [--allow-password-field] [--out DIR]');
if (!URL.canParse(url)) fail('Not a full URL: ' + url);
if (widths.some((width) => !(width > 0))) fail('--widths takes numbers, such as 1280,390');
if (!['light', 'dark'].includes(scheme)) fail('--scheme is light or dark');

const saveAgain = '. Save one with save-login.mjs, in this folder';
const state = readJson(storage, 'saved login', saveAgain);
const steps = flag('steps') ? readJson(flag('steps'), 'steps file') : [];
if (!Array.isArray(steps)) fail('The steps file must hold a JSON array');

const listOf = (value) => Array.isArray(value) ? value.filter((entry) => entry && typeof entry === 'object') : [];
const host = new URL(url).hostname;
const savedFor = [
  ...listOf(state?.cookies).map((cookie) => String(cookie.domain || '').replace(/^\./, '')),
  ...listOf(state?.origins).map((entry) => URL.canParse(entry.origin) ? new URL(entry.origin).hostname : ''),
].filter(Boolean);
const signedInto = (name) => savedFor.some((domain) => name === domain || name.endsWith('.' + domain));
if (!signedInto(host)) {
  fail(`This saved login is for ${[...new Set(savedFor)].join(', ') || 'no site'}, not ${host}${saveAgain}`);
}

const onWindows = process.platform === 'win32';
const launcher = join(dirname(fileURLToPath(import.meta.url)), '../../impeccable/scripts', onWindows ? 'impeccable.cmd' : 'impeccable');
const signInPath = /\/(wp-)?(log[-_]?(in|on)|sign[-_]?(in|on)|session\/new|sessions\/new|oauth2?|sso|auth)(\.\w+|\/|\?|#|$)/i;

const checkLanded = async (page) => {
  const landed = new URL(await page.eval('location.href'));
  const status = await page.eval(`(performance.getEntriesByType('navigation')[0] || {}).responseStatus || 0`).catch(() => 0);
  const asksPassword = await page.eval(() => [...document.querySelectorAll('input[type=password]')].some((field) => field.getClientRects().length > 0));
  if (landed.hostname !== host && !signedInto(landed.hostname)) throw new Error(`redirected to another site (${landed.origin}), which is usually its sign-in page${saveAgain}`);
  if (landed.pathname !== new URL(url).pathname && signInPath.test(landed.pathname)) throw new Error(`redirected to a sign-in page (${landed.pathname})${saveAgain}`);
  if (asksPassword && !allowPassword) throw new Error(`a password field shows at ${landed.pathname}, so this looks like a sign-in form${saveAgain}, or pass --allow-password-field if the page has its own`);
  if (status >= 400) throw new Error(`the page answered HTTP ${status}`);
  return landed;
};

const scan = async (browser, width) => {
  const page = await browser.newPage({ width, height: width < 768 ? 844 : 900, mobile: width < 768, scheme });
  try {
    if (await page.goto(url, { settleMs: 1200 }) === 'timeout') throw new Error('the page was still loading after 25 seconds');
    await checkLanded(page);
    for (const step of steps) {
      const error = await runStep(page, step, { width, pauseMs: 400 });
      if (error) throw new Error(`step ${steps.indexOf(step) + 1} (${Object.keys(step).join(', ')}): ${error}`);
    }
    const landed = await checkLanded(page);
    // The only page open is picked by its host, and a host can hold `&`, which a Windows shell would run.
    if (!/^[\w.:[\]-]+$/.test(landed.host)) throw new Error('unsupported characters in the host ' + landed.host);
    const run = spawnSync(onWindows ? `"${launcher}"` : launcher, ['detect', '--cdp', new URL(browser.ws.url).port, '--target', landed.host, '--json'], { encoding: 'utf8', timeout: 90000, shell: onWindows });
    let findings;
    try {
      findings = JSON.parse(run.stdout);
    } catch {}
    if (!Array.isArray(findings)) throw new Error('the detector gave no findings list: ' + (run.error?.message || run.stderr || `exit ${run.status}`).trim());
    return { width, url: landed.href, findings };
  } finally {
    await page.close().catch(() => {});
  }
};

let browser;
let code = 0;
try {
  if (out) mkdirSync(out, { recursive: true });
  browser = await Browser.launch({ extraArgs: ['--ignore-certificate-errors'] });
  await browser.useStorageState(state);
  for (const width of widths) {
    try {
      const result = await scan(browser, width);
      console.log(`w${width}: ${result.findings.length} finding(s) on ${result.url}`);
      for (const f of result.findings) console.log(`  [${f.severity}] ${f.antipattern}  ${f.selector || ''}\n      ${f.snippet || f.description || ''}`);
      if (out) writeFileSync(join(out, `detect-${width}.json`), JSON.stringify(result, null, 2));
      if (result.findings.length) code = Math.max(code, 1);
    } catch (error) {
      console.error(`w${width}: not scanned: ${error.message}`);
      code = 2;
    }
  }
  if (out) console.log('JSON: ' + out);
} catch (error) {
  console.error('Could not run: ' + error.message);
  code = 2;
} finally {
  await browser?.close();
}
process.exit(code);
