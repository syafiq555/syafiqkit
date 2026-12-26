// Phone proof engine: gradient field, speech bubble, upright phone with a complete screen, one lifted proof card at a time.
// Everything comes from window.PHONE_PROOF (see phone-proof.story.js); draw(t) is a pure function of t, so renders repeat.
// Load order in film.html: engine.js, the story, then PP.start(window.PHONE_PROOF).
window.PP = (() => {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const bezier = (x1, y1, x2, y2) => {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t, dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return (x) => {
      x = clamp(x);
      let t = x;
      for (let i = 0; i < 8; i++) { const e = X(t) - x; if (Math.abs(e) < 1e-5) break; const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= e / d; }
      return Y(clamp(t));
    };
  };
  const OUT = bezier(0.23, 1, 0.32, 1);
  const inOut = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const $ = (s) => document.querySelector(s);
  const typed = (str, a, b, t) => str.slice(0, Math.round(str.length * clamp((t - a) / (b - a))));

  const CARD_IN = 0.12, SETTLE = 0.25, SETTLE_BEFORE_SWAP = 0.15;
  const SWAP_OUT = 0.06, SWAP_IN = 0.06, SWAP_DY = 12;
  const BUBBLE_EXIT = 0.10, BUBBLE_GAP = 0.05, BUBBLE_IN = 0.22;
  const FIRST_MOTION_BY = 1.5, END_AFTER_LAST_WORD = 0.7, SAFE_BOTTOM = 1260;
  const PHONE = { left: 220, width: 700, top: 690 };
  const CARD_W = 745;
  const SYS = "-apple-system,'SF Pro Text',Inter,system-ui,sans-serif";

  const STATUS_BAR = '<div class="sb"><span>9:41</span><span class="ic"><i class="sg"><b></b><b></b><b></b><b></b></i><i class="wf"></i><i class="bt"><u></u></i></span></div>';
  const rows = (list) => `<div class="in">${list.map(([k, v, small]) => `<div><div class="k">${k}</div><div class="v${small ? ' s' : ''}">${v}</div></div>`).join('')}</div>`;

  const bubbleExitAt = (list, i) => (list[i + 1] ? list[i + 1].at : Infinity);
  const bubbleEnterAt = (list, i) => (i === 0 ? 0 : list[i].at + BUBBLE_EXIT + BUBBLE_GAP);

  const start = async (S) => {
    const B = { accent: '#a5f3d0', accentInk: '#0b4a36', accentDeep: '#0e7c5a', ink: '#131a26', ...S.brand };
    const ground = B.ground, glow = B.glow;
    const warnings = [];
    const warn = (m) => warnings.push(m);

    const fontCss = B.font && B.font.file ? `@font-face{font-family:'${B.font.family}';src:url(${B.font.file});font-weight:100 900}` : '';
    const family = B.font ? `'${B.font.family}',` : '';
    document.head.insertAdjacentHTML('beforeend', `<style>${fontCss}
      :root{--accent:${B.accent};--accent-ink:${B.accentInk};--accent-deep:${B.accentDeep};--ink:${B.ink};--display:${family}-apple-system,'Helvetica Neue',Arial,sans-serif;--screen-font:${B.screenFont || SYS};--wrong-bg:${(B.wrong && B.wrong.bg) || ground[0]};--wrong-fg:${(B.wrong && B.wrong.fg) || B.accent};--fade:${ground[2]}}
      ${S.css || ''}</style>`);

    const logo = B.logo ? `<img class="wm" src="${B.logo}">` : `<div class="wm wmt">${B.wordmark || ''}</div>`;
    const step = S.step ? `<div class="pl">${S.step.n}/${S.step.of}</div>` : '';
    document.body.innerHTML = `<div id="stage">
      <div class="top">${logo}${step}</div>
      <div id="bub"></div>
      <div id="cam"><div class="ph" id="ph" style="left:${PHONE.left}px;top:${PHONE.top}px;width:${PHONE.width}px"><div class="scr" id="scr"><div id="veil"></div></div></div></div>
      <div class="fadeb"></div>
      <div class="lk" id="lk">${(S.closer && S.closer.pill) || ''}</div></div>`;
    $('#stage').style.background = `radial-gradient(800px 700px at 0% 0%,${glow[0]},transparent 65%),radial-gradient(900px 700px at 100% 100%,${glow[1]},transparent 70%),linear-gradient(170deg,${ground[0]} 0%,${ground[1]} 70%,${ground[2]} 100%)`;
    if (S.closer && S.closer.pillTop) $('#lk').style.top = S.closer.pillTop + 'px';

    const screens = S.screens.map((sc, i) => {
      const el = document.createElement('div');
      el.className = 'layer'; el.id = 'sc-' + sc.id;
      el.style.background = sc.bg || '#fff';
      el.innerHTML = `<div class="hdr" style="background:${sc.bg || '#fff'}">${sc.header}</div><div class="sc" style="padding-top:${sc.headerH}px">${sc.body}</div>`;
      $('#scr').insertBefore(el, $('#veil'));
      return { ...sc, el, body: el.querySelector('.sc'), first: i === 0 };
    });
    const byId = Object.fromEntries(screens.map((s) => [s.id, s]));

    const bubbleList = S.bubbles;
    const bubbleNodes = bubbleList.map((b) => {
      const d = document.createElement('div');
      const accent = b.kind === 'accent';
      d.className = accent ? 'rep' : 'bb';
      d.innerHTML = b.html + (b.wrong ? '<i class="xb"></i>' : '');
      d.style.opacity = 0;
      $('#bub').appendChild(d);
      return d;
    });
    const flagged = bubbleList.findIndex((b) => b.closer);
    const closerAt = bubbleList[flagged < 0 ? bubbleList.length - 1 : flagged].at;
    const pillAt = closerAt + BUBBLE_EXIT + BUBBLE_GAP + 0.1;

    if (B.font && B.font.file) await document.fonts.load(`800 40px '${B.font.family}'`);
    await Promise.all([...document.images].map((i) => (i.complete ? 1 : new Promise((r) => { i.onload = r; i.onerror = r; }))));

    const swaps = (S.swaps || []).slice().sort((a, b) => a.at - b.at);
    const focusTop = S.focusTop || 968;
    const zeroTop = (el) => el.getBoundingClientRect().top;

    const moves = {};
    (S.scroll || []).forEach((m) => {
      const to = typeof m.to === 'string' ? Math.max(0, zeroTop($(m.to)) - focusTop) : m.to;
      (moves[m.screen] = moves[m.screen] || []).push({ at: m.at, d: m.d, to });
    });
    const scrollY = (id, t) => {
      let prev = 0;
      for (const m of moves[id] || []) {
        if (t < m.at) return prev;
        if (t >= m.at + m.d) { prev = m.to; continue; }
        return prev + (m.to - prev) * inOut((t - m.at) / m.d);
      }
      return prev;
    };

    const unionRect = (ids) => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      ids.forEach((id) => { const r = $('#' + id).getBoundingClientRect(); x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); });
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    };

    const cardLeft = PHONE.left + PHONE.width / 2 - CARD_W / 2;
    const cards = S.cards.map((c, i) => {
      const el = document.createElement('div');
      el.className = 'lift'; el.style.left = cardLeft + 'px'; el.style.top = '0px'; el.style.visibility = 'hidden';
      el.innerHTML = c.html + (c.tap ? `<i class="tap" style="${c.tap.css}"></i>` : '');
      $('#cam').appendChild(el);
      const next = swaps.find((s) => s.at >= c.settle && s.at - c.settle < 0.4);
      const out = c.out ?? (next ? SETTLE_BEFORE_SWAP : SETTLE);
      const src = unionRect(c.hide);
      const sy = scrollY(c.screen, c.settle);
      const pad = c.pad ?? 12;
      const target = { x: src.x - pad, y: src.y - sy - pad, w: src.w + 2 * pad, h: src.h + 2 * pad };
      const h = el.offsetHeight;
      const top = target.y + target.h / 2 - h / 2 - (c.raise || 0);
      el.style.top = top + 'px'; el.style.transformOrigin = '0 0'; el.style.visibility = 'visible'; el.style.opacity = 0;
      const sx = target.w / CARD_W, sh = target.h / h;
      if (Math.abs(sx / sh - 1) > 0.12) warn(`card ${i + 1}: its shape differs from its source by ${Math.round(Math.abs(sx / sh - 1) * 100)}%, so the settle stretches it. Change the card's padding or rows until the two match`);
      if (top + h > SAFE_BOTTOM) warn(`card ${i + 1}: bottom at y ${Math.round(top + h)}, below ${SAFE_BOTTOM}. Scroll the screen so its source sits higher`);
      return { ...c, el, out, end: c.settle + out, target, top, h, sx, sh, tapEl: el.querySelector('.tap') };
    });

    // checks of the schedule against the motion rules
    cards.forEach((c, i) => {
      const prev = cards[i - 1];
      if (prev && c.a < prev.end) warn(`card ${i + 1} starts at ${c.a} s before card ${i} has settled (${prev.end.toFixed(2)} s)`);
      swaps.forEach((s) => {
        if (s.at < c.end && s.at + SWAP_OUT + SWAP_IN > c.a) warn(`screen change at ${s.at} s overlaps card ${i + 1} (${c.a} to ${c.end.toFixed(2)} s)`);
      });
    });
    swaps.forEach((s) => {
      bubbleList.forEach((b, j) => {
        if (j === 0) return;
        if (s.at < b.at + BUBBLE_EXIT + BUBBLE_GAP + BUBBLE_IN && s.at + SWAP_OUT + SWAP_IN > b.at) warn(`screen change at ${s.at} s overlaps the bubble change at ${b.at} s: keep the bubble steady during a screen swap`);
      });
    });
    const firstMotion = Math.min(...[...cards.map((c) => c.a), ...swaps.map((s) => s.at), ...(S.scroll || []).map((m) => m.at), ...(bubbleList[1] ? [bubbleList[1].at] : []), ...(S.motion || [])]);
    if (firstMotion > FIRST_MOTION_BY) warn(`first real motion lands at ${firstMotion} s, later than ${FIRST_MOTION_BY} s`);
    const duration = S.duration || (S.lastWord + END_AFTER_LAST_WORD);
    if (S.lastWord && Math.abs(duration - (S.lastWord + END_AFTER_LAST_WORD)) > 0.05) warn(`the film should end ${END_AFTER_LAST_WORD} s after the last word (${(S.lastWord + END_AFTER_LAST_WORD).toFixed(2)} s), not at ${duration} s`);
    bubbleNodes.forEach((n, i) => { const r = n.getBoundingClientRect(); if (r.bottom > SAFE_BOTTOM) warn(`bubble ${i + 1} ends at y ${Math.round(r.bottom)}, below ${SAFE_BOTTOM}`); });

    const screenState = (t) => {
      const st = {};
      screens.forEach((s) => { st[s.id] = { op: 0, dy: 0 }; });
      let cur = screens[0].id;
      let moving = null;
      for (const s of swaps) {
        if (t < s.at) break;
        if (t >= s.at + SWAP_OUT + SWAP_IN) { cur = s.to; continue; }
        moving = s; break;
      }
      if (!moving) { st[cur].op = 1; return st; }
      const o = clamp((t - moving.at) / SWAP_OUT), inn = clamp((t - moving.at - SWAP_OUT) / SWAP_IN);
      st[cur].op = 1 - o;
      st[moving.to] = { op: inn, dy: (1 - OUT(inn)) * SWAP_DY };
      return st;
    };

    const tapScale = (t, at) => 1 - 0.2 * Math.sin(Math.PI * clamp((t - at) / 0.32));

    const draw = (t) => {
      bubbleList.forEach((b, i) => {
        const first = i === 0;
        const e = first ? OUT(t / 0.25) : OUT((t - bubbleEnterAt(bubbleList, i)) / BUBBLE_IN);
        const out = clamp((t - bubbleExitAt(bubbleList, i)) / BUBBLE_EXIT);
        const n = bubbleNodes[i];
        n.style.opacity = (first ? 1 : e) * (1 - out);
        n.style.transformOrigin = b.kind === 'accent' ? 'calc(100% - 136px) 100%' : '136px 100%';
        n.style.transform = first ? `scale(${0.96 + 0.04 * e})` : `translateY(${(1 - e) * 8}px) scale(${0.97 + 0.03 * e})`;
      });
      const lp = OUT((t - pillAt) / BUBBLE_IN);
      $('#lk').style.opacity = lp;
      $('#lk').style.transform = `translateY(${(1 - lp) * 8}px) scale(${0.97 + 0.03 * lp})`;

      const st = screenState(t);
      screens.forEach((s) => {
        s.el.style.opacity = st[s.id].op;
        s.el.style.transform = `translateY(${st[s.id].dy}px)`;
        s.body.style.transform = `translateY(${-scrollY(s.id, t)}px)`;
      });

      let any = 0;
      const hidden = new Set();
      cards.forEach((c) => {
        const live = t > c.a && t < c.end;
        let op = 0, tr = '';
        if (live) {
          c.hide.forEach((id) => hidden.add(id));
          const pin = clamp((t - c.a) / CARD_IN), u = OUT((t - c.settle) / c.out);
          const dx = (c.target.x - cardLeft) * u, dy = (c.target.y - c.top) * u;
          const k = 0.96 + 0.04 * pin;
          op = pin;
          tr = `translate(${dx}px,${dy + (1 - pin) * 14 * (1 - u)}px) scale(${(1 + (c.sx - 1) * u) * k},${(1 + (c.sh - 1) * u) * k})`;
          any = Math.max(any, pin * (1 - u));
        }
        c.el.style.opacity = op; c.el.style.transform = tr;
        if (c.tapEl) {
          const show = live ? clamp((t - (c.a + 0.5)) / 0.2) * (1 - OUT((t - c.settle) / 0.1)) : 0;
          c.tapEl.style.opacity = show; c.tapEl.style.transform = `scale(${tapScale(t, c.tap.at)})`;
        }
      });
      cards.forEach((c) => c.hide.forEach((id) => { $('#' + id).style.visibility = hidden.has(id) ? 'hidden' : 'visible'; }));
      $('#veil').style.opacity = t < closerAt ? (S.veil ?? 0.12) + (S.veilLift ?? 0.6) * any : 0;

      const settle = OUT((t - closerAt) / 0.8);
      const push = (S.push ?? 0.07) * clamp(t / closerAt) * (1 - settle) + 0.012 * clamp((t - closerAt) / 5) * settle;
      const rise = OUT(t / 0.45);
      $('#cam').style.transform = `translateY(${(1 - rise) * 22 + settle * 250}px) scale(${1 + push})`;
      $('.fadeb').style.transform = `translateY(${settle * 250}px)`;
      if (S.onDraw) S.onDraw(t, { clamp, OUT, typed, $ });
    };

    window.DURATION = duration;
    window.draw = draw;
    window.warnings = warnings;
    window.cues = () => ({
      bpm: 100, mood: 'calm', duration, groove: [Math.min(firstMotion, 3), closerAt], hats_from: Math.min(firstMotion, 3), intro_bell: 0.4,
      taps: cards.filter((c) => c.tap).map((c) => c.tap.at), whooshes: [], chimes: [], ending: closerAt, voice: S.voice || [],
    });
    draw(0);
    window.ready = true;
  };

  return { start, rows, typed, clamp, OUT, inOut, STATUS_BAR, SYS };
})();
