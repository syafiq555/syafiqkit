// Demo story for the cards style: a made-up invoicing app ("Tidy") with English copy. Copy it as story.js beside film.html.
// Beats: a question over a method card, the invoice email with a tap on Pay, a method list that scrolls and a row that travels into the receipt, then the closer.
window.CARDS = {
  lastWord: 16.4,                        // when the voice-over says its last word; the film ends 0.7 s later
  brand: {
    wordmark: 'Tidy.',                   // or logo: 'assets/logo-ink.svg' (a file wins over the text)
    // display: { family: 'Manrope', file: 'assets/Manrope-800.ttf' }, ui: { family: 'Source Sans 3', file: 'assets/SourceSans3-600.ttf' }  (files only for fonts the machine lacks)
    ground: ['#faf9ff', '#ece8fb', '#c9bff5'],   // top, middle, bottom of the gradient field
    ring: 'rgba(185,170,242,.9)',        // the ring round every card
    accent: '#5b3fd0', soft: '#ece8fb', deep: '#3b2a9e',   // ring, tick, selection; selected fill; closer pill
    ink: '#141226', uiInk: '#1c1940', uiMut: '#5b5878', texInk: '#625f7f',   // headline, card text, card labels, muted rows
  },
  css: `
    #c1{top:700px;height:300px;padding:0 60px;display:flex;flex-direction:column;justify-content:center}
    #c1 .nm{font-size:64px}
    #c1 .sb{font-size:48px}
    #c1r{left:120px;top:1024px;width:840px}
    .mr{height:170px;margin-bottom:24px;background:#fff;border-radius:44px;padding:30px 60px 0;box-shadow:0 14px 40px color-mix(in srgb,var(--deep) 10%,transparent)}
    .mr .nm{font-size:52px;white-space:nowrap}
    .mr .sb{font-size:42px}
    #em{top:590px;height:1270px;padding:32px 54px 0}
    #em .org{font-size:42px;line-height:1.2}
    #em .lab{margin-top:14px}
    #em .amt{font-family:var(--display);font-weight:800;font-size:104px;letter-spacing:-.03em;line-height:1.1;color:var(--ink)}
    #em .due{font-size:46px;line-height:1.25}
    #em #pay{margin-top:22px;width:560px}
    #em .rw:first-of-type,#em #pay+.rw{margin-top:20px}
    #em .tex .rw{padding-right:0;white-space:nowrap}
    #list{top:590px;height:1150px;padding:28px}
    #vp{height:1094px}
    #rows{position:relative;width:100%}
    .chk{position:absolute;right:40px;top:50%;margin-top:-32px;width:64px;height:64px;z-index:2;opacity:0}
    #rec{top:590px;height:1020px;padding:32px 54px 0}
    #rec .who{font-family:var(--display);font-weight:800;font-size:54px;line-height:1.15;color:var(--ink);margin:4px 0 16px;letter-spacing:-.02em}
    #rec .amtbox{background:var(--soft);border-radius:32px;padding:20px 36px;margin:0 -18px}
    #rec .big{font-family:var(--display);font-weight:800;font-size:110px;line-height:1.05;letter-spacing:-.03em;margin-top:4px;color:var(--ink)}
    #rec .rr:first-of-type{margin-top:12px}
    #rec .ad{font-size:42px;line-height:1.3;border-top:2px solid #e6e9ee;padding-top:20px}
    #tl1{padding:26px 46px}
    #tl1 .nm{font-size:56px}
    #tl2{display:flex;align-items:center;justify-content:center;font-size:46px;white-space:nowrap}`,

  items: [
    // text: slot 'text'. a below 0 means complete at frame 0 (the thumbnail). c is when it starts to leave, e how long it takes.
    { id: 't1', kind: 'text', a: -1, d: 1, c: 3.55, html: '<div class="k">A client asks:</div><div class="q">Can I pay<br>by card?</div>' },
    { id: 't2', kind: 'text', a: 3.8, d: 0.25, c: 6.85, html: '<div class="h">Yes, straight<br>from the email.</div>' },
    { id: 't3', kind: 'text', a: 6.95, d: 0.25, c: 10.88, html: '<div class="h">Tap Pay,<br>pick a method.</div>' },
    { id: 't4', kind: 'text', a: 11.15, d: 0.25, c: 14.1, html: '<div class="h">The receipt<br>comes by itself.</div>' },
    { id: 't5', kind: 'text', a: 14.4, d: 0.25, html: '<div class="h" style="font-size:76px">Try it free<br>for 14 days.</div>' },
    { id: 'pill', kind: 'pill', a: 14.55, d: 0.25, html: 'Link in bio' },

    // hook card, with plain rows under it that run off the bottom edge as picture (class tex)
    { id: 'c1', kind: 'card', a: -1, d: 1, c: 6.85, html: '<div id="ring1" class="ring"></div><div class="nm">Card payments</div><div class="sb">Visa and Mastercard</div>' },
    { id: 'c1r', kind: 'plain', cls: 'tex', slot: 'c1r', a: -1, d: 1, c: 6.85, html: `
        <div class="mr"><div class="nm">Bank transfer</div><div class="sb">Pay by account number</div></div>
        <div class="mr"><div class="nm">Cash</div><div class="sb">Pay in person</div></div>
        <div class="mr"><div class="nm">Cheque</div><div class="sb">Post it in</div></div>
        <div class="mr"><div class="nm">PayPal</div><div class="sb">Pay with a balance</div></div>` },

    // the invoice email: the tap lands on #pay
    { id: 'em', kind: 'card', a: 7.1, d: 0.3, c: 8.85, e: 0.15, html: `
        <div class="org">Northwind Studio</div>
        <div class="lab">Amount due</div>
        <div class="amt">$1,250.00</div>
        <div class="due">Due 15 Jan 2027</div>
        <div id="pay" class="btn">Pay $1,250.00</div>
        <div class="rw"><span>Invoice number</span><b>INV-0042</b></div>
        <div class="rw"><span>Date of issue</span><b>8 Jan 2027</b></div>
        <div class="tex">
          <div class="rw"><span>Billed to</span><b>Northwind Studio</b></div>
          <div class="rw"><span>Brand refresh</span><b>1,250.00</b></div>
          <div class="rw"><span>Total</span><b>1,250.00</b></div>
        </div>` },

    // the method list: #rows scrolls inside the viewport, the chosen row (#rowT) travels into the receipt
    { id: 'list', kind: 'card', a: 9.0, d: 0.3, c: 10.3, e: 0.45, html: `
        <div id="vp" class="vp"><div id="rows">
          <div class="row mut"><div class="nm">Bank transfer</div><div class="sb">Pay by account number</div></div>
          <div class="row mut"><div class="nm">Cash</div><div class="sb">Pay in person</div></div>
          <div class="row mut"><div class="nm">Cheque</div><div class="sb">Post it in</div></div>
          <div class="row mut"><div class="nm">PayPal</div><div class="sb">Pay with a balance</div></div>
          <div class="row" id="rowT"><div class="nm">Card</div><div class="sb">Visa and Mastercard</div>
            <div id="sel" class="sel"></div>
            <svg id="chk" class="chk" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#5b3fd0"/><path id="ct" d="M18 33l9 9 19-20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg></div>
          <div class="row tex"><div class="nm">Apple Pay</div><div class="sb">Pay with your phone</div></div>
          <div class="row tex"><div class="nm">Google Pay</div><div class="sb">Pay with your phone</div></div>
          <div class="row tex"><div class="nm">Direct debit</div><div class="sb">Taken each month</div></div>
        </div></div>` },

    // the receipt: settles lower for the closer (slides), #chip is where the traveller lands
    { id: 'rec', kind: 'card', a: 10.72, d: 0.3, slides: [{ a: 14.15, d: 0.55, dy: 90 }], html: `
        <div class="lab">Received from</div>
        <div class="who">Northwind Studio</div>
        <div class="amtbox"><div class="lab">Amount received</div><div class="big">$1,250.00</div></div>
        <div class="rr"><span>Date</span><b>9 Jan 2027</b></div>
        <div class="rr"><span>Paid via</span><i id="chip" class="chip">Card</i></div>
        <div class="tex">
          <div class="rr"><span>For invoice</span><b>INV-0042</b></div>
          <div class="rr"><span>Receipt no.</span><b>R-000031</b></div>
          <div class="ad">12 Harbour Road, Portside<br>billing@northwind.example</div>
        </div>` },
  ],

  rings: [{ el: 'ring1', at: 1.2 }],
  taps: [{ at: 8.2, target: 'pay', dx: 200 }],   // a ring grows from the target's centre and the target presses to 0.97
  scrolls: [{ el: 'rows', a: 9.3, d: 0.55, to: 364 }],
  travel: {
    from: 'rowT', to: 'chip', a: 10.3, d: 1.16,
    fromHtml: '<div class="nm">Card</div><div class="sb">Visa and Mastercard</div>',
    toHtml: 'Card',
  },
  pulses: [15.7, 16.7],                // the closer pill pulses twice in the last 2.5 s
  closerAt: 14.4,                        // where the ending sound starts
  allowOverlap: ['t3>rec'],              // a headline may leave while the next card enters; no bare frame results
  voice: [],                             // with a voice-over: [{ file: 'assets/v/01.wav', at: 0.2, text: 'A client asks: can I pay by card?' }, ...] (see cards.md)
  ticks: [9.95],                         // extra tap sounds for events the story draws itself (the row chosen, below)
  onDraw(t, { ease, prog, $ }) {
    const k = ease(prog(t, 9.95, 0.25));
    $('sel').style.opacity = k.toFixed(3);
    $('chk').style.opacity = k.toFixed(3);
    $('chk').style.transform = `scale(${(0.7 + 0.3 * k).toFixed(3)})`;
    $('ct').style.strokeDashoffset = (1 - ease(prog(t, 10.05, 0.3))).toFixed(3);
  },
};
