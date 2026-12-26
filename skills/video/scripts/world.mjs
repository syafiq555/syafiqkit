// Renders a page that exposes window.seek(t) and sets window.done into an MP4 with real motion blur: see the usage line below.
// Frames are drawn at --sub frames a second, then ffmpeg blends 3 neighbours (weights 1 2 1) down to --fps.
import { createRequire } from 'node:module';
import { mkdirSync, rmSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';

const die = (m) => { console.error(`world.mjs: ${m}`); process.exit(1); };
const args = process.argv.slice(2);
const flag = (name, fallback) => { const i = args.indexOf(name); if (i < 0) return fallback; const v = args[i + 1]; args.splice(i, 2); return v; };
const audio = flag('--audio', null), sub = +flag('--sub', 90), fps = +flag('--fps', 30), size = flag('--size', '1080x1920');
const stillsAt = args.indexOf('--stills');
let stills = null;
if (stillsAt >= 0) {
  let end = stillsAt + 1;
  while (end < args.length && !args[end].startsWith('--')) end += 1;
  stills = args.splice(stillsAt, end - stillsAt).slice(1).map(Number);
}
const [pageArg, secondsArg, outArg] = args;
if (!pageArg) die('usage: node world.mjs <page.html> <seconds> <out.mp4> [--audio score.wav] [--stills t1 t2 ...]');
if (!stills && (!(+secondsArg > 0) || !outArg)) die('needs <seconds> and <out.mp4> (or --stills)');
if (!process.env.PLAYWRIGHT_DIR) die('set PLAYWRIGHT_DIR to a folder whose package.json has playwright (npm i playwright there once)');
if (sub % fps) die(`--sub ${sub} must be a multiple of --fps ${fps}, or the blend drifts off the output frames`);
const [W, H] = size.split('x').map(Number);
const page = resolve(pageArg);
if (!existsSync(page)) die(`no such page: ${page}`);
const { chromium } = createRequire(`${resolve(process.env.PLAYWRIGHT_DIR)}/package.json`)('playwright');

const work = resolve(dirname(page), 'out', stills ? 'world-stills' : 'world-frames');
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const p = await browser.newPage({ viewport: { width: W, height: H } });
p.on('pageerror', (e) => console.error(`page error: ${e.message}`));
p.on('requestfailed', (r) => console.error(`missing file: ${r.url()}`));
await p.goto(`file://${page}`);
await p.waitForFunction('window.done', null, { timeout: 60000 }).catch(() => die('the page never set window.done: it must define window.seek(t) and set window.done = true once fonts and pictures are ready'));
if (stills) {
  for (const t of stills) { await p.evaluate((x) => window.seek(x), t); await p.screenshot({ path: `${work}/${t.toFixed(2).padStart(7, '0')}.png` }); }
  await browser.close();
  console.log(`stills: ${work}`);
  process.exit(0);
}
const frames = Math.round(+secondsArg * sub);
for (let i = 0; i < frames; i++) {
  await p.evaluate((x) => window.seek(x), i / sub);
  await p.screenshot({ path: `${work}/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 });
}
await browser.close();
const out = resolve(outArg);
mkdirSync(dirname(out), { recursive: true });
const filter = `[0]tmix=frames=3:weights=1 2 1,fps=${fps},format=yuv420p[v]`;
const ff = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(sub), '-i', `${work}/%05d.jpg`, ...(audio ? ['-i', resolve(audio)] : []), '-filter_complex', filter, '-map', '[v]', ...(audio ? ['-map', '1:a', '-c:a', 'aac', '-b:a', '256k'] : []), '-c:v', 'libx264', '-crf', '18', '-t', String(+secondsArg), out], { stdio: 'inherit' });
if (ff.status !== 0) die('ffmpeg failed: the frames are kept in ' + work);
rmSync(work, { recursive: true, force: true });
console.log(`wrote ${out}: ${frames} frames at ${sub} fps blended to ${fps}`);
