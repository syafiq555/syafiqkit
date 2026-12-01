#!/usr/bin/env node
// node bar-chart.mjs <config.json>   (PLAYWRIGHT_DIR: a project root whose node_modules has playwright)
// Writes <out>/<name>-desktop.{html,png} (1200 wide) and <name>-phone.{html,png} (1080 x 1350) at 2x.
// Config shape: templates/examples/bar-chart.example.json.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const configPath = process.argv[2];
if (!configPath) {
  console.error('usage: node bar-chart.mjs <config.json>');
  process.exit(1);
}
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const missing = [];
for (const key of ['title', 'subtitle', 'notes']) {
  for (const variant of ['desktop', 'phone']) {
    if (!Array.isArray(config[key]?.[variant])) missing.push(`${key}.${variant}`);
  }
}
if (!Array.isArray(config.chart?.rows)) missing.push('chart.rows');
if (!(config.chart?.max > 0)) missing.push('chart.max');
if (missing.length) {
  console.error(`config is missing or has the wrong type for: ${missing.join(', ')} (title, subtitle and notes each need a list of lines under "desktop" and "phone")`);
  process.exit(1);
}
for (const r of config.chart.rows) {
  if (r.value > config.chart.max) console.warn(`warning: "${r.name}" is ${r.value}, above chart.max ${config.chart.max}; its bar and value label will run past the plot`);
}
const baseDir = path.dirname(path.resolve(configPath));
const resolveFrom = (p) => (path.isAbsolute(p) ? p : path.join(baseDir, p));
const OUT = resolveFrom(config.out ?? '.');
fs.mkdirSync(OUT, { recursive: true });

const brand = {
  primary: '#0F4C5C',
  focus: '#2F7585',
  dark: '#082A35',
  muted: '#4A6B74',
  surface: '#FFFFFF',
  highlight: '#E3F0F3',
  hairline: '#D9E6E9',
  titleFont: 'Georgia',
  bodyFont: 'system-ui',
  fontsHref: null,
  kicker: '',
  wordmark: '',
  markSvg: null,
  ...config.brand,
};
const MARK = brand.markSvg ? fs.readFileSync(resolveFrom(brand.markSvg), 'utf8') : null;
const markViewBox = MARK?.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 100 100';
const markPaths = MARK ? MARK.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>[\s\S]*$/, '') : '';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const format = (value) => {
  const f = config.chart.format ?? { type: 'number' };
  if (f.type === 'percent') return `${Math.round(value * 100)}%`;
  return `${Math.round(value).toLocaleString(f.locale ?? 'en-MY')}${f.suffix ?? ''}`;
};

const VARIANTS = {
  desktop: { W: 1200, pad: 48, kicker: 14, title: 34, subtitle: 18, label: 18, count: 14, value: 16, note: 14, logo: 30, rowGap: 14, barH: 26, stacked: false },
  phone: { W: 1080, H: 1350, pad: 60, kicker: 30, title: 56, subtitle: 31, label: 32, count: 30, value: 32, note: 30, logo: 46, rowGap: 13, barH: 36, stacked: true },
};

function header(v, variantName, parts) {
  let y = v.pad + v.kicker;
  if (brand.kicker) parts.push(`<text x="${v.pad}" y="${y}" class="kicker">${esc(brand.kicker)}</text>`);
  const logoX = v.W - v.pad;
  if (brand.wordmark) parts.push(`<text x="${logoX}" y="${y + v.logo * 0.18}" text-anchor="end" class="wordmark">${esc(brand.wordmark)}</text>`);
  if (MARK) {
    const markX = brand.wordmark ? logoX - v.logo * (0.6 + brand.wordmark.length * 0.52) : logoX - v.logo;
    parts.push(`<svg x="${markX}" y="${y - v.logo * 0.78}" width="${v.logo}" height="${v.logo}" viewBox="${markViewBox}" fill="${brand.primary}">${markPaths}</svg>`);
  }
  y += v.title * 1.45;
  for (const line of config.title[variantName]) {
    parts.push(`<text x="${v.pad}" y="${y}" class="title">${esc(line)}</text>`);
    y += v.title * 1.12;
  }
  y += v.subtitle * 0.2;
  for (const line of config.subtitle[variantName]) {
    parts.push(`<text x="${v.pad}" y="${y}" class="subtitle">${esc(line)}</text>`);
    y += v.subtitle * 1.3;
  }
  return y;
}

function footer(v, variantName, parts, y) {
  parts.push(`<line x1="${v.pad}" x2="${v.W - v.pad}" y1="${y}" y2="${y}" stroke="${brand.hairline}" stroke-width="1"/>`);
  y += v.note * 1.6;
  for (const line of config.notes[variantName]) {
    parts.push(`<text x="${v.pad}" y="${y}" class="note">${esc(line)}</text>`);
    y += v.note * 1.4;
  }
  return y - v.note * 1.4 + v.pad;
}

function barChart(variantName) {
  const v = VARIANTS[variantName];
  const { rows, max, reference } = config.chart;
  const parts = [];
  let y = header(v, variantName, parts);
  const plotX = v.pad + (v.stacked ? 0 : 230);
  const plotW = v.W - v.pad - plotX - v.value * 6;
  const sx = (val) => plotX + (val / max) * plotW;
  const refX = reference ? sx(reference.value) : null;

  y += v.label * 1.1;
  if (reference) parts.push(`<text x="${refX}" y="${y}" text-anchor="middle" class="reference">${esc(reference.label)}</text>`);
  y += v.rowGap * 1.2;
  const plotTop = y;
  const labelLine = v.stacked ? v.label * 1.25 : 0;
  const noteLine = v.count * 1.5;
  const blockH = v.stacked ? labelLine + v.barH : Math.max(v.barH, v.label + v.count * 1.5);
  const placed = rows.map((r) => {
    const height = blockH + (r.note ? noteLine : 0);
    const row = { ...r, y, height };
    y += height + v.rowGap * 1.4;
    return row;
  });
  const plotBottom = y - v.rowGap * 1.4;

  for (const r of placed) if (r.focus) parts.push(`<rect x="${v.pad - 12}" y="${r.y - 8}" width="${v.W - 2 * v.pad + 24}" height="${r.height + 16}" rx="10" fill="${brand.highlight}"/>`);
  if (reference) parts.push(`<line x1="${refX}" x2="${refX}" y1="${plotTop - v.rowGap * 0.6}" y2="${plotBottom + 6}" stroke="${brand.dark}" stroke-width="2" stroke-dasharray="6 5"/>`);

  for (const r of placed) {
    const barY = v.stacked ? r.y + labelLine : r.y + (blockH - v.barH) / 2;
    const backing = r.focus ? brand.highlight : brand.surface;
    const nameCls = r.focus ? 'label strong' : 'label';
    if (v.stacked) {
      parts.push(`<text x="${v.pad}" y="${r.y + v.label * 0.95}" class="${nameCls}">${esc(r.name)}</text>`);
      if (r.count) parts.push(`<text x="${v.W - v.pad}" y="${r.y + v.label * 0.95}" text-anchor="end" class="count">${esc(r.count)}</text>`);
    } else {
      const nameY = barY + v.barH / 2 - (r.count ? v.count * 0.25 : -v.label * 0.35);
      parts.push(`<text x="${plotX - 18}" y="${nameY}" text-anchor="end" class="${nameCls}">${esc(r.name)}</text>`);
      if (r.count) parts.push(`<text x="${plotX - 18}" y="${nameY + v.count * 1.25}" text-anchor="end" class="count">${esc(r.count)}</text>`);
    }
    const valueText = format(r.value);
    parts.push(`<rect x="${plotX}" y="${barY}" width="${Math.max(sx(r.value) - plotX, 1)}" height="${v.barH}" rx="6" fill="${r.focus ? brand.focus : brand.primary}"><title>${esc(r.name)}: ${esc(valueText)}</title></rect>`);
    const valueX = sx(r.value) + v.value * 0.75;
    parts.push(`<rect x="${valueX - v.value * 0.5}" y="${barY + v.barH / 2 - v.value * 0.7}" width="${valueText.length * v.value * 0.6 + v.value}" height="${v.value * 1.4}" fill="${backing}"/>`);
    parts.push(`<text x="${valueX}" y="${barY + v.barH / 2 + v.value * 0.36}" class="value">${esc(valueText)}</text>`);
    if (r.note) parts.push(`<text x="${plotX}" y="${barY + v.barH + noteLine * 0.85}" class="callout">${esc(r.note)}</text>`);
  }
  const H = footer(v, variantName, parts, plotBottom + v.rowGap * 2.4);
  return { svg: parts.join('\n'), H };
}

function page(variantName, { svg, H }) {
  const v = VARIANTS[variantName];
  if (v.H && H > v.H) throw new Error(`${config.name} ${variantName} needs ${Math.ceil(H)} px but the canvas is ${v.H}: shorten text or rows`);
  const height = v.H ?? Math.ceil(H);
  const fontLink = brand.fontsHref ? `<link href="${brand.fontsHref}" rel="stylesheet">` : '';
  return {
    height,
    html: `<!doctype html><html><head><meta charset="utf-8">${fontLink}
<style>
html, body { margin: 0; background: ${brand.surface}; }
svg { display: block; font-family: '${brand.bodyFont}', sans-serif; }
.kicker { font-size: ${v.kicker}px; font-weight: 600; letter-spacing: 0.12em; fill: ${brand.primary}; }
.wordmark { font-family: '${brand.titleFont}', serif; font-size: ${v.logo * 0.78}px; fill: ${brand.primary}; }
.title { font-family: '${brand.titleFont}', serif; font-size: ${v.title}px; fill: ${brand.dark}; }
.subtitle { font-size: ${v.subtitle}px; fill: ${brand.muted}; }
.label { font-size: ${v.label}px; fill: ${brand.dark}; }
.count { font-size: ${v.count}px; fill: ${brand.muted}; font-variant-numeric: tabular-nums; }
.strong { font-weight: 600; }
.value { font-size: ${v.value}px; font-weight: 600; fill: ${brand.dark}; font-variant-numeric: tabular-nums; }
.reference { font-size: ${v.count}px; font-weight: 600; fill: ${brand.dark}; font-variant-numeric: tabular-nums; }
.callout { font-size: ${v.count}px; font-weight: 600; fill: ${brand.primary}; }
.note { font-size: ${v.note}px; fill: ${brand.muted}; }
</style></head><body>
<svg viewBox="0 0 ${v.W} ${height}" width="${v.W}" height="${height}" role="img" aria-label="${esc(config.title.desktop.join(' '))}">${svg}</svg>
</body></html>`,
  };
}

const require = createRequire(import.meta.url);
const searchPaths = [process.env.PLAYWRIGHT_DIR, process.cwd(), baseDir].filter(Boolean);
let pwPath = null;
for (const name of ['playwright', '@playwright/test']) {
  try {
    pwPath = require.resolve(name, { paths: searchPaths });
    break;
  } catch {}
}
if (!pwPath) {
  console.error('Playwright not found. Set PLAYWRIGHT_DIR to a project root that has playwright installed.');
  process.exit(1);
}
const { chromium } = require(pwPath);
const launch = async () => {
  try {
    return await chromium.launch();
  } catch (error) {
    if (!/Executable doesn't exist/.test(String(error))) throw error;
    return chromium.launch({ channel: 'chrome' });
  }
};

const browser = await launch();
for (const variantName of Object.keys(VARIANTS)) {
  const { html, height } = page(variantName, barChart(variantName));
  const file = path.join(OUT, `${config.name}-${variantName}.html`);
  fs.writeFileSync(file, html);
  const tab = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: VARIANTS[variantName].W, height } });
  let stylesheetFailed = false;
  if (brand.fontsHref) {
    tab.on('requestfailed', (request) => {
      if (request.url() === brand.fontsHref) stylesheetFailed = true;
    });
    tab.on('response', (response) => {
      if (response.url() === brand.fontsHref && !response.ok()) stylesheetFailed = true;
    });
  }
  await tab.goto(pathToFileURL(file).href, { waitUntil: 'networkidle' });
  await tab.evaluate(() => document.fonts.ready);
  const families = [brand.titleFont, brand.bodyFont];
  const loaded = await tab.evaluate(
    ({ names, remote }) =>
      names.every((n) => document.fonts.check(`16px '${n}'`)) &&
      (!remote || names.every((n) => [...document.fonts].some((f) => f.status === 'loaded' && f.family.replace(/["']/g, '') === n))),
    { names: families, remote: Boolean(brand.fontsHref) },
  );
  if (stylesheetFailed || !loaded) console.warn(`warning: ${families.join(' / ')} not confirmed loaded for ${file}${stylesheetFailed ? ' (the fonts stylesheet request failed)' : ''}; check the PNG for a fallback font`);
  await tab.locator('body > svg').screenshot({ path: file.replace(/\.html$/, '.png') });
  await tab.close();
  console.log(file.replace(/\.html$/, '.png'));
}
await browser.close();
