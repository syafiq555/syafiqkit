#!/usr/bin/env node
const path = require('path');
const { chromium } = require('playwright');

const [htmlArg, ...ids] = process.argv.slice(2);
if (!htmlArg || !ids.length) {
  console.error('usage: render-figures.js <pictures.html> <figure-id>...');
  process.exit(1);
}

(async () => {
  const html = path.resolve(htmlArg);
  const outDir = path.dirname(html);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1300, height: 2400 }, deviceScaleFactor: 3 });
  await page.goto('file://' + html);
  await page.waitForLoadState('networkidle');
  for (const id of ids) {
    const figure = page.locator('#' + id);
    if (!(await figure.count())) throw new Error(`no element with id "${id}" in ${html}`);
    const out = path.join(outDir, id + '.png');
    await figure.screenshot({ path: out });
    console.log('OK ' + out);
  }
  await browser.close();
})().catch((err) => { console.error(err.message); process.exit(1); });
