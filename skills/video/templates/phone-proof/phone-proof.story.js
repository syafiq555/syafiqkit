// Demo story for the phone proof style: a made-up invoicing app ("Tidy") with English copy. Copy it as story.js beside film.html.
// Every brand value lives in `brand`; replace the screens' labels with the real capture's labels (demo values only).
const { rows, STATUS_BAR } = PP;

window.PHONE_PROOF = {
  lastWord: 8.4,                       // when the voice-over says its last word; the film ends 0.7 s later
  step: { n: 2, of: 5 },               // the "N/M" pill beside the wordmark; remove for a single film
  brand: {
    wordmark: 'Tidy.',                 // or logo: 'assets/logo-white.svg' (a file wins over the text)
    font: { family: 'Helvetica Neue' },// add file: 'assets/Brand-800.ttf' for a brand font that is not on the machine
    ground: ['#2a1f6b', '#171046', '#0b0826'],
    glow: ['rgba(150,130,255,.45)', 'rgba(80,110,255,.3)'],
    accent: '#ffd166',                 // answer bubble, step pill, ring and glow of the phone and card
    accentInk: '#4a3200',              // text on the accent, and the tap marker
    accentDeep: '#5b3fd0',             // the em word inside the white bubble
    ink: '#141226',                    // text in the white bubble
  },
  css: `
    .ab{display:flex;align-items:center;justify-content:space-between;height:56px;padding:0 24px}
    .hb{width:30px;height:22px;background:linear-gradient(#1c1940 3px,transparent 3px) 0 0/100% 9.5px repeat-y}
    .ab .nm{font-weight:800;font-size:28px;color:#2a1f6b}
    .ab .av{width:40px;height:40px;border-radius:50%;background:#5b3fd0;color:#fff;font-size:20px;font-weight:600;display:flex;align-items:center;justify-content:center}
    .h{margin:0;font-size:40px;font-weight:700;padding:14px 24px 10px;color:#1b1540}
    .lb{font-size:23px;color:#5b5878;margin:0 24px 6px;line-height:28px}
    .ip{margin:0 24px 40px;height:66px;border:2px solid #d9d4f2;border-radius:33px;background:#f8f7ff;padding:0 26px;display:flex;align-items:center;font-size:27px;color:#1c1940;white-space:nowrap}
    .btn{margin:0 24px 30px;height:84px;border-radius:42px;background:#5b3fd0;color:#fff;font-weight:700;font-size:30px;display:flex;align-items:center;justify-content:center}
    .btn.ghost{background:#efecfc;color:#5b3fd0}
    .sec{font-size:22px;letter-spacing:1.4px;color:#7a76a0;margin:20px 24px 8px}
    .rw{display:flex;justify-content:space-between;padding:20px 24px;border-top:2px solid #ece9fa;font-size:25px;color:#5b5878}
    .rw b{font-weight:600;color:#1c1940}
    .ok{width:84px;height:84px;margin:14px auto 16px;border-radius:50%;background:#5b3fd0;position:relative}
    .ok::after{content:'';position:absolute;left:29px;top:20px;width:20px;height:38px;border:solid #fff;border-width:0 7px 7px 0;transform:rotate(40deg)}
    .c{text-align:center}
    .lift .in.flat{padding:0;background:none;border-radius:0}
    .cbtn{height:96px;border-radius:48px;background:#5b3fd0;color:#fff;font-weight:700;font-size:46px;display:flex;align-items:center;justify-content:center}`,
  screens: [
    {
      id: 'A', headerH: 110,
      header: `${STATUS_BAR}<div class="ab"><i class="hb"></i><span class="nm">Tidy</span><span class="av">N</span></div>`,
      body: `<h3 class="h">New invoice</h3>
        <div id="f1"><div class="lb">Client</div><div class="ip">Northwind Studio</div></div>
        <div id="f2"><div class="lb">Description</div><div class="ip">Brand refresh, 2 weeks</div></div>
        <div><div class="lb">Amount</div><div class="ip">$1,250.00</div></div>
        <div><div class="lb">Due date</div><div class="ip">15 Jan 2027</div></div>
        <div class="btn" id="send">Send invoice</div>
        <div class="sec">RECENT</div>
        <div class="rw"><span>Harbour Cafe</span><b>$480.00</b></div>
        <div class="rw"><span>Oak and Pine</span><b>$2,100.00</b></div>
        <div class="rw"><span>Lumen Labs</span><b>$760.00</b></div>
        <div style="height:600px"></div>`,
    },
    {
      id: 'B', headerH: 110,
      header: `${STATUS_BAR}<div class="ab"><i class="hb"></i><span class="nm">Tidy</span><span class="av">N</span></div>`,
      body: `<div class="ok"></div>
        <h3 class="h c" style="padding-top:0">Invoice sent</h3>
        <div id="s1"><div class="lb">Status</div><div class="ip">Sent</div></div>
        <div id="s2"><div class="lb">Reminder</div><div class="ip">In 3 days if unpaid</div></div>
        <div class="btn ghost">Back to invoices</div>
        <div style="height:600px"></div>`,
    },
  ],
  scroll: [{ screen: 'A', at: 2.4, d: 0.5, to: '#send' }],
  swaps: [{ at: 4.75, to: 'B' }],
  bubbles: [
    { at: 0, kind: 'neutral', wrong: true, html: 'Invoicing eats<br>my <em>evening.</em>' },
    { at: 2.4, kind: 'accent', html: 'Two taps,<br>sent.' },
    { at: 6.9, kind: 'accent', closer: true, html: 'Try it free<br>for 14 days.' },
  ],
  cards: [
    { a: 1.0, settle: 2.1, screen: 'A', hide: ['f1', 'f2'], html: rows([['Client', 'Northwind Studio'], ['Description', 'Brand refresh, 2 weeks', 1]]) },
    { a: 2.95, settle: 4.45, screen: 'A', hide: ['send'], html: '<div class="in flat"><div class="cbtn">Send invoice</div></div>', tap: { css: 'right:60px;top:32px', at: 3.9 } },
    { a: 4.95, settle: 6.4, screen: 'B', raise: 40, hide: ['s1', 's2'], html:rows([['Status', 'Sent'], ['Reminder', 'In 3 days if unpaid', 1]]) },
  ],
  closer: { pill: 'Link in bio' },
};
