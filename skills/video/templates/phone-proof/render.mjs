// Renders film.html from the folder this file sits in. Shared by the phone proof and cards engines (one render contract).
// node render.mjs check                     print the schedule warnings
// node render.mjs stills <t> [<t> ...]      PNGs of the listed seconds into out/stills/
// node render.mjs video [out.mp4]           30 fps silent MP4 (AUDIO=<wav> muxes a sound track in)
// node render.mjs cues [out.json]           a cues.json skeleton for score.py (taps and ending from the story)
// node render.mjs measure <t> [<t> ...]     box and cap height of every overlay text line at those seconds; exit 1 when one is flagged
// node render.mjs loudness <file>           integrated LUFS of a wav or mp4 (warns outside -15 to -13)
// PLAYWRIGHT_DIR: a project root whose node_modules has playwright. FPS: frames per second (default 30).
// AUDIO / score.wav older than cues.json or story.js: check warns, video refuses (ALLOW_STALE_AUDIO=1 overrides).
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, readdir, unlink, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const [, , mode = 'check', ...rest] = process.argv;
const FPS = +(process.env.FPS || 30);

if (mode === 'loudness') {
  if (!rest[0]) { console.error('give a file, e.g. loudness out/film_music.mp4'); process.exit(1); }
  const r = spawnSync('ffmpeg', ['-nostats', '-i', resolve(rest[0]), '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' });
  const summary = (r.stderr || '').split('Summary:')[1];
  const lufs = summary && summary.match(/I:\s+(-?[\d.]+)\s+LUFS/);
  if (!lufs) { console.error('no loudness measured: is there an audio track in ' + rest[0] + '?'); process.exit(1); }
  const v = +lufs[1];
  console.log(`integrated loudness ${v.toFixed(1)} LUFS`);
  if (v < -15 || v > -13) console.log(`WARN ${v.toFixed(1)} LUFS is outside -15 to -13: regenerate in order, python3 score.py cues.json score_raw.wav, then ffmpeg -y -i score_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 score.wav, then mux`);
  process.exit(0);
}

const exists = async (p) => stat(p).then((s) => s, () => null);
const staleAudio = async () => {
  const audio = process.env.AUDIO ? resolve(process.env.AUDIO) : join(here, 'score.wav');
  const a = await exists(audio);
  if (!a) return null;
  const newer = [];
  for (const f of ['cues.json', 'story.js']) { const s = await exists(join(here, f)); if (s && s.mtimeMs > a.mtimeMs) newer.push(f); }
  return newer.length ? `${audio} is older than ${newer.join(' and ')}: regenerate in order, node render.mjs cues cues.json, python3 score.py cues.json score_raw.wav, ffmpeg -y -i score_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 score.wav` : null;
};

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
  const stale = await staleAudio();
  if (stale) warnings.push(stale);
  const cuesFile = await readFile(join(here, 'cues.json'), 'utf8').then(JSON.parse, () => ({}));
  const voiceFiles = new Set([...((cuesFile.voice || []).map((v) => v.file)), ...((await page.evaluate(() => window.cues().voice || [])).map((v) => v.file))].filter(Boolean));
  for (const f of voiceFiles) if (!(await exists(join(here, f)))) warnings.push(`voice file ${f} does not exist: generate it (node voice.mjs cues.json) or fix the path`);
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
  const out = rest.find((a) => Number.isNaN(Number(a))) || join(here, 'cues.json');
  await writeFile(out, JSON.stringify(await page.evaluate(() => window.cues()), null, 2));
  console.log('wrote', out);
} else if (mode === 'measure') {
  const times = rest.map(Number);
  if (!times.length || times.some(Number.isNaN)) { console.error('give the seconds to measure, e.g. measure 3.2 6.5 9'); process.exit(1); }
  const lines = new Set();
  let flagged = 0;
  for (const t of times) {
    await page.evaluate((tt) => window.draw(tt), t);
    const found = await page.evaluate(() => {
      const out = [];
      const seen = (el, r) => {
        let b = { left: Math.max(r.left, 0), top: Math.max(r.top, 0), right: Math.min(r.right, 1080), bottom: Math.min(r.bottom, 1920) };
        for (let a = el; a && a !== document.body; a = a.parentElement) {
          if (getComputedStyle(a).overflow === 'visible') continue;
          const c = a.getBoundingClientRect();
          b = { left: Math.max(b.left, c.left), top: Math.max(b.top, c.top), right: Math.min(b.right, c.right), bottom: Math.min(b.bottom, c.bottom) };
        }
        return b.right > b.left && b.bottom > b.top ? b : null;
      };
      for (const root of document.querySelectorAll('#bub > *, #lk, .lift, [data-measure]')) {
        const cs = getComputedStyle(root);
        if (+cs.opacity < 0.9 || cs.visibility === 'hidden') continue;
        const scale = root.getBoundingClientRect().width / root.offsetWidth || 1;
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (!n.textContent.trim() || n.parentElement.closest('.tex')) continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          const cap = parseFloat(getComputedStyle(n.parentElement).fontSize) * 0.72 * scale;
          for (const line of range.getClientRects()) {
            const r = line.width && seen(n.parentElement, line);
            if (!r) continue;
            const bad = [];
            if (r.left < 119 || r.right > 961) bad.push('outside x 120 to 960');
            if (r.top < 240) bad.push('above y 240');
            if (r.bottom > 1260) bad.push('below y 1260');
            if (r.right > 780 && r.bottom > 840) bad.push('in the button column');
            if (cap < 28) bad.push('cap under 28');
            out.push({ text: n.textContent.trim().slice(0, 40), box: [r.left, r.top, r.right, r.bottom].map(Math.round), cap: Math.round(cap), bad });
          }
        }
      }
      return out;
    });
    for (const f of found) {
      const line = `t=${t} "${f.text}" [${f.box}] cap ${f.cap} ${f.bad.length ? 'FLAG ' + f.bad.join(', ') : 'ok'}`;
      if (!lines.has(line)) { lines.add(line); if (f.bad.length) flagged++; }
    }
  }
  console.log([...lines].join('\n') || 'measure: no overlay text at those times');
  console.log(flagged ? `measure: ${flagged} flagged line(s)` : 'measure: all lines inside the safe zone');
  process.exitCode = flagged ? 1 : 0;
} else if (mode === 'video') {
  if (process.env.AUDIO && !(await exists(resolve(process.env.AUDIO)))) { console.error('AUDIO file not found: ' + resolve(process.env.AUDIO)); await browser.close(); server.close(); process.exit(1); }
  const stale = process.env.AUDIO && !process.env.ALLOW_STALE_AUDIO && (await staleAudio());
  if (stale) { console.error('refusing to render: ' + stale); await browser.close(); server.close(); process.exit(1); }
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
  console.error('modes: check, stills, cues, measure, loudness, video');
  process.exitCode = 1;
}
await browser.close();
server.close();
