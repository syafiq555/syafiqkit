(() => {
  const D = window.DESIGN;
  const LAPTOP_FROM = 9.0;
  const ENDING = 15.64;
  const DURATION = 20;

  const INK = '#15181C';
  const GLOW = 'rgba(53,109,141,0.38)';
  const WHITE = '#F5F7FA';
  const MUTED = '#9AA5B1';
  const LABEL = '#8FC1E0';
  const HEAD = '"Plus Jakarta Sans"';
  const BODY = '"DM Sans"';

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = (x) => { x = clamp(x); return x < 0.5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2; };
  const out = (x) => 1 - (1 - clamp(x)) ** 4;
  const mix = (a, b, p) => a + (b - a) * p;
  const mixState = (a, b, p) => Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], p)]));

  const PHONE = {
    solo: { cx: 540, top: 410, h: 1430, a: 1 },
    aside: { cx: 540, top: 1245, h: 600, a: 1 },
    pair: { cx: 872, top: 560, h: 610, a: 1 },
  };
  const LAPTOP = {
    below: { cx: 540, top: -760, w: 1000, a: 0 },
    hero: { cx: 540, top: 470, w: 1000, a: 1 },
    pair: { cx: 478, top: 380, w: 930, a: 1 },
  };

  const toLaptop = (t) => ease((t - 9.0) / 1.15);
  const toPair = (t) => ease((t - ENDING) / 1.1);

  function phoneState(t) {
    const s = mixState(PHONE.solo, PHONE.aside, toLaptop(t));
    return mixState(s, PHONE.pair, toPair(t));
  }
  function laptopState(t) {
    const p = toLaptop(t);
    const s = mixState(LAPTOP.below, LAPTOP.hero, p);
    s.a = clamp(p * 3);
    return mixState(s, LAPTOP.pair, toPair(t));
  }

  function frame(part, t) {
    const f = STORY.footage[part === 'phone' ? 0 : 1];
    const { i0 } = footageKeys(f, t);
    return footageImgs.get(footageUrl(f, i0));
  }

  function shadow(g, s, blur, dy, alpha) {
    g.shadowColor = `rgba(0,0,0,${alpha})`;
    g.shadowBlur = blur * s;
    g.shadowOffsetY = dy * s;
  }
  function noShadow(g) { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; }

  function drawPhone(g, s, st, im) {
    if (st.a <= 0) return;
    const h = st.h * s, w = h * 390 / 844;
    const x = st.cx * s - w / 2, y = st.top * s;
    const bez = h * 0.0125, r = h * 0.058;
    g.save();
    g.globalAlpha = st.a;
    shadow(g, s, 70, 30, 0.55);
    g.fillStyle = '#050607';
    g.beginPath(); g.roundRect(x - bez, y - bez, w + 2 * bez, h + 2 * bez, r + bez); g.fill();
    noShadow(g);
    g.strokeStyle = 'rgba(255,255,255,0.14)';
    g.lineWidth = Math.max(1, 2 * s);
    g.stroke();
    g.beginPath(); g.roundRect(x, y, w, h, r); g.clip();
    if (im) g.drawImage(im, x, y, w, h); else { g.fillStyle = '#333'; g.fillRect(x, y, w, h); }
    g.restore();
    return { x, y, w, h };
  }

  function drawLaptop(g, s, st, im) {
    if (st.a <= 0.001) return;
    const w = st.w * s, bar = w * 0.042, h = w / 1.6;
    const x = st.cx * s - w / 2, y = st.top * s;
    const r = w * 0.016;
    g.save();
    g.globalAlpha = st.a;
    shadow(g, s, 80, 34, 0.55);
    g.fillStyle = '#E9ECEF';
    g.beginPath(); g.roundRect(x, y, w, bar + h, r); g.fill();
    noShadow(g);
    const dot = bar * 0.15;
    ['#FF5F57', '#FEBC2E', '#28C840'].forEach((c, i) => {
      g.fillStyle = c; g.beginPath(); g.arc(x + bar * 0.55 + i * dot * 3.1, y + bar / 2, dot, 0, Math.PI * 2); g.fill();
    });
    const pw = w * 0.34, ph = bar * 0.56;
    g.fillStyle = '#FFFFFF';
    g.beginPath(); g.roundRect(x + w / 2 - pw / 2, y + (bar - ph) / 2, pw, ph, ph / 2); g.fill();
    g.fillStyle = '#5C6574';
    g.font = `600 ${ph * 0.56}px ${BODY}`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('info.azlandrive.com', x + w / 2, y + bar / 2 + ph * 0.03);
    g.beginPath(); g.roundRect(x, y + bar, w, h, [0, 0, r, r]); g.clip();
    if (im) g.drawImage(im, x, y + bar, w, h); else { g.fillStyle = '#333'; g.fillRect(x, y + bar, w, h); }
    g.restore();
  }

  function drawTap(g, s, box, t) {
    if (!D.tap || !box) return;
    const at = D.tap.frame / 30;
    if (t < at - 0.5 || t > at + 0.6) return;
    const px = box.x + D.tap.x * box.w, py = box.y + D.tap.y * box.h;
    const appear = out((t - (at - 0.5)) / 0.3) * (1 - clamp((t - at - 0.3) / 0.3));
    const press = t < at ? 1 - 0.18 * out((t - (at - 0.15)) / 0.15) : 0.82 + 0.18 * out((t - at) / 0.2);
    const R = 34 * s;
    g.save();
    if (t > at) {
      const p = out((t - at) / 0.55);
      g.strokeStyle = `rgba(255,255,255,${0.85 * (1 - p)})`;
      g.lineWidth = 5 * s;
      g.beginPath(); g.arc(px, py, R * (1 + 2.2 * p), 0, Math.PI * 2); g.stroke();
    }
    g.globalAlpha = appear;
    shadow(g, s, 24, 6, 0.35);
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.beginPath(); g.arc(px, py, R * press, 0, Math.PI * 2); g.fill();
    noShadow(g);
    g.strokeStyle = 'rgba(21,24,28,0.35)'; g.lineWidth = 3 * s;
    g.stroke();
    g.restore();
  }

  const STOPS = D.stops ?? [
    [-1, 1.45, 'First screen'],
    [1.45, 3.95, 'Prices: tap one'],
    [3.95, 5.95, 'More of the page'],
    [5.95, 7.95, 'Contact'],
    [9.65, 15.45, 'On a laptop'],
  ];

  function caption(g, s, t, y) {
    for (const [a, b, text] of STOPS) {
      if (t < a - 0.01 || t > b) continue;
      const fin = a < 0 ? 1 : out((t - a - 0.05) / 0.25);
      const fout = 1 - clamp((t - (b - 0.18)) / 0.18);
      const al = fin * fout;
      if (al <= 0) continue;
      g.save();
      g.globalAlpha = al;
      g.fillStyle = '#DCE3EA';
      g.font = `600 ${48 * s}px ${BODY}`;
      g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.fillText(text, 540 * s, (y + 14 * (1 - fin)) * s);
      g.restore();
    }
  }

  function title(g, s, t) {
    const p = toPair(t);
    const settled = p >= 0.5;
    const y = settled ? 1110 : 0;
    const grow = settled ? 1.25 : 1;
    const dip = Math.max(1 - clamp((t - 8.95) / 0.2), clamp((t - 10.05) / 0.3));
    const fade = (settled ? out((t - ENDING - 0.85) / 0.45) : 1 - clamp(p / 0.3)) * dip;
    if (fade <= 0) return;
    g.save();
    g.globalAlpha = fade;
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = LABEL;
    g.font = `800 ${30 * s * grow}px ${HEAD}`;
    if ('letterSpacing' in g) g.letterSpacing = `${6 * s * grow}px`;
    g.fillText(D.label ?? `DESIGN ${D.n} OF ${D.of}`, 540 * s, (150 + y) * s);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    g.fillStyle = WHITE;
    g.font = `800 ${104 * s * grow}px ${HEAD}`;
    g.fillText(D.name, 540 * s, (262 + y + (settled ? 30 + 18 * (1 - fade) : 0)) * s);
    g.restore();
    if (p < 0.5) {
      g.save(); g.globalAlpha = (1 - p * 2) * dip; caption(g, s, t, 346); g.restore();
    }
  }

  function ending(g, s, t, logo) {
    const a = out((t - ENDING - 1.05) / 0.5);
    if (a <= 0) return;
    g.save();
    g.globalAlpha = a;
    const y = 1640 + 16 * (1 - a);
    const lh = 84;
    const lw = logo ? lh * logo.naturalWidth / logo.naturalHeight : 0;
    g.font = `800 ${52 * s}px ${HEAD}`;
    const label = D.brand;
    const tw = g.measureText(label).width / s;
    const gap = 20;
    const total = (logo ? lw + gap : 0) + tw;
    const x0 = 540 - total / 2;
    if (logo) {
      g.fillStyle = WHITE;
      g.beginPath(); g.roundRect((x0 - 10) * s, (y - lh / 2 - 10) * s, (lw + 20) * s, (lh + 20) * s, 14 * s); g.fill();
      g.drawImage(logo, x0 * s, (y - lh / 2) * s, lw * s, lh * s);
    }
    g.fillStyle = WHITE;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(label, (x0 + (logo ? lw + gap : 0)) * s, (y + 2) * s);
    g.restore();
  }

  window.STORY = {
    duration: DURATION,
    frame: 'none',
    align: 'center',
    colors: { page: INK, ink: WHITE, inkMuted: MUTED, accent: LABEL, accentSoft: '#22303A', highlight: LABEL, surface: '#1E2227', line: '#2A3038' },
    fonts: {
      heading: { family: 'Plus Jakarta Sans', weight: 800, file: 'assets/fonts/PlusJakartaSans-800.woff2' },
      body: { family: 'DM Sans', weight: 600, file: 'assets/fonts/DMSans-600.woff2' },
    },
    logo: 'assets/logo.png',
    music: { bpm: 129 },
    footage: [
      { dir: `assets/footage/${D.key}-phone`, n: D.phoneFrames, from: 0, to: DURATION, box: [-4000, 0, 1, 1], fadeOut: 0 },
      { dir: `assets/footage/${D.key}-laptop`, n: D.laptopFrames, from: LAPTOP_FROM, to: DURATION, box: [-4000, 0, 1, 1], fadeOut: 0 },
    ],
    board: (g, t, { W, img }) => {
      const s = W / 1080;
      const glow = g.createRadialGradient(540 * s, 980 * s, 0, 540 * s, 980 * s, 980 * s);
      glow.addColorStop(0, GLOW); glow.addColorStop(1, 'rgba(53,109,141,0)');
      g.fillStyle = glow; g.fillRect(0, 0, W, 1920 * s);

      const lap = laptopState(t);
      const ph = phoneState(t);
      const pairing = toPair(t) > 0;
      const lapImg = frame('laptop', Math.max(t, LAPTOP_FROM));
      const drawL = () => drawLaptop(g, s, lap, lapImg);
      const drawP = () => drawPhone(g, s, ph, frame('phone', t));
      const push = 1 + 0.045 * clamp((t - ENDING - 0.6) / (DURATION - ENDING - 0.6));
      g.save();
      g.translate(540 * s, 1000 * s); g.scale(push, push); g.translate(-540 * s, -1000 * s);
      let box;
      if (pairing) { drawL(); box = drawP(); } else { box = drawP(); drawL(); }
      drawTap(g, s, box, t);
      title(g, s, t);
      ending(g, s, t, img.logo);
      g.restore();
    },
  };
})();
