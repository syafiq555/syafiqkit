// Phone proof post: belief and answer bubbles over an upright phone, with the one proof element lifted out in front.
// Copy to <series>/<post>/build.mjs beside the series' carousel.mjs, brand.css and rules.json, then replace the words, the mark and the screens.
// Every colour is a brand-sheet token (--brand-*, --ink-*), so the look follows brand.css. The demo product is made up; screens carry demo values only.
// Run: PLAYWRIGHT_DIR=<repo with playwright> node build.mjs [preset]
import {build} from '../carousel.mjs';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const read = (f) => fs.readFileSync(path.join(dir, '..', f), 'utf8');
const preset = process.argv[2] || 'tiktok-photo';
const T = 3;

const SYS = "-apple-system,'SF Pro Text',Inter,system-ui,sans-serif";
const WIFI = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 22 16'><path d='M1 5.5a14 14 0 0 1 20 0M4.5 9a9 9 0 0 1 13 0M8 12.4a4 4 0 0 1 6 0' fill='none' stroke='%231c2430' stroke-width='2.2' stroke-linecap='round'/><circle cx='11' cy='14.5' r='1.5' fill='%231c2430'/></svg>\")";

const css = `
.slide.pp{background:radial-gradient(800px 700px at 0% 0%,color-mix(in srgb,var(--brand-300) 50%,transparent),transparent 65%),radial-gradient(900px 700px at 100% 100%,color-mix(in srgb,var(--brand-500) 35%,transparent),transparent 70%),linear-gradient(170deg,var(--brand-800) 0%,var(--brand-900) 100%);color:#fff}
.top{position:absolute;left:120px;top:250px;display:flex;align-items:center;gap:24px}
.top .logo{font-size:54px;line-height:62px}
.pl{height:62px;min-width:112px;padding:0 22px;border:3px solid var(--brand-300);border-radius:31px;background:color-mix(in srgb,var(--brand-300) 20%,transparent);color:var(--brand-200);font-family:var(--font-display);font-weight:800;font-size:40px;line-height:56px;text-align:center}
.bel{position:absolute;left:100px;top:350px;width:880px;padding:26px 52px 30px;border-radius:60px;font-family:var(--font-display);font-weight:800;font-size:48px;letter-spacing:-1.2px;line-height:1.08;color:var(--ink-600);background:#fff;box-shadow:0 24px 60px rgba(0,0,0,.35)}
.bel::after{content:'';position:absolute;left:96px;bottom:-40px;width:64px;height:50px;background:#fff;clip-path:polygon(0 0,100% 0,0 100%)}
.bel .ln{display:block;position:relative;width:max-content}
.xb{position:absolute;right:-16px;top:-30px;width:80px;height:80px;border-radius:50%;background:var(--brand-900);border:6px solid var(--brand-300);box-shadow:0 8px 24px rgba(0,0,0,.4)}
.xb::before,.xb::after{content:'';position:absolute;left:50%;top:50%;width:34px;height:7px;margin:-3.5px 0 0 -17px;border-radius:4px;background:var(--brand-300);transform:rotate(45deg)}
.xb::after{transform:rotate(-45deg)}
.rep{position:absolute;left:140px;width:840px;padding:40px 56px 44px;border-radius:70px;background:var(--brand-300);color:var(--brand-900);box-shadow:0 30px 80px rgba(0,0,0,.4)}
.rep::after{content:'';position:absolute;right:96px;bottom:-54px;width:80px;height:70px;background:var(--brand-300);clip-path:polygon(0 0,100% 0,100% 100%)}
.rep .a{font-family:var(--font-display);font-weight:800;font-size:76px;letter-spacing:-2.5px;line-height:1;white-space:nowrap}
.rep .s{width:560px;margin-top:14px;font-family:var(--font-display);font-weight:700;font-size:44px;line-height:1.1;color:var(--brand-900)}
.cta{position:absolute;left:140px;font-family:var(--font-display);font-weight:800;font-size:50px;background:#fff;color:var(--brand-900);padding:24px 48px;border-radius:999px;box-shadow:0 20px 50px rgba(0,0,0,.35)}
.ph{position:absolute;left:220px;top:960px;width:700px;background:var(--ink-900);border-radius:120px 120px 0 0;padding:26px 26px 0;box-shadow:0 0 0 3px color-mix(in srgb,var(--brand-300) 55%,transparent),0 -30px 140px color-mix(in srgb,var(--brand-300) 40%,transparent),0 40px 120px rgba(0,0,0,.6)}
.ph .scr{position:relative;background:#fff;border-radius:96px 96px 0 0;overflow:hidden;height:930px;font-family:${SYS};color:var(--ink-900)}
.ph .scr::before{content:'';position:absolute;left:50%;top:22px;width:190px;height:44px;margin-left:-95px;border-radius:22px;background:var(--ink-900);z-index:2}
.sb{height:54px;display:flex;align-items:center;justify-content:space-between;padding:10px 46px 0 56px;font-weight:600;font-size:22px}
.sb .ic{display:flex;align-items:center;gap:9px}
.sg{display:flex;gap:3px;align-items:flex-end;height:16px}.sg b{display:block;width:5px;background:var(--ink-900);border-radius:1px}
.sg b:nth-child(1){height:6px}.sg b:nth-child(2){height:9px}.sg b:nth-child(3){height:12px}.sg b:nth-child(4){height:16px}
.wf{display:block;width:23px;height:17px;background:${WIFI} center/contain no-repeat}
.bt{display:block;position:relative;width:33px;height:16px;border:2px solid var(--ink-900);border-radius:5px}
.bt u{display:block;position:absolute;left:2px;top:2px;bottom:2px;width:70%;background:var(--ink-900);border-radius:2px}
.ab{display:flex;align-items:center;justify-content:space-between;height:56px;padding:0 24px}
.hb{width:30px;height:22px;background:linear-gradient(var(--ink-900) 3px,transparent 3px) 0 0/100% 9.5px repeat-y}
.ab .nm{font-weight:800;font-size:28px;color:var(--brand-800)}
.ab .av{width:40px;height:40px;border-radius:50%;background:var(--brand-600);color:#fff;font-size:20px;font-weight:600;display:flex;align-items:center;justify-content:center}
.mu{opacity:.6}
.h{margin:0;font-size:40px;font-weight:700;padding:14px 24px 10px;color:var(--ink-900)}
.lb{font-size:23px;color:var(--ink-500);margin:0 24px 6px;line-height:28px}
.ip{margin:0 24px 18px;height:62px;border:2px solid var(--brand-100);border-radius:31px;background:var(--brand-25);padding:0 26px;display:flex;align-items:center;font-size:25px;color:var(--ink-900)}
.btn{margin:0 24px 18px;height:78px;border-radius:39px;background:var(--brand-600);color:#fff;font-weight:700;font-size:28px;display:flex;align-items:center;justify-content:center}
.rw{display:flex;justify-content:space-between;padding:18px 24px;border-top:2px solid var(--ink-100);font-size:24px;color:var(--ink-500)}
.rw b{font-weight:600;color:var(--ink-900)}
.ok{width:84px;height:84px;margin:14px auto 12px;border-radius:50%;background:var(--brand-600);position:relative}
.ok::after{content:'';position:absolute;left:29px;top:20px;width:20px;height:38px;border:solid #fff;border-width:0 7px 7px 0;transform:rotate(40deg)}
.c{text-align:center}
.gap{height:170px}
.lift{position:absolute;left:179px;width:745px;background:#fff;border-radius:44px;padding:12px;z-index:5;font-family:${SYS};box-shadow:0 0 0 6px color-mix(in srgb,var(--brand-300) 95%,transparent),0 0 70px 14px color-mix(in srgb,var(--brand-300) 70%,transparent),0 40px 90px rgba(0,0,0,.55)}
.lift .in{border-radius:32px;background:var(--brand-25);padding:18px 30px;display:flex;flex-direction:column;gap:14px;color:var(--ink-900)}
.lift .k{font-size:25px;color:var(--ink-500);line-height:28px}
.lift .v{font-size:48px;font-weight:600;line-height:56px;letter-spacing:-.5px;white-space:nowrap}
.lift .go{height:84px;border-radius:42px;background:var(--brand-600);color:#fff;font-size:36px;font-weight:600;display:flex;align-items:center;justify-content:center}
.lift .tap{position:absolute;width:58px;height:58px;border-radius:50%;background:var(--brand-900);border:5px solid #fff;box-shadow:0 0 0 14px color-mix(in srgb,var(--brand-300) 40%,transparent),0 8px 22px rgba(0,0,0,.4)}
.lift .tap::after{content:'';position:absolute;left:-30px;top:-30px;right:-30px;bottom:-30px;border-radius:50%;border:3px solid color-mix(in srgb,var(--brand-300) 80%,transparent)}
`;

const mark = '<div class="logo" data-logo>Tidy<i>.</i></div>';
const top = (n) => `<div class="top">${mark}<div class="pl">${n}/${T}</div></div>`;
const sb = '<div class="sb"><span>9:41</span><span class="ic"><i class="sg"><b></b><b></b><b></b><b></b></i><i class="wf"></i><i class="bt"><u></u></i></span></div>';
const appBar = (title) => `${sb}<div class="ab"><i class="hb"></i><span class="nm">${title}</span><span class="av">N</span></div>`;
const rows = (list) => `<div class="in">${list.map(([k, v]) => `<div><div class="k">${k}</div><div class="v">${v}</div></div>`).join('')}</div>`;

// the phone: a complete screen (status bar, real header, rows below muted); the proof element's place is a .gap the lifted card covers.
// The card's text stays above y 1260, the platform's bottom UI band, so it is one compact row.
const screen = (inner, bg = '#fff') => `<div class="ph" data-check-skip><div class="scr" style="background:${bg}">${inner}</div></div>`;
const lift = (inner, {top: y = 1106, tap} = {}) => `<div class="lift" data-check-skip style="top:${y}px">${inner}${tap ? `<i class="tap" style="${tap}"></i>` : ''}</div>`;
// a belief is marked wrong by the X badge on its corner, never by striking the words through
const belief = (lines) => `<div class="bel">${lines.map((l) => `<span class="ln">${l}</span>`).join('')}<i class="xb"></i></div>`;
const answer = (y, lines, sub) => `<div class="rep" style="top:${y}px"><div class="a">${lines.join('<br>')}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div>`;

const screenA = `${appBar('New invoice')}
  <div class="gap"></div>
  <div class="mu"><div class="lb">Due date</div><div class="ip">15 Jan 2027</div>
    <div class="btn">Send invoice</div>
    <div class="rw"><span>Harbour Cafe</span><b>$480.00</b></div>
    <div class="rw"><span>Oak and Pine</span><b>$2,100.00</b></div></div>`;

const screenB = `${appBar('Invoice sent')}
  <div class="gap"></div>
  <div class="mu"><div class="btn" style="background:var(--brand-100);color:var(--brand-700)">Back to invoices</div>
    <div class="rw"><span>Client</span><b>Northwind Studio</b></div>
    <div class="rw"><span>Amount</span><b>$1,250.00</b></div></div>`;

const screenC = `${appBar('Create account')}
  <div class="gap"></div>
  <div class="mu"><div class="lb">Email</div><div class="ip">you@example.test</div>
    <div class="lb">Password</div><div class="ip">&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;</div></div>`;

const slides = [
  `<section class="slide dark pp">${top(1)}
    ${belief(['Invoicing takes', 'all evening.'])}
    ${answer(540, ['Pre-filled', 'in one tap.'], 'Client and amount come from your last invoice.')}
    ${screen(screenA)}
    ${lift(rows([['Amount (from your last invoice)', '$1,250.00']]), {tap: 'right:36px;top:30px'})}
  </section>`,
  `<section class="slide dark pp">${top(2)}
    ${belief(['Clients ignore', 'late invoices.'])}
    ${answer(540, ['Reminders go', 'out for you.'], 'Three days later, only if it is still unpaid.')}
    ${screen(screenB)}
    ${lift(rows([['Reminder', 'In 3 days if unpaid']]), {tap: 'right:36px;top:34px'})}
  </section>`,
  `<section class="slide dark pp">${top(3)}
    <div class="rep" style="top:350px"><div class="a" style="font-size:84px;letter-spacing:-3px">Try it free<br>for 14 days.</div></div>
    <div class="cta" style="top:760px">Link in bio</div>
    ${screen(screenC)}
    ${lift('<div class="in"><div class="go">Create account</div></div>', {tap: 'right:90px;top:30px'})}
  </section>`,
];

const {banned = [], ...rules} = JSON.parse(read('rules.json'));
await build({dir, slides, css, brand: read('brand.css'), banned, rules, preset});
