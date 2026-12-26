import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const configPath = resolve(process.argv[2] || 'layout-pack.json');
const cfg = JSON.parse(readFileSync(configPath, 'utf8'));
const dir = dirname(configPath);
const shotsDir = resolve(dir, cfg.shotsDir || 'shots');
mkdirSync(shotsDir, { recursive: true });

const sizes = cfg.sizes || { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
const auth = cfg.httpAuth ? { username: process.env[cfg.httpAuth.userEnv], password: process.env[cfg.httpAuth.passwordEnv] } : undefined;
const hideCss = cfg.hideCss || '#herd-ai-root, #herd-ai-host { display: none !important; }';

const browser = await chromium.launch();

async function settle(page) {
    await page.waitForLoadState('networkidle');
    await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 120));
        }
        window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1200);
}

async function shoot(page, url, file) {
    await page.goto(cfg.baseUrl + url);
    await settle(page);
    const vp = page.viewportSize();
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width: vp.width, height: h });
    await page.waitForTimeout(600);
    await page.screenshot({ path: file, type: 'jpeg', quality: 80 });
    await page.setViewportSize(vp);
    console.log('shot', file);
}

async function signIn(page) {
    const s = cfg.signIn;
    await page.goto(cfg.baseUrl + s.path);
    await page.waitForLoadState('networkidle');
    await page.getByLabel(s.emailLabel || 'Email address').fill(s.email);
    await page.getByLabel(s.passwordLabel || 'Password', { exact: true }).fill(process.env[s.passwordEnv]);
    await page.getByRole('button', { name: s.button || 'Sign in', exact: true }).click();
    await page.waitForURL((u) => !u.pathname.includes(s.path), { timeout: 20000 }).catch(() => {
        throw new Error(`sign-in did not leave ${s.path}`);
    });
}

if (!cfg.skipCapture) {
    for (const [label, size] of Object.entries(sizes)) {
        const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, httpCredentials: auth, colorScheme: 'light' });
        await ctx.addInitScript((css) => {
            document.addEventListener('DOMContentLoaded', () => {
                const el = document.createElement('style');
                el.textContent = css;
                document.head.appendChild(el);
            });
        }, hideCss);
        const page = await ctx.newPage();
        let signedIn = false;
        for (const p of cfg.pages) {
            if (p.signedIn && !signedIn) {
                await signIn(page);
                signedIn = true;
            }
            await shoot(page, p.path, `${shotsDir}/${p.id}-${label}.jpg`);
        }
        await ctx.close();
    }
}

const size = (file) => {
    const b = readFileSync(file);
    for (let i = 2; i < b.length; ) {
        const marker = b[i + 1];
        const len = b.readUInt16BE(i + 2);
        if (marker >= 0xc0 && marker <= 0xc2) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
        i += 2 + len;
    }
    throw new Error(`no size in ${file}`);
};

const PAGE_W = 1600;
const PHONE_W = 360;
const DESK_W = PAGE_W - PHONE_W - 3 * 48;
const logo = cfg.logo ? `<img class="logo" src="${pathToFileURL(resolve(dir, cfg.logo)).href}">` : '';
const logoSmall = cfg.logo ? `<img class="logo-s" src="${pathToFileURL(resolve(dir, cfg.logo)).href}">` : '';
const labels = cfg.labels || { images: 'Images you supply', drawn: 'Drawn by the page' };

let css = `@page cover { size: ${PAGE_W}px 1000px; margin: 0 }\n`;
let body = `<section class="cover" style="page: cover">${logo}
  <h1>${cfg.title}</h1><p class="sub">${cfg.subtitle || ''}</p>
  <div class="how">
    <p><span class="tag img">${labels.images}</span> are the only parts that are picture files.</p>
    <p><span class="tag drawn">${labels.drawn}</span> parts come from live data, so design their style (colours, fonts, spacing, corners), not a finished picture of them.</p>
    ${(cfg.coverNotes || []).map((n) => `<p>${n}</p>`).join('\n')}
  </div>
  ${cfg.footer ? `<p class="foot">${cfg.footer}</p>` : ''}
</section>`;

for (const p of cfg.pages) {
    const phone = `${shotsDir}/${p.id}-phone.jpg`;
    const desk = `${shotsDir}/${p.id}-desktop.jpg`;
    const ps = size(phone);
    const ds = size(desk);
    const h = Math.max(Math.round((PHONE_W * ps.h) / ps.w), Math.round((DESK_W * ds.h) / ds.w)) + 420;
    css += `@page p-${p.id} { size: ${PAGE_W}px ${h}px; margin: 0 }\n`;
    body += `<section style="page: p-${p.id}; height: ${h}px; overflow: hidden">
  <div class="head"><h2>${p.title}</h2>${logoSmall}</div>
  <p><span class="tag img">${labels.images}</span> ${p.images}</p>
  <p><span class="tag drawn">${labels.drawn}</span> ${p.drawn}</p>
  <div class="row">
    <figure><figcaption>Phone</figcaption><img src="${pathToFileURL(phone).href}" style="width:${PHONE_W}px"></figure>
    <figure><figcaption>Desktop</figcaption><img src="${pathToFileURL(desk).href}" style="width:${DESK_W}px"></figure>
  </div>
</section>`;
}

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
${css}
* { box-sizing: border-box }
body { margin: 0; font-family: ${cfg.font || '-apple-system, Helvetica, Arial, sans-serif'}; color: #1f1f1f }
section { break-after: page; padding: 48px }
section:last-child { break-after: auto }
.cover { height: 1000px; padding: 96px; position: relative }
.logo { height: 56px } .logo-s { height: 36px }
h1 { font-size: 56px; margin: 72px 0 12px } .sub { font-size: 24px; color: #555; margin: 0 0 48px }
.how p { font-size: 22px; line-height: 1.5; margin: 0 0 14px; max-width: 1200px }
.foot { position: absolute; bottom: 72px; font-size: 18px; color: ${cfg.accent || '#555'} }
.head { display: flex; justify-content: space-between; align-items: center }
h2 { font-size: 36px; margin: 0 0 16px }
section > p { font-size: 20px; line-height: 1.5; margin: 0 0 10px }
.tag { display: inline-block; font-size: 15px; font-weight: 600; padding: 3px 10px; border-radius: 999px; margin-right: 8px }
.img { background: #FDE9C8; color: #7A4A00 } .drawn { background: #E2F1E7; color: #1B6B3A }
.row { display: flex; gap: 48px; margin-top: 24px; align-items: flex-start }
figure { margin: 0 } figcaption { font-size: 16px; color: #777; margin-bottom: 8px }
figure img { border: 1px solid #ddd; border-radius: 8px; display: block }
</style></head><body>${body}</body></html>`;

const htmlPath = resolve(dir, 'layout-pack.html');
writeFileSync(htmlPath, html);
const page = await browser.newPage();
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
const broken = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src));
if (broken.length) throw new Error(`images failed to load: ${broken.join(', ')}`);
const out = resolve(dir, cfg.out || 'layout-pack.pdf');
await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
await browser.close();
console.log('pdf', out);
