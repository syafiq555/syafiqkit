#!/usr/bin/env node
// Records a scripted click-through of a page and tiles the frames into contact sheets, so motion,
// flicker, greyed controls and layout jumps a still capture cannot show are judged from evidence.
//   node record-clickthrough.mjs <url> --steps steps.json [--widths 375,1280] [--storage-state auth.json]
//        [--fps 6] [--pause 1500] [--out DIR] [--scheme light|dark]
//        [--from-load] [--reduced-motion]
// --from-load records from navigation, so entrance, loading and empty-state motion is on the sheet (--steps may be left out).
// steps.json is an array run in order, each entry one of:
//   { "click": "css selector" }            click the first visible match
//   { "clickLabel": "Select Almonds" }     click the first visible control whose accessible text or aria-label starts with this
//   { "wait": 800 }                        pause (ms) with recording on
//   { "waitFor": "css" }                   hold until a match is visible (20 s cap, or "timeout": ms): a slow page's data, not its spinner
//   { "scroll": 600 }                      wheel down (negative goes up)
//   { "type": "sel" }                      type into the focused element one key at a time (a search box, a combobox)
//   { "press": "Escape" }                  press one key: Escape, Enter, Tab, Backspace, ArrowDown, ArrowUp
// Every click, type and press is followed by --pause ms of recording. Writes per width: frames/, sheet-<width>.png (needs ffmpeg on PATH;
// without it the frames stay and the sheet is skipped) and timeline.json (which frame each step started on).
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { Browser, sleep } from '../app-kit/scripts/lib/cdp.mjs';
import { runStep } from './lib/steps.mjs';

const args = process.argv.slice(2);
const flag = (name, fallback = '') => {
  const i = args.indexOf('--' + name);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : fallback;
};
const url = args[0] && !args[0].startsWith('--') ? args[0] : '';
const stepsFile = flag('steps');
if (!url || (!stepsFile && !args.includes('--from-load'))) {
  console.error('usage: node record-clickthrough.mjs <url> --steps steps.json [--widths 375,1280] [--storage-state auth.json] [--fps 6] [--pause 1500] [--out DIR] [--scheme light|dark] [--from-load] [--reduced-motion]  (--steps is optional with --from-load)');
  process.exit(2);
}
const steps = stepsFile ? JSON.parse(readFileSync(stepsFile, 'utf8')) : [];
const widths = flag('widths', '375,1280').split(',').map(Number);
const fps = Number(flag('fps', '6'));
const pauseMs = Number(flag('pause', '1500'));
const scheme = flag('scheme', 'light');
const out = resolve(flag('out', join(tmpdir(), 'uiux-clickthrough', String(Date.now()))));
const storage = flag('storage-state');
const fromLoad = args.includes('--from-load');
const reducedMotion = args.includes('--reduced-motion');

const hasFfmpeg = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0;
const browser = await Browser.launch({ extraArgs: ['--ignore-certificate-errors'] });
const report = [];
try {
  if (storage) await browser.useStorageState(JSON.parse(readFileSync(storage, 'utf8')));
  for (const width of widths) {
    const dir = join(out, `w${width}`);
    const framesDir = join(dir, 'frames');
    mkdirSync(framesDir, { recursive: true });
    const page = await browser.newPage({ width, height: width < 768 ? 812 : 900, mobile: width < 768, scheme, reducedMotion });
    if (!fromLoad) await page.goto(url, { settleMs: 1200 });

    const frames = [];
    page.browser.on(page.sessionId, 'Page.screencastFrame', ({ data, sessionId, metadata }) => {
      const file = join(framesDir, `raw-${String(frames.length).padStart(5, '0')}.jpg`);
      writeFileSync(file, Buffer.from(data, 'base64'));
      frames.push({ file, t: metadata.timestamp * 1000 });
      page.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    });
    await page.send('Page.bringToFront').catch(() => {});
    await page.send('Emulation.setFocusEmulationEnabled', { enabled: true }).catch(() => {});
    await page.send('Page.startScreencast', { format: 'jpeg', quality: 70, everyNthFrame: 1 });
    await sleep(400);
    if (fromLoad) await page.goto(url, { settleMs: 1200 });

    const timeline = [];
    for (const step of steps) {
      const at = Date.now();
      const error = await runStep(page, step, { width, pauseMs });
      if (error) { timeline.push({ step, at, error }); continue; }
      timeline.push({ step, at });
    }
    await sleep(300);
    await page.send('Page.stopScreencast').catch(() => {});
    await page.close();

    // Chrome sends a frame only when something paints, so sample the timeline at a steady rate.
    const start = frames[0]?.t ?? 0;
    const end = frames.at(-1)?.t ?? 0;
    const sampled = [];
    for (let t = start, i = 0; t <= end; t += 1000 / fps) {
      while (i + 1 < frames.length && frames[i + 1].t <= t) i++;
      sampled.push(frames[i]);
    }
    if (frames.length && sampled.at(-1) !== frames.at(-1)) sampled.push(frames.at(-1));
    sampled.forEach((f, n) => copyFileSync(f.file, join(framesDir, `f${String(n).padStart(4, '0')}.jpg`)));
    const stepFrames = timeline.map((s) => ({ ...s, frame: Math.max(0, Math.round(((s.at - start) / 1000) * fps)) }));
    writeFileSync(join(dir, 'timeline.json'), JSON.stringify({ fps, frames: sampled.length, fromLoad, reducedMotion, steps: stepFrames }, null, 2));

    let sheet = '';
    if (hasFfmpeg && sampled.length) {
      const tallness = (width < 768 ? 812 : 900) / width;
      const cols = Math.max(1, Math.min(sampled.length, Math.ceil(Math.sqrt(sampled.length * tallness))));
      const rows = Math.ceil(sampled.length / cols);
      sheet = join(dir, `sheet-${width}.png`);
      spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', join(framesDir, 'f%04d.jpg'),
        '-vf', `scale=${width < 768 ? 190 : 400}:-1,tile=${cols}x${rows}`, '-frames:v', '1', sheet], { stdio: 'inherit' });
    }
    report.push({ width, frames: sampled.length, sheet: existsSync(sheet) ? sheet : null, missing: timeline.filter((s) => s.error).map((s) => s.step) });
  }
} finally {
  await browser.close();
}
for (const r of report) {
  console.log(`w${r.width}: ${r.frames} frames at ${fps} fps${r.sheet ? ` -> ${r.sheet}` : hasFfmpeg ? '' : ' (no ffmpeg: frames only)'}`);
  if (r.missing.length) console.log(`  steps not found: ${r.missing.map((s) => JSON.stringify(s)).join(', ')}`);
}
console.log(`Read each sheet left to right, top to bottom: a control that greys, text that appears for one frame, or content that jumps after a click is the finding.`);
if (report.some((r) => r.missing.length)) process.exit(1);
