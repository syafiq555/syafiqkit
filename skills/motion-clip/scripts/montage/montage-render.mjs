import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { extname, join, resolve, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const die = (msg) => { console.error(msg); process.exit(1); };
const here = dirname(fileURLToPath(import.meta.url));
const clip = resolve(process.env.CLIP || process.cwd());

function loadPlaywright() {
  const bases = [process.env.PLAYWRIGHT_DIR, process.cwd()].filter(Boolean);
  for (const base of bases) {
    try {
      return createRequire(join(base, 'package.json'))('playwright');
    } catch {}
  }
  die('playwright not found: run from a folder that has it installed, or set PLAYWRIGHT_DIR to one.');
}
const { chromium } = loadPlaywright();

const [mode, w, h, ...rest] = process.argv.slice(2);
if (!['stills', 'video', 'timing'].includes(mode) || !(+w > 0) || !(+h > 0)) {
  die('usage: node montage-render.mjs stills|video|timing WIDTH HEIGHT [times... | out.mp4]\n  run from the clip folder (or set CLIP), which holds montage.json and its pictures\n  env: SEG=A|0..n  FROM  TO  LEAD (seconds before a chapter, default 0.3)  FPS (default 30)');
}
if (!existsSync(join(clip, 'montage.json'))) die(`no montage.json in ${clip}`);

const W = +w, H = +h;
const FPS = +(process.env.FPS || 30);
const LEAD = +(process.env.LEAD || 0.3);
const SEG = process.env.SEG;

const types = { '.html': 'text/html', '.json': 'application/json', '.mjs': 'text/javascript', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
const server = createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]);
  const file = rel === '/montage.html' ? join(here, 'montage.html') : join(clip, rel);
  if (rel !== '/montage.html' && !resolve(file).startsWith(clip + sep)) { res.writeHead(403); res.end(); return; }
  if (!existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[extname(file).toLowerCase()] || 'application/octet-stream' });
  createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/montage.html` + (SEG ? `?seg=${SEG}` : '');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => console.error('pageerror', e.message));
page.on('requestfailed', (r) => console.error('requestfailed', r.url()));
page.on('response', (r) => { if (r.status() >= 400) console.error(r.status(), r.url()); });
await page.goto(url);
await page.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 30000 });
const info = await page.evaluate(() => ({
  duration: window.MONTAGE_DURATION, wall: window.WALL_DURATION,
  keys: window.CHAPTER_KEYS, starts: window.CHAPTER_STARTS, lens: window.CHAPTER_LENS,
}));
const segments = [{ seg: 'A', key: 'wall', start: 0, len: info.wall }, ...info.keys.map((key, i) => ({ seg: String(i), key, start: info.starts[i], len: info.lens[i] }))];

if (mode === 'timing') {
  const file = join(clip, 'montage.timing.json');
  writeFileSync(file, JSON.stringify({ lead: LEAD, duration: info.duration, segments }, null, 1));
  console.log('wrote', file);
  console.log(segments.map((s) => `${s.seg} ${s.key}: ${s.len.toFixed(2)} s`).join('\n'));
} else if (mode === 'stills') {
  const dir = join(clip, 'out', 'montage');
  mkdirSync(dir, { recursive: true });
  for (const t of rest.map(Number)) {
    if (Number.isNaN(t)) die('still times must be numbers');
    await page.evaluate((v) => window.renderAt(v), t);
    await page.screenshot({ path: join(dir, `${W}x${H}_${t.toFixed(2)}.png`) });
  }
  console.log('duration', info.duration.toFixed(2), 'wall', info.wall.toFixed(2));
  console.log(segments.map((s) => `${s.seg} ${s.key}: start ${s.start.toFixed(2)} len ${s.len.toFixed(2)}`).join('\n'));
} else {
  const out = rest[0];
  if (!out) die('video needs an output path');
  mkdirSync(dirname(resolve(out)), { recursive: true });
  const part = segments.find((s) => s.seg === SEG);
  if (SEG && !part) die(`SEG=${SEG} matches no segment (A, ${info.keys.map((_, i) => i).join(', ')})`);
  const from = process.env.FROM !== undefined ? +process.env.FROM : part ? (part.seg === 'A' ? 0 : part.start - LEAD) : 0;
  const to = process.env.TO !== undefined ? +process.env.TO : part ? part.start + part.len : info.duration;
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'medium', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const frames = Math.round((to - from) * FPS);
  for (let i = 0; i < frames; i++) {
    await page.evaluate((v) => window.renderAt(v), from + i / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`frame ${i}/${frames}`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log('wrote', out, (to - from).toFixed(2), 's');
}
await browser.close();
server.close();
