// Cards engine: a light gradient field, headline text that swaps, white floating cards, one camera push.
// Everything comes from window.CARDS (see cards.story.js); draw(t) is a pure function of t, so renders repeat.
// Contract for render.mjs: window.ready, window.DURATION, window.draw(t), window.warnings, window.cues().
// Load order in film.html: engine.js, the story, then CARDFILM.start(window.CARDS).
window.CARDFILM = (() => {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = (x) => 1 - Math.pow(1 - clamp(x), 4);
  const smooth = (x) => x * x * (3 - 2 * x);
  const prog = (t, a, d) => clamp((t - a) / d);
  const lerp = (a, b, p) => a + (b - a) * p;
  const $ = (id) => document.getElementById(id);

  const FIRST_MOTION_BY = 1.5, END_AFTER_LAST_WORD = 0.7, EXIT_MIN = 0.1, ENTRY_OVERLAP = 0.05;
  const KINDS = {
    text: { cls: 'tx lift', layer: 'top', slot: 'text' },
    card: { cls: 'card lift', layer: 'cards', slot: 'card' },
    pill: { cls: 'cta lift', layer: 'top', slot: 'pill', pulse: true },
    plain: { cls: '', layer: 'cards', slot: null },
  };

  const start = async (S) => {
    const B = {
      ground: ['#faf9ff', '#ece8fb', '#c9bff5'], ring: 'rgba(185,170,242,.9)', accent: '#5b3fd0', soft: '#ece8fb', deep: '#3b2a9e',
      ink: '#141226', uiInk: '#1c1940', uiMut: '#5b5878', texInk: '#625f7f',
      display: { family: "'Helvetica Neue',Arial,sans-serif" }, ui: { family: "-apple-system,'SF Pro Text',Inter,system-ui,sans-serif" },
      ...S.brand,
    };
    const family = (f) => (f.file ? `'${f.family}'` : f.family);
    const fontCss = [B.display, B.ui].filter((f) => f.file).map((f) => `@font-face{font-family:'${f.family}';src:url(${f.file});font-weight:100 900}`).join('');
    document.head.insertAdjacentHTML('beforeend', `<style>${fontCss}
      :root{--display:${family(B.display)};--ui:${family(B.ui)};--ring:${B.ring};--accent:${B.accent};--soft:${B.soft};--deep:${B.deep};--ink:${B.ink};--ui-ink:${B.uiInk};--ui-mut:${B.uiMut};--tex:${B.texInk}}
      ${S.css || ''}</style>`);

    const logo = B.logo ? `<img class="wm" src="${B.logo}" alt="">` : `<div class="wm wmt">${B.wordmark || ''}</div>`;
    document.body.innerHTML = `<div id="f"><div class="top">${logo}</div><div id="cards"></div></div>`;
    $('f').style.background = `linear-gradient(175deg,${B.ground[0]} 0%,${B.ground[1]} 60%,${B.ground[2]} 100%)`;
    const cardsEl = $('cards');

    const items = S.items.map((raw) => {
      const k = KINDS[raw.kind || 'card'];
      const el = document.createElement('div');
      el.id = raw.id;
      el.className = [k.cls, raw.cls].filter(Boolean).join(' ');
      el.style.cssText = raw.style || '';
      el.innerHTML = raw.html;
      (k.layer === 'cards' ? cardsEl : $('f')).appendChild(el);
      return { d: 0.3, c: Infinity, e: 0.15, rise: 14, from: 1, origin: '0 0', slides: [], slot: k.slot, pulse: !!k.pulse, kind: raw.kind || 'card', ...raw, el };
    });

    const trav = S.travel;
    if (trav) {
      const el = document.createElement('div');
      el.id = 'trav'; el.className = 'lift';
      el.innerHTML = `<div class="tl" id="tl1">${trav.fromHtml}</div><div class="tl" id="tl2">${trav.toHtml}</div>`;
      cardsEl.appendChild(el);
    }
    const taps = (S.taps || []).map((tp) => {
      const mark = document.createElement('i');
      mark.className = 'tapm';
      $(tp.target).closest('.card, #cards').appendChild(mark);
      return { dx: 0, dy: 0, ...tp, mark };
    });

    const fonts = [B.display, B.ui].filter((f) => f.file).map((f) => document.fonts.load(`800 40px '${f.family}'`).then(() => document.fonts.load(`600 40px '${f.family}'`)));
    await Promise.all([...fonts, document.fonts.ready, ...[...document.images].map((i) => (i.complete ? 1 : new Promise((r) => { i.onload = r; i.onerror = r; })))]);

    const duration = S.duration || (S.lastWord + END_AFTER_LAST_WORD);
    const push = S.push ?? 0.06;
    const pulses = S.pulses || [];
    const scrollMoves = {};
    (S.scrolls || []).forEach((m) => (scrollMoves[m.el] = scrollMoves[m.el] || []).push(m));
    const scrollY = (id, t) => {
      let prev = 0;
      for (const m of scrollMoves[id] || []) {
        if (t < m.a) return prev;
        if (t >= m.a + m.d) { prev = m.to; continue; }
        return lerp(prev, m.to, ease(prog(t, m.a, m.d)));
      }
      return prev;
    };

    let noPush = false;
    let geo = null;

    const draw = (t) => {
      const pulse = Math.max(0, ...pulses.map((c) => 1 - Math.abs(t - c) / 0.25));
      for (const it of items) {
        const p = ease(prog(t, it.a, it.d)), q = prog(t, it.c, it.e);
        let o = p * (1 - q), dy = (1 - p) * it.rise, blur = 0;
        for (const s of it.slides) {
          const sp = ease(prog(t, s.a, s.d));
          dy += s.dy * sp;
          if (s.fromOpacity !== undefined) o *= lerp(s.fromOpacity, 1, sp);
          if (s.blur) blur += s.blur * (1 - sp);
        }
        const st = it.el.style;
        st.opacity = o.toFixed(3);
        st.visibility = o <= 0.001 ? 'hidden' : 'visible';
        st.transformOrigin = it.origin;
        st.transform = `translateY(${dy.toFixed(2)}px) scale(${((it.from + (1 - it.from) * p) * (it.pulse ? 1 + 0.06 * pulse : 1)).toFixed(4)})`;
        st.filter = blur > 0.01 ? `blur(${blur.toFixed(2)}px)` : 'none';
      }
      cardsEl.style.transform = noPush ? 'none' : `scale(${(1 + push * smooth(clamp(t / duration))).toFixed(5)})`;

      for (const id of Object.keys(scrollMoves)) $(id).style.transform = `translateY(${(-scrollY(id, t)).toFixed(2)}px)`;

      (S.rings || []).forEach((r) => {
        const k = ease(prog(t, r.at, r.d ?? 0.35));
        $(r.el).style.opacity = k.toFixed(3);
        $(r.el).style.transform = `scale(${(1.035 - 0.035 * k).toFixed(4)})`;
      });

      const pressed = new Map();
      taps.forEach((tp) => {
        const k = prog(t, tp.at + 0.05, 0.5);
        tp.mark.style.opacity = (t >= tp.at && k < 1 ? Math.min(1, (t - tp.at) / 0.05) * (1 - k) : 0).toFixed(3);
        tp.mark.style.transform = `scale(${(0.5 + 1.1 * ease(k)).toFixed(3)})`;
        const press = ease(prog(t, tp.at + 0.05, 0.05)) * (1 - prog(t, tp.at + 0.2, 0.05));
        pressed.set(tp.target, Math.max(press, pressed.get(tp.target) || 0));
        const spot = geo && geo.taps.get(tp);
        if (spot) { tp.mark.style.left = `${spot.x}px`; tp.mark.style.top = `${spot.y}px`; }
      });
      pressed.forEach((press, id) => {
        $(id).style.transform = `scale(${(1 - 0.03 * press).toFixed(4)})`;
        $(id).style.filter = `brightness(${(1 - 0.12 * press).toFixed(3)})`;
      });

      if (trav) {
        const k = ease(prog(t, trav.a, trav.d));
        const land = trav.a + trav.d;
        const el = $('trav');
        $(trav.from).style.visibility = t >= trav.a ? 'hidden' : 'visible';
        $(trav.to).style.visibility = t >= land ? 'visible' : 'hidden';
        $(trav.to).style.transform = `scale(${(1 + 0.08 * Math.sin(Math.PI * prog(t, land, 0.3))).toFixed(4)})`;
        el.style.opacity = t >= trav.a && t < land ? 1 : 0;
        if (geo && geo.to) {
          for (const [prop, key] of [['left', 'x'], ['top', 'y'], ['width', 'w'], ['height', 'h']]) el.style[prop] = `${lerp(geo.from[key], geo.to[key], k).toFixed(2)}px`;
          el.style.borderRadius = `${lerp(...(trav.radius || [38, 34]), k).toFixed(1)}px`;
        }
        $('tl1').style.opacity = (1 - smooth(clamp((k - 0.35) / 0.35))).toFixed(3);
        $('tl2').style.opacity = smooth(clamp((k - 0.55) / 0.35)).toFixed(3);
      }
      if (S.onDraw) S.onDraw(t, { clamp, ease, prog, lerp, $ });
    };

    const rectIn = (id, origin) => { const r = $(id).getBoundingClientRect(); return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height }; };
    const measureAt = (t, fn) => { noPush = true; draw(t); const out = fn(cardsEl.getBoundingClientRect()); noPush = false; return out; };
    geo = { taps: new Map() };
    taps.forEach((tp) => {
      geo.taps.set(tp, measureAt(tp.at, (origin) => {
        const r = rectIn(tp.target, origin), host = tp.mark.parentElement === cardsEl ? { x: 0, y: 0 } : rectIn(tp.mark.parentElement.id, origin);
        return { x: r.x + r.w / 2 + tp.dx - host.x, y: r.y + r.h / 2 + tp.dy - host.y };
      }));
    });
    if (trav) {
      geo.from = measureAt(trav.a, (origin) => rectIn(trav.from, origin));
      geo.to = measureAt(trav.a + trav.d, (origin) => rectIn(trav.to, origin));
      const pad = trav.pad ?? 4;
      geo.from = { x: geo.from.x - pad, y: geo.from.y - pad, w: geo.from.w + 2 * pad, h: geo.from.h + 2 * pad };
    }

    const warnings = [];
    const warn = (m) => warnings.push(m);
    const last = items.filter((it) => it.c !== Infinity);
    for (const o of last) {
      if (o.e < EXIT_MIN) warn(`${o.id} exit is ${o.e} s, shorter than ${EXIT_MIN} s`);
      for (const i of items) {
        if (i === o || (S.allowOverlap || []).includes(`${o.id}>${i.id}`)) continue;
        if (i.a < o.c + o.e - ENTRY_OVERLAP - 1e-6 && i.a + i.d > o.c + 1e-6) warn(`exit of ${o.id} (${o.c} to ${(o.c + o.e).toFixed(2)} s) overlaps the entry of ${i.id} (${i.a} to ${(i.a + i.d).toFixed(2)} s)`);
      }
    }
    const slots = {};
    items.filter((it) => it.slot).forEach((it) => (slots[it.slot] = slots[it.slot] || []).push(it));
    Object.values(slots).forEach((list) => list.slice().sort((x, y) => x.a - y.a).forEach((cur, i, arr) => {
      const prev = arr[i - 1];
      if (prev && prev.c === Infinity && cur.a > 0) warn(`${cur.id} enters at ${cur.a} s but ${prev.id} in the same slot never exits`);
    }));
    const hook = items.find((it) => it.kind === 'text');
    if (hook && hook.a > 0) warn('the first text is not complete at t = 0 (give it an a below 0: frame 0 is the thumbnail)');
    const starts = [...items.map((it) => it.a), ...items.flatMap((it) => it.slides.map((s) => s.a)), ...(S.rings || []).map((r) => r.at), ...taps.map((tp) => tp.at), ...(S.scrolls || []).map((m) => m.a), ...(trav ? [trav.a] : [])].filter((a) => a > 0.05);
    const firstMotion = Math.min(...starts);
    if (firstMotion > FIRST_MOTION_BY) warn(`first motion at ${firstMotion} s, later than ${FIRST_MOTION_BY} s`);
    if (S.lastWord && Math.abs(duration - (S.lastWord + END_AFTER_LAST_WORD)) > 0.05) warn(`the film should end ${END_AFTER_LAST_WORD} s after the last word (${(S.lastWord + END_AFTER_LAST_WORD).toFixed(2)} s), not at ${duration} s`);
    (S.voice || []).forEach((v, i) => {
      if (!items.some((it) => it.kind === 'text' && it.a <= v.at + 0.25 && it.c + it.e > v.at)) warn(`voice line ${i + 1} at ${v.at} s has no on-screen line under it`);
    });
    if (trav) {
      const dest = items.find((it) => $(it.id).contains($(trav.to)));
      const src = items.find((it) => $(it.id).contains($(trav.from)));
      if (dest && trav.a + trav.d < dest.a + dest.d) warn(`the traveller lands at ${(trav.a + trav.d).toFixed(2)} s, before ${dest.id} has finished entering (${(dest.a + dest.d).toFixed(2)} s)`);
      if (src && src.c < trav.a) warn(`${src.id} leaves at ${src.c} s, before the traveller lifts out of it at ${trav.a} s`);
    }
    pulses.forEach((p) => { if (p < duration - 2.5 || p > duration - 0.3) warn(`pulse at ${p} s is outside the last 2.5 s`); });
    let bareFrom = null;
    const lifts = [...document.querySelectorAll('.lift')];
    for (let t = 0; t <= duration + 1e-6; t += 0.01) {
      draw(t);
      const top = Math.max(...lifts.map((el) => +el.style.opacity));
      if (top < 0.08 && bareFrom === null) bareFrom = t;
      if ((top >= 0.08 || t + 0.01 > duration) && bareFrom !== null) {
        if (t - bareFrom > 0.03) warn(`no text or card on screen from ${bareFrom.toFixed(2)} to ${t.toFixed(2)} s`);
        bareFrom = null;
      }
    }

    window.DURATION = duration;
    window.draw = draw;
    window.warnings = warnings;
    window.cues = () => {
      const closerAt = S.closerAt ?? Math.max(...items.filter((it) => it.kind === 'pill').map((it) => it.a - 0.15));
      return {
        bpm: 100, mood: 'calm', duration: +duration.toFixed(2), groove: [0.9, closerAt], hats_from: 0.9, intro_bell: 0.4,
        taps: [...taps.map((tp) => +(tp.at + 0.05).toFixed(2)), ...(S.ticks || [])],
        whooshes: [...items.filter((it) => it.kind === 'card' && it.a > 0).map((it) => ({ at: +(it.a - 0.05).toFixed(2) })), ...(trav ? [{ at: trav.a, length: 0.7 }] : [])],
        chimes: trav ? [{ at: +(trav.a + trav.d).toFixed(2), note: 88, gain: 0.08 }] : [],
        ending: closerAt, voice: (S.voice || []).map(({ file, at, text }) => ({ file, at, text })),
        ...(S.cues || {}),
      };
    };
    draw(0);
    window.ready = true;
  };

  return { start, clamp, ease, smooth, prog, lerp };
})();
