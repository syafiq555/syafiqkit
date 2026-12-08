// Renders film.html (the phone proof engine) from the folder this file sits in.
// node render.mjs check                     print the schedule warnings
// node render.mjs stills <t> [<t> ...]      PNGs of the listed seconds into out/stills/
// node render.mjs video [out.mp4]           30 fps silent MP4 (AUDIO=<wav> muxes a sound track in)
// node render.mjs cues [out.json]           a cues.json skeleton for score.py (taps and ending from the story)
// PLAYWRIGHT_DIR: a project root whose node_modules has playwright. FPS: frames per second (default 30).
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, readdir, unlink } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const [, , mode = 'check', ...rest] = process.argv;
const FPS = +(process.env.FPS || 30);

const loadPlaywright = () => {
  for (const base of [process.env.PLAYWRIGHT_DIR, process.cwd(), here].filter(Boolean)) {
    try { return createRequire(join(resolve(base), 'package.json'))('playwright'); } catch {}
  }
  console.error('playwright not found: run from a folder that has it installed, or set PLAYWRIGHT_DIR to one.');
  process.exit(1);
};
const { chromium } = loadPlaywright();

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = createServer(async (req, res) => {
  try {
    const p = join(here, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(here)) throw new Error('outside the clip folder');
    res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' });
    res.end(await readFile(p));
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, r));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log('[page]', m.text()); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${server.address().port}/film.html`);
await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
const duration = await page.evaluate(() => window.DURATION);
const shot = async (t) => { await page.evaluate((tt) => window.draw(tt), t); return page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1080, height: 1920 } }); };

if (mode === 'check') {
  const warnings = await page.evaluate(() => window.warnings);
  console.log(warnings.length ? warnings.map((w) => 'WARN ' + w).join('\n') : 'check: no schedule warnings');
  console.log(`duration ${duration.toFixed(2)} s`);
} else if (mode === 'stills') {
  const times = rest.map(Number);
  if (!times.length || times.some(Number.isNaN)) { console.error('give the seconds to render, e.g. stills 1.2 4.5'); process.exit(1); }
  const dir = join(here, 'out/stills');
  await mkdir(dir, { recursive: true });
  for (const f of (await readdir(dir)).filter((f) => f.endsWith('.png'))) await unlink(join(dir, f));
  for (const t of times) await writeFile(join(dir, `s${t.toFixed(2).padStart(5, '0')}.png`), await shot(t));
  console.log(`stills: out/stills/ (${times.length})`);
} else if (mode === 'cues') {
  const out = rest[0] || join(here, 'cues.json');
  await writeFile(out, JSON.stringify(await page.evaluate(() => window.cues()), null, 2));
  console.log('wrote', out);
} else if (mode === 'video') {
  const out = resolve(rest[0] || join(here, 'out/film.mp4'));
  await mkdir(dirname(out), { recursive: true });
  const audio = process.env.AUDIO ? ['-i', resolve(process.env.AUDIO), '-c:a', 'aac', '-b:a', '160k', '-shortest'] : [];
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', ...audio, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(duration * FPS);
  for (let i = 0; i < n; i++) {
    if (!ff.stdin.write(await shot(i / FPS))) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('exit', (c) => (c ? rej(new Error('ffmpeg ' + c)) : res())));
  console.log(`${out}: ${n} frames, ${duration.toFixed(2)} s`);
} else {
  console.error('modes: check, stills, cues, video');
  process.exitCode = 1;
}
await browser.close();
server.close();
