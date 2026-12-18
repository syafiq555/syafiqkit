const path = require('path');
const { chromium } = require('playwright');
const html = path.resolve(process.argv[2]);
const lum = (c) => { const [r,g,b] = c.map(v => { v/=255; return v<=0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055,2.4); }); return 0.2126*r+0.7152*g+0.0722*b; };
const ratio = (a,b) => { const [x,y] = [lum(a),lum(b)].sort((p,q)=>q-p); return (x+0.05)/(y+0.05); };
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1300, height: 2600 } });
  await page.goto('file://' + html);
  const res = await page.evaluate(() => {
    const parse = (s) => (s.match(/[\d.]+/g) || []).slice(0,4).map(Number);
    const bgOf = (el) => { while (el) { const c = parse(getComputedStyle(el).backgroundColor); if (c.length === 3 || (c.length === 4 && c[3] > 0)) return c.slice(0,3); el = el.parentElement; } return [255,255,255]; };
    const out = [];
    document.querySelectorAll('figure').forEach((fig) => {
      let minPx = 999, minText = '', worst = 99, worstText = '', total = 0;
      const walker = document.createTreeWalker(fig, NodeFilter.SHOW_TEXT);
      const rows = [];
      while (walker.nextNode()) {
        const t = walker.currentNode.textContent.trim(); if (!t) continue;
        const el = walker.currentNode.parentElement; const cs = getComputedStyle(el);
        rows.push({ t: t.slice(0,40), px: parseFloat(cs.fontSize), fg: parse(cs.color).slice(0,3), bg: bgOf(el) });
      }
      const box = fig.getBoundingClientRect();
      let minX = 1e9, minY = 1e9, maxX = 0, maxY = 0;
      fig.querySelectorAll('*').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width && r.height && getComputedStyle(e).display !== 'none') { minX = Math.min(minX, r.left); minY = Math.min(minY, r.top); maxX = Math.max(maxX, r.right); maxY = Math.max(maxY, r.bottom); } });
      out.push({ id: fig.id, rows, fill: { w: (maxX-minX)/box.width, h: (maxY-minY)/box.height } });
    });
    return out;
  });
  for (const f of res) {
    let minPx = 999, minT = '', worst = 99, worstT = '';
    for (const r of f.rows) {
      if (r.px < minPx) { minPx = r.px; minT = r.t; }
      const c = ratio(r.fg, r.bg); if (c < worst) { worst = c; worstT = r.t; }
    }
    console.log(`${f.id}: smallest text ${minPx}px ("${minT}"); lowest contrast ${worst.toFixed(2)}:1 ("${worstT}"); content spans ${(f.fill.w*100).toFixed(0)}% width, ${(f.fill.h*100).toFixed(0)}% height`);
  }
  await browser.close();
})();
