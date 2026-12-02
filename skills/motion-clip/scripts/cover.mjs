// node cover.mjs [story.js]
// Run from a clip folder (beside film.html and story.js, with assets/). Writes out/cover_16x9.png, out/cover_9x16.png, out/cover_1x1.png.
// PLAYWRIGHT_DIR: a project root whose node_modules has playwright (passed through to render.cjs).
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const templatePath = path.resolve(here, '../../product-still/templates/examples/film-cover.html');
const renderPath = path.resolve(here, '../../product-still/scripts/render.cjs');
const storyFile = path.resolve(process.argv[2] || 'story.js');
const MAX_WORDS = 4;

const tempFiles = [];
const warned = new Set();
const warnOnce = (message) => { if (!warned.has(message)) { warned.add(message); console.warn(message); } };
const fail = (message) => {
  for (const file of tempFiles) rmSync(file, { force: true });
  console.error(`cover: ${message}`);
  process.exit(1);
};
const readable = (file, what) => { if (!file || !existsSync(path.resolve(file))) fail(`${what} not found: ${file || '(not set in story)'}`); };

if (!existsSync(storyFile)) fail(`story file not found: ${storyFile}`);
if (!existsSync(templatePath)) fail(`film-cover.html not found at ${templatePath}`);
if (!existsSync(renderPath)) fail(`render.cjs not found at ${renderPath}`);

const template = readFileSync(templatePath, 'utf8');
const formatsSource = (template.match(/const FORMATS = (\{[\s\S]*?\n\});/) || [])[1];
if (!formatsSource) fail('film-cover.html has no FORMATS map to read');
const FORMATS = vm.runInNewContext(`(${formatsSource})`);

const loadStory = (width, height) => {
  const window = { innerWidth: width, innerHeight: height, devicePixelRatio: 1 };
  window.window = window;
  const context = vm.createContext({ window, console, Math, JSON, Object, Array, Number, String });
  try { vm.runInContext(readFileSync(storyFile, 'utf8'), context, { filename: storyFile }); } catch (error) { fail(`story.js did not load: ${error.message}`); }
  if (!window.STORY) fail('story.js did not assign window.STORY');
  return window.STORY;
};

const jpegSize = (b) => {
  let i = 2;
  while (i + 9 < b.length && b[i] === 0xff) {
    while (b[i + 1] === 0xff && i + 10 < b.length) i++;
    const marker = b[i + 1], length = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5), type: 'image/jpeg' };
    i += 2 + length;
  }
  return null;
};

const imageSize = (file) => {
  const b = readFileSync(file);
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) return jpegSize(b);
  if (b.length < 24 || b.readUInt32BE(0) !== 0x89504e47) return null;
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), type: 'image/png' };
};

const logoImage = (story, logoSize, square) => {
  if (!square) return { src: story.logo };
  const inline = `data:${logoSize.type};base64,${readFileSync(path.resolve(story.logo)).toString('base64')}`;
  return { src: inline, icon: (story.logoBlend || 'multiply') === 'multiply' ? 'whiteIsMargin' : 'solid' };
};

const colorOf = (story, key, fallback) => story.colors?.[key] || (/^(#|rgb|hsl)/i.test(key || '') ? key : fallback);
const wordCount = (lines) => lines.join(' ').split(/\s+/).filter(Boolean).length;

const hookLines = (story) => {
  const ink = colorOf(story, 'ink', '#111111');
  const cover = story.cover || {};
  if (cover.words != null) {
    const lines = [].concat(cover.words).flatMap((w) => String(w).split('\n')).filter(Boolean);
    return lines.map((text) => ({ text, color: ink }));
  }
  let hook = (story.hook || []).filter((h) => h.text);
  const firstCard = Array.isArray(story.cards) && story.cards[0];
  if (!hook.length && firstCard?.rows) hook = firstCard.rows.map((r) => (Array.isArray(r) ? { text: r[0], color: r[1] } : { text: r }));
  if (!hook.length) fail('no hook lines, no title card and no cover.words in the story to use');
  const all = hook.map((h) => ({ text: h.text, color: colorOf(story, h.color, ink) }));
  if (wordCount(all.map((l) => l.text)) <= MAX_WORDS) return all;
  warnOnce(`cover: the hook runs past ${MAX_WORDS} words, so the cover uses only its first line ("${all[0].text}"); set cover.words to choose`);
  return [all[0]];
};

const screenFor = (story) => {
  const cover = story.cover || {};
  const list = Array.isArray(story.screens) ? story.screens : [];
  let entry;
  if (cover.screen) entry = list.find((s) => (s.name || s.file) === cover.screen || s.file === cover.screen) || { name: cover.screen, file: /[\\/]|\.\w+$/.test(cover.screen) ? cover.screen : undefined };
  else entry = list[0] || (Array.isArray(story.photos) && story.photos[0] && { file: story.photos[0].file });
  if (!entry) fail('no screen: the story has no screens, no photos and no cover.screen');
  const name = entry.name || entry.file;
  const file = entry.file || `assets/screens/${name}.png`;
  readable(file, `screen "${name}"`);
  if (/(^|[\\/])placeholder[\\/]/.test(file) || /(^|[\\/])placeholder[\\/]/.test(story.logo || '')) warnOnce('cover: the cover still uses the starter\'s placeholder screen or logo; swap in yours (story logo, screens or photos, and cover.words)');
  const measured = imageSize(path.resolve(file));
  const stated = story.shot ? { w: story.shot.w, h: story.shot.h } : null;
  const size = measured?.type === 'image/png' ? measured : stated || measured;
  if (!size) fail(`screen "${name}" is not a PNG or JPEG and the story has no shot size: ${file}`);
  return { file, size };
};

const fontFaces = (story) => {
  const faces = [];
  for (const slot of ['heading', 'body']) {
    const f = story.fonts?.[slot];
    if (!f?.family) continue;
    if (f.file) readable(f.file, `${slot} font file`);
    faces.push({ slot, family: f.family, weight: f.weight || 600, file: f.file });
  }
  return faces;
};

const buildPage = (shape, story) => {
  const f = FORMATS[shape];
  const lines = hookLines(story);
  const words = wordCount(lines.map((l) => l.text));
  if (words > MAX_WORDS) warnOnce(`cover: the hook is ${words} words (more than ${MAX_WORDS}); set cover.words in story.js to a shorter form`);
  if (story.logo) readable(story.logo, 'logo');
  else warnOnce('cover: the story has no logo, so the covers carry none');
  const logoSize = story.logo ? imageSize(path.resolve(story.logo)) : null;
  if (story.logo && !logoSize) warnOnce(`cover: the logo is not a PNG or JPEG, so its height is guessed and it may overlap the headline; export it as a transparent PNG: ${story.logo}`);
  const { file: screenFile, size: shot } = screenFor(story);
  const faces = fontFaces(story);
  const heading = faces.find((x) => x.slot === 'heading');
  const families = [...new Set(faces.map((x) => `'${x.family}'`))];
  const font = [...families, "'Avenir Next'", 'system-ui', 'sans-serif'].join(', ');

  const page = colorOf(story, 'page', '#ffffff');
  const ink = colorOf(story, 'ink', '#111111');
  const accent = colorOf(story, 'highlight', colorOf(story, 'accent', '#2563eb'));
  const glow = colorOf(story, 'accentSoft', page);
  const squareLogo = logoSize && logoSize.w / logoSize.h < 1.5;
  const logoW = squareLogo ? f.logoW * 0.7 : f.logoW;
  const logoH = !story.logo ? 0 : logoSize ? logoW * logoSize.h / logoSize.w : logoW * 0.3;
  const logoY = squareLogo ? Math.max(f.logoY, f.height * 0.03) : f.logoY;
  const titleY = story.logo ? Math.max(f.titleY, logoY + logoH + f.height * 0.03) : f.titleY;
  const safeW = shape === '16x9' ? f.height * 0.8 : f.width;
  const maxW = safeW * (shape === '16x9' ? 0.9 : 0.86);
  const phoneW = f.phoneW;
  const phoneX = (f.width - phoneW) / 2;

  const still = {
    width: f.width, height: f.height,
    background: `linear-gradient(180deg, ${page} 40%, color-mix(in srgb, ${glow} 85%, ${page}) 100%)`,
    glows: [],
    accent, ink, inkDeep: ink, font,
    images: story.logo ? [{ ...logoImage(story, logoSize, squareLogo), x: (f.width - logoW) / 2, y: logoY, w: logoW }] : [],
    cards: [{ src: screenFile, crop: [0, 0, shot.w, shot.h], x: phoneX, y: Math.max(f.phoneY + (shape === '16x9' ? 24 : 0), titleY + lines.length * f.titleSize * 1.15 + f.height * 0.03), w: phoneW, radius: f.radius, lift: true }],
    texts: lines.map((l, i) => ({ text: l.text, x: 0, y: titleY + i * f.titleSize * 1.15, size: f.titleSize, weight: heading?.weight || 800, w: f.width, align: 'center', color: l.color })),
    fit: { size: f.titleSize, maxW, y: titleY },
    badge: null,
  };

  const faceCss = faces.filter((x) => x.file).map((x) => `@font-face{font-family:'${x.family}';src:url('${x.file}');font-weight:${x.weight}}`).join('');
  const fitBlock = `await document.fonts.ready;
  {
    const els = [...document.querySelectorAll('.t')], fit = S.fit;
    if (fit && els.length) {
      const widest = () => Math.max(...els.map((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width; }));
      const apply = (s) => els.forEach((e) => { e.style.fontSize = s + 'px'; });
      let size = fit.size;
      apply(size); widest();
      await document.fonts.ready;
      while (widest() > fit.maxW && size > 24) { size -= 2; apply(size); }
      els.forEach((e, i) => { e.style.top = (fit.y + i * size * 1.15) + 'px'; });
    }
  }
  document.body.dataset.ready = '1';`;

  const headEnd = template.indexOf('</script>');
  const readyTail = "await document.fonts.ready;\n  document.body.dataset.ready = '1';";
  if (headEnd < 0 || !template.includes(readyTail) || !template.includes('</style>')) fail('film-cover.html changed shape: cannot generate a cover from it');
  let html = `<!doctype html><html><head><meta charset="utf-8">\n<script>window.STILL = ${JSON.stringify(still)};</script>` + template.slice(headEnd + '</script>'.length);
  html = html.replace(readyTail, () => fitBlock).replace('</style>', () => `${faceCss}\n</style>`);
  return html;
};

mkdirSync('out', { recursive: true });
try {
  for (const shape of Object.keys(FORMATS)) {
    const f = FORMATS[shape];
    const story = loadStory(f.width, f.height);
    const html = buildPage(shape, story);
    const tempHtml = `.cover-${shape}.html`;
    writeFileSync(tempHtml, html);
    tempFiles.push(tempHtml);
    const out = `out/cover_${shape}.png`;
    try {
      execFileSync(process.execPath, [renderPath, tempHtml, out, String(f.width), String(f.height)], { stdio: 'inherit', env: process.env });
    } catch {
      fail(`render failed for ${shape} (see the message above)`);
    }
  }
} finally {
  for (const file of tempFiles) rmSync(file, { force: true });
}
