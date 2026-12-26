import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';

const BRAND = 'Brand name';
const URL_LABEL = 'example.com';
const VARIANTS = [
  { key: 'a', n: 1, name: 'Option name' },
];

const meta = JSON.parse(readFileSync('assets/footage/meta.json', 'utf8'));
const rig = readFileSync('rig.js', 'utf8');
mkdirSync('stories', { recursive: true });
for (const v of VARIANTS) {
  const parts = Object.fromEntries(['phone', 'laptop'].map((part) => {
    const m = meta[`${v.key}-${part}`];
    if (!m) throw new Error(`no ${v.key}-${part} in meta.json: run capture.mjs ${v.key} ${part}`);
    const files = readdirSync(`assets/footage/${v.key}-${part}`).filter((f) => f.endsWith('.jpg')).length;
    if (files !== m.n) throw new Error(`${v.key}-${part}: meta says ${m.n} frames, folder has ${files}: re-run capture.mjs ${v.key} ${part}`);
    return [part, m];
  }));
  const design = { url: URL_LABEL, ...v, of: VARIANTS.length, brand: BRAND,phoneFrames: parts.phone.n, laptopFrames: parts.laptop.n, tap: parts.phone.tap };
  writeFileSync(`stories/${v.key}.js`, `window.DESIGN = ${JSON.stringify(design)};\n${rig}`);
}
console.log('stories:', VARIANTS.map((v) => `stories/${v.key}.js`).join(' '));
