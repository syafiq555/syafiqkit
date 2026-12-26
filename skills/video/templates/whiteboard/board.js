// Whiteboard explainer: a hand-drawn board that draws itself, driven by STORY.whiteboard.
// Load it with  scripts: ['whiteboard/board.js']  in story.js. Vertical 1080x1920 only.
// Every value comes from t and a seeded random stream, so frames never shimmer and renders repeat.
(() => {
  const DEFAULTS = {
    seed: 23,
    fonts: { marker: 'PermanentMarker', hand: 'PatrickHand' },
    colors: { ink: '#17324d', accent: '#3d7f99', wash: '#cfe7ee', problem: '#c2453d' },
    zoom: 1.5,
    big: 1.5,
    focus: [810, 1210, 900],
    base: 366,
    pitch: 230,
    pen: true,
    safe: { left: 120, right: 960, rightLow: 780, lowFrom: 840, top: 246, bottom: 1260 },
  };
  const TITLE_Y = 272;
  const SLOT = { cx: 820, w: 370, cyOff: 112 };
  const GAP_EXIT = 0.7;

  const mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let rnd = mulberry(23);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, p) => a + (b - a) * p;
  const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

  const resample = (pts, step = 6) => {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], d = dist(a, b);
      if (d === 0) continue;
      const n = Math.max(1, Math.round(d / step));
      for (let k = 1; k <= n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]);
    }
    return out;
  };
  const wobble = (pts, amp) => {
    const p1 = rnd() * 6.28, p2 = rnd() * 6.28, f1 = 0.014 + rnd() * 0.012, f2 = 0.022 + rnd() * 0.014;
    let s = 0;
    return pts.map((p, i) => {
      if (i) s += dist(pts[i - 1], p);
      return [p[0] + amp * Math.sin(s * f1 + p1) + (rnd() - 0.5) * 0.7, p[1] + amp * Math.sin(s * f2 + p2) + (rnd() - 0.5) * 0.7];
    });
  };
  const pathLen = (pts) => pts.reduce((s, p, i) => s + (i ? dist(pts[i - 1], p) : 0), 0);

  const L = (x1, y1, x2, y2) => [[x1, y1], [x2, y2]];
  const ell = (cx, cy, rx, ry, a0 = -90, a1 = 270, n = 40) => {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
    return out;
  };
  const rr = (x, y, w, h, r = 8) => {
    const pts = [[x + r, y]];
    const corner = (cx, cy, a0) => { for (let i = 0; i <= 5; i++) { const a = (a0 + 90 * i / 5) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
    corner(x + w - r, y + r, -90); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, 90); corner(x + r, y + r, 180);
    pts.push([x + r, y]);
    return pts;
  };
  const qb = (a, c, b, n = 20) => {
    const out = [];
    for (let i = 0; i <= n; i++) { const t = i / n; out.push([(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]]); }
    return out;
  };

  // Icon drawings. Each returns strokes {pts, col, w}; col is 'ink' (default), 'accent' or 'problem'.
  const S = (pts, col, w) => ({ pts, col, w });
  const jit = () => (rnd() - 0.5) * 2.4;
  const over = () => 2 + rnd() * 6;
  const box = (x, y, w, h, col, wd) => [
    S(L(x - over(), y + jit(), x + w + over(), y + jit()), col, wd),
    S(L(x + w + jit(), y - over(), x + w + jit(), y + h + over()), col, wd),
    S(L(x + w + over(), y + h + jit(), x - over(), y + h + jit()), col, wd),
    S(L(x + jit(), y + h + over(), x + jit(), y - over()), col, wd),
  ];
  const ICONS = {
    arrow: (cx, cy, s) => {
      const ax = cx - s / 2, bx = cx + s / 2, mx = cx, my = cy + s * 0.04;
      const ang = Math.atan2(cy - my, bx - mx), hl = Math.min(22, s * 0.3);
      return [S(qb([ax, cy], [mx, my], [bx, cy]), 'ink'), S([[bx - hl * Math.cos(ang - 0.5), cy - hl * Math.sin(ang - 0.5)], [bx, cy], [bx - hl * Math.cos(ang + 0.5), cy - hl * Math.sin(ang + 0.5)]], 'ink')];
    },
    person: (cx, cy, s, o = {}) => {
      const h = s, by = cy + h / 2, r = h * 0.13, headY = by - h + r, neck = by - h + 2 * r, hip = by - h * 0.42;
      return [
        S(ell(cx, headY, r, r)),
        S(L(cx, neck, cx, hip)),
        S(o.up ? [[cx - h * 0.24, neck + h * 0.2], [cx, neck + h * 0.1], [cx + h * 0.24, neck - h * 0.12]] : [[cx - h * 0.24, hip - h * 0.02], [cx, neck + h * 0.1], [cx + h * 0.24, hip - h * 0.02]]),
        S([[cx - h * 0.16, by], [cx, hip], [cx + h * 0.16, by]]),
      ];
    },
    personUp: (cx, cy, s) => ICONS.person(cx, cy, s, { up: true }),
    phone: (cx, cy, s) => {
      const w = s * 0.55, h = s;
      return [S(rr(cx - w / 2, cy - h / 2, w, h, w * 0.16)), S(L(cx - w * 0.14, cy - h / 2 + h * 0.07, cx + w * 0.14, cy - h / 2 + h * 0.07), 'ink', 4.4)];
    },
    bank: (cx, cy, s) => [
      S([[cx - s * 0.5, cy - s * 0.12 - s * 0.06], [cx, cy - s * 0.5 - s * 0.06], [cx + s * 0.5, cy - s * 0.12 - s * 0.06], [cx - s * 0.5, cy - s * 0.12 - s * 0.06]]),
      S(L(cx - s * 0.28, cy - s * 0.06, cx - s * 0.28, cy + s * 0.28)), S(L(cx, cy - s * 0.06, cx, cy + s * 0.28)), S(L(cx + s * 0.28, cy - s * 0.06, cx + s * 0.28, cy + s * 0.28)),
      S(L(cx - s * 0.5, cy + s * 0.38, cx + s * 0.5, cy + s * 0.38)),
    ],
    card: (cx, cy, s) => {
      const w = s, h = s * 0.68;
      return [S(rr(cx - w / 2, cy - h / 2, w, h, 8)), S(L(cx - w / 2, cy - h * 0.2, cx + w / 2, cy - h * 0.2), 'accent'), S(rr(cx - w * 0.38, cy + h * 0.06, w * 0.22, h * 0.22, 3), 'accent', 4.4)];
    },
    wallet: (cx, cy, s) => {
      const w = s, h = s * 0.86;
      return [S(rr(cx - w / 2, cy - h / 2, w, h, 9)), S(L(cx - w / 2 + 6, cy - h * 0.22, cx + w / 2 - 6, cy - h * 0.22), 'ink', 4.4), S(ell(cx + w * 0.26, cy + h * 0.1, h * 0.1, h * 0.1), 'accent', 4.4)];
    },
    banknote: (cx, cy, s) => {
      const w = s * 1.1, h = s * 0.62;
      return [S(rr(cx - w / 2, cy - h / 2, w, h, 5)), S(ell(cx, cy, h * 0.22, h * 0.22), 'accent', 4.4), S(ell(cx - w * 0.36, cy, 3, 3), 'ink', 4.4), S(ell(cx + w * 0.36, cy, 3, 3), 'ink', 4.4)];
    },
    receipt: (cx, cy, s) => {
      const w = s * 0.75, h = s, x = cx - w / 2, y = cy - h / 2;
      return [
        S([[x, y], [x + w, y], [x + w, y + h], [x + w * 0.83, y + h - h * 0.08], [x + w * 0.67, y + h], [x + w * 0.5, y + h - h * 0.08], [x + w * 0.33, y + h], [x + w * 0.17, y + h - h * 0.08], [x, y + h], [x, y]]),
        S(L(x + w * 0.2, y + h * 0.25, x + w * 0.8, y + h * 0.25), 'accent', 4.4), S(L(x + w * 0.2, y + h * 0.45, x + w * 0.8, y + h * 0.45), 'accent', 4.4), S(L(x + w * 0.2, y + h * 0.65, x + w * 0.55, y + h * 0.65), 'accent', 4.4),
      ];
    },
    envelope: (cx, cy, s) => {
      const w = s, h = s * 0.7;
      return [S(rr(cx - w / 2, cy - h / 2, w, h, 5)), S([[cx - w / 2, cy - h / 2], [cx, cy + h * 0.12], [cx + w / 2, cy - h / 2]], 'accent', 4.4)];
    },
    tick: (cx, cy, s) => { const k = s * 0.6; return [S([[cx - k * 0.5, cy], [cx - k * 0.12, cy + k * 0.38], [cx + k * 0.55, cy - k * 0.42]], 'accent', 7.5)]; },
    cross: (cx, cy, s) => { const k = s * 0.8; return [S(L(cx - k / 2, cy - k / 2, cx + k / 2, cy + k / 2), 'problem', 7.5), S(L(cx + k / 2, cy - k / 2, cx - k / 2, cy + k / 2), 'problem', 7.5)]; },
    toggle: (cx, cy, s) => {
      const w = s * 0.85, h = s * 0.46;
      return [S(rr(cx - w / 2, cy - h / 2, w, h, h / 2)), S(ell(cx + w / 2 - h / 2, cy, h * 0.32, h * 0.32), 'accent', 6)];
    },
    qr: (cx, cy, s) => {
      const k = s * 0.95, x = cx - k / 2, y = cy - k / 2, f = k * 0.27;
      return [
        S(rr(x, y, k, k, 7)),
        S(rr(x + k * 0.12, y + k * 0.12, f, f, 2), 'accent', 4.4), S(rr(x + k * 0.61, y + k * 0.12, f, f, 2), 'accent', 4.4), S(rr(x + k * 0.12, y + k * 0.61, f, f, 2), 'accent', 4.4),
        S(L(x + k * 0.62, y + k * 0.64, x + k * 0.84, y + k * 0.64), 'ink', 4.4), S(L(x + k * 0.62, y + k * 0.8, x + k * 0.84, y + k * 0.8), 'ink', 4.4), S(L(x + k * 0.5, y + k * 0.5, x + k * 0.5, y + k * 0.84), 'ink', 4.4),
      ];
    },
  };
  window.WHITEBOARD_ICONS = Object.keys(ICONS);

  // Lays icons out in the cells of one or two rows inside a slot and returns [{strokes, weight}].
  const layoutIcons = (list, cx, cy, width, cellMax, rowUnits = 3.7) => {
    const items = list.map((e) => (typeof e === 'string' ? { icon: e } : e));
    items.forEach((it) => { if (!ICONS[it.icon]) throw new Error(`whiteboard icon "${it.icon}" is unknown; use one of ${Object.keys(ICONS).join(', ')}`); });
    const units = (row) => row.reduce((a, it) => a + (it.icon === 'arrow' ? 0.6 : 1), 0);
    const rows = units(items) > rowUnits ? [items.slice(0, Math.ceil(items.length / 2)), items.slice(Math.ceil(items.length / 2))] : [items];
    const out = [];
    rows.forEach((row, ri) => {
      const cell = Math.min(cellMax, width / units(row));
      const y = rows.length === 1 ? cy : cy + (ri ? 1 : -1) * cell * 0.62;
      let x = cx - (cell * units(row)) / 2;
      row.forEach((it) => {
        const w = cell * (it.icon === 'arrow' ? 0.6 : 1);
        const strokes = ICONS[it.icon](x + w / 2, y, it.icon === 'arrow' ? w : cell * 0.92);
        if (it.col) strokes.forEach((s) => { s.col = it.col; });
        out.push({ strokes, weight: it.icon === 'arrow' ? 0.4 : 1 });
        x += w;
      });
    });
    return out;
  };

  let built = null;
  let cfg = null;
  let view = { cam: { z: 1, cx: 540, cy: 960 }, H: 1920 };

  const merge = (a, b) => ({ ...a, ...(b || {}) });

  function build(userCfg, W, H) {
    cfg = { ...DEFAULTS, ...userCfg };
    cfg.fonts = merge(DEFAULTS.fonts, userCfg.fonts);
    cfg.colors = merge(DEFAULTS.colors, userCfg.colors);
    cfg.safe = merge(DEFAULTS.safe, userCfg.safe);
    if (W !== 1080 || H !== 1920) console.warn(`whiteboard is drawn for 1080x1920; this render is ${W}x${H}`);
    if (!cfg.steps || cfg.steps.length < 1 || cfg.steps.length > 5) throw new Error('STORY.whiteboard.steps needs 1 to 5 steps');
    rnd = mulberry(cfg.seed);
    const colorOf = (name) => cfg.colors[name] || name || cfg.colors.ink;
    const rowY = (r) => cfg.base + r * cfg.pitch;
    const steps = cfg.steps.map((s, i) => ({ ...s, to: i + 1 < cfg.steps.length ? cfg.steps[i + 1].at : (cfg.pullback ? cfg.pullback.at : s.at + 6) }));
    const pull = cfg.pullback ? { to: cfg.pullback.at + 1.6, frame: true, ...cfg.pullback } : null;
    const stripY = rowY(steps.length) + 140;

    const ops = [], fills = [];
    const probe = document.createElement('canvas').getContext('2d');
    const fontOf = (kind, size) => `${size}px ${kind === 'marker' ? cfg.fonts.marker : cfg.fonts.hand}`;
    const measure = (str, kind, size) => { probe.font = fontOf(kind, size); return probe.measureText(str).width; };
    const fit = (str, kind, size, maxW) => { const w = measure(str, kind, size); return w > maxW ? size * maxW / w : size; };
    let gy = null, grp = null;

    const strokeOp = (s, t0, t1, o, pre) => {
      const pts = wobble(resample(s.pts), o.amp ?? 1.5);
      const base = s.w || 5.4, ph = rnd() * 6.28, f = 0.03 + rnd() * 0.03;
      const ws = [];
      let acc = 0;
      pts.forEach((p, i) => { if (i) acc += dist(pts[i - 1], p); ws.push(base * (0.78 + 0.38 * (0.5 + 0.5 * Math.sin(acc * f + ph)))); });
      ops.push({ type: 'stroke', pts, ws, col: colorOf(s.col), t0, t1, pre, gy, grp, len: pathLen(pts) });
    };
    const item = (t0, t1, strokes, o = {}) => {
      const lens = strokes.map((s) => pathLen(s.pts));
      const total = lens.reduce((a, b) => a + b, 0) || 1;
      const gap = strokes.length > 1 ? 0.04 : 0;
      const avail = Math.max(0.06, (t1 - t0) - gap * (strokes.length - 1));
      let t = t0;
      strokes.forEach((s, i) => { const d = avail * lens[i] / total; strokeOp(s, t, t + d, o, false); t += d + gap; });
      if (o.wash) fills.push({ pts: o.wash.pts || resample(strokes[0].pts, 8), col: cfg.colors.wash, a: o.wash.a ?? 0.5, t0: t1, gy });
    };
    const text = (t0, t1, str, x, y, size, o = {}) => {
      const kind = o.kind || 'hand';
      const w = measure(str, kind, size);
      const left = o.align === 'center' ? x - w / 2 : x;
      const chars = [...str].map((ch, i) => ({ ch, x: measure(str.slice(0, i), kind, size), w: measure(ch, kind, size), i }));
      ops.push({ type: 'text', str, kind, size, x: left, y, w, chars, col: colorOf(o.col), t0, t1, gy, pre: !!o.pre });
      return w;
    };

    const title = typeof cfg.title === 'string' ? { text: cfg.title } : (cfg.title || {});
    let titleW = 0;
    if (title.text) {
      const size = fit(title.text, 'marker', 50, 800);
      titleW = measure(title.text, 'marker', size);
      gy = TITLE_Y;
      const live = title.draw;
      const [a, b] = live || [-9, -8.9];
      const put = (strokes) => (live ? item(a, b, strokes, {}) : strokes.forEach((s) => strokeOp(s, -9, -8.9, {}, true)));
      put(box(60, 252, 960, 108, 'ink', 5.6));
      put(box(74, 264, 932, 84, 'accent', 3.4));
      fills.push({ pts: rr(74, 264, 932, 84, 8), col: cfg.colors.wash, a: 0.35, t0: live ? b : -9, gy });
      text(live ? a + (b - a) * 0.4 : -9, live ? b : -8.9, title.text, 540, 322, size, { kind: 'marker', align: 'center', pre: !live });
      gy = null;
    }

    const LAB = 44, LAB_MAX = 416;
    const groups = [];
    steps.forEach((st, r) => {
      const y0 = rowY(r), t0 = st.at, t1 = st.to;
      gy = y0 + 10;
      grp = null;
      item(t0, t0 + 0.5, [S(ell(150, y0 + 38, 35, 35), 'ink', 5.6)], { wash: { a: 0.75 } });
      text(t0 + 0.38, t0 + 0.5, String(r + 1), 150, y0 + 54, 44, { kind: 'marker', align: 'center' });
      const hs = fit(st.label, 'marker', 46, 320), hw = measure(st.label, 'marker', hs);
      item(t0 + 0.5, t0 + 0.9, box(200, y0 + 2, hw + 40, 72, 'ink', 5.4), { wash: { pts: rr(200, y0 + 2, hw + 40, 72, 6), a: 0.42 } });
      text(t0 + 0.8, t0 + 1.35, st.label, 220, y0 + 52, hs, { kind: 'marker' });
      let ts = t0 + 1.4;
      (st.sub || []).slice(0, 3).forEach((line, i) => {
        text(ts, ts + 0.45, line, 154, y0 + 116 + i * 44, fit(line, 'hand', LAB, LAB_MAX), {});
        ts += 0.5;
      });
      const shrink = [t1 - 0.75, t1 - 0.2];
      const cells = layoutIcons(st.icons || [], SLOT.cx, y0 + SLOT.cyOff, SLOT.w, 110);
      const span = Math.max(0.3, shrink[0] - 0.1 - (ts + 0.1));
      const weight = cells.reduce((a, c) => a + c.weight, 0) || 1;
      if (cells.length && span / weight < 0.25) console.warn(`whiteboard step ${r + 1} gives its icons ${(span / weight).toFixed(2)} s each: start the next step later or use fewer icons`);
      grp = r;
      let ti = ts + 0.1;
      cells.forEach((c) => { const d = span * c.weight / weight; item(ti, ti + d, c.strokes); ti += d; });
      grp = null;
      const camCy = y0 + 320, cy = y0 + SLOT.cyOff;
      const ys = cells.flatMap((c) => c.strokes.flatMap((s) => s.pts.map((p) => p[1])));
      const top = ys.length ? cy - Math.min(...ys) : 0, height = ys.length ? Math.max(...ys) - Math.min(...ys) : 1;
      const [bandTop, bandBottom] = cfg.focus;
      const k = Math.min(cfg.big, (bandBottom - bandTop) / (height * cfg.zoom));
      const centre = Math.max(cfg.focus[2], bandTop + top * k * cfg.zoom);
      groups.push({ shrink, cx: SLOT.cx, cy, k, dx: 380 - SLOT.cx, dy: camCy + (centre - 960) / cfg.zoom - cy });
    });
    gy = null;
    grp = null;

    let frameBottom = null;
    if (pull) {
      const f0 = pull.to - 0.2;
      frameBottom = Math.min(1860, (pull.icons ? stripY + 130 : rowY(steps.length)) + 30);
      if (pull.frame) item(f0, f0 + 1.0, [S(rr(30, 228, 1020, frameBottom - 228, 30), 'accent', 5.2)]);
      if (pull.icons && pull.icons.length) {
        const cells = layoutIcons(pull.icons, 540, stripY, 840, 150, 6);
        const weight = cells.reduce((a, c) => a + c.weight, 0);
        let ti = f0 + 1.0;
        const per = (pull.iconsDur ?? 1.6) / weight;
        cells.forEach((c) => { item(ti, ti + per * c.weight, c.strokes); ti += per * c.weight; });
      }
    }

    const penOps = ops.filter((o) => !o.pre).sort((a, b) => a.t0 - b.t0);
    const home = { z: 1, cx: 540, cy: 960 };
    const pose = (r) => ({ z: cfg.zoom, cx: 380, cy: rowY(r) + 320 });
    const camKeys = [{ t: 0, ...home }];
    steps.forEach((st, r) => {
      if (r === 0) camKeys.push({ t: st.at - 0.5, ...home });
      camKeys.push({ t: st.at, ...pose(r) });
      camKeys.push({ t: r + 1 < steps.length ? st.to - 0.5 : st.to, ...pose(r) });
    });
    if (pull) camKeys.push({ t: pull.to, ...home });

    const grain = document.createElement('canvas');
    grain.width = grain.height = 256;
    const gg = grain.getContext('2d');
    const gr = mulberry(5);
    for (let i = 0; i < 1800; i++) { gg.fillStyle = `rgba(90,80,60,${0.03 + gr() * 0.05})`; gg.fillRect(gr() * 256, gr() * 256, 1 + gr() * 1.5, 1 + gr() * 1.5); }
    return { ops, fills, penOps, camKeys, grain, groups, titleX: [540 - titleW / 2, 540 + titleW / 2], fade: pull && pull.fade };
  }

  const groupState = (r, t) => {
    const d = built.groups[r];
    const p = ease((t - d.shrink[0]) / (d.shrink[1] - d.shrink[0]));
    return { s: lerp(d.k, 1, p), tx: d.cx + lerp(d.dx, 0, p), ty: d.cy + lerp(d.dy, 0, p), cx: d.cx, cy: d.cy };
  };
  const mapPoint = (r, t, p) => { const g = groupState(r, t); return [g.tx + g.s * (p[0] - g.cx), g.ty + g.s * (p[1] - g.cy)]; };

  const camAt = (keys, t) => {
    if (t <= keys[0].t) return keys[0];
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i].t) {
        const a = keys[i - 1], b = keys[i], p = b.t === a.t ? 1 : ease((t - a.t) / (b.t - a.t));
        return { z: lerp(a.z, b.z, p), cx: lerp(a.cx, b.cx, p), cy: lerp(a.cy, b.cy, p) };
      }
    }
    return keys[keys.length - 1];
  };

  const opTip = (o, t) => {
    const p = clamp((t - o.t0) / (o.t1 - o.t0));
    let pt;
    if (o.type === 'text') {
      const n = o.chars.length, k = p * n, i = Math.min(n - 1, Math.floor(k)), c = o.chars[i], f = k - i;
      pt = [o.x + c.x + c.w * f, o.y - o.size * 0.34 + Math.sin(k * 5.2) * o.size * 0.14];
    } else {
      const target = p * o.len;
      let acc = 0;
      pt = o.pts[o.pts.length - 1];
      for (let i = 1; i < o.pts.length; i++) {
        const d = dist(o.pts[i - 1], o.pts[i]);
        if (acc + d >= target) { const k = d ? (target - acc) / d : 0; pt = [lerp(o.pts[i - 1][0], o.pts[i][0], k), lerp(o.pts[i - 1][1], o.pts[i][1], k)]; break; }
        acc += d;
      }
    }
    return o.grp != null ? mapPoint(o.grp, t, pt) : pt;
  };

  function penAt(penOps, t) {
    const first = penOps[0], last = penOps[penOps.length - 1];
    if (t < first.t0) return { w: opTip(first, first.t0), presence: ease((t - (first.t0 - 0.45)) / 0.45) };
    for (let i = 0; i < penOps.length; i++) {
      const o = penOps[i];
      if (t >= o.t0 && t <= o.t1) return { w: opTip(o, t), presence: 1 };
      const n = penOps[i + 1];
      if (!n) break;
      if (t > o.t1 && t < n.t0) {
        const gap = n.t0 - o.t1;
        const a = opTip(o, o.t1), b = opTip(n, n.t0);
        if (gap <= GAP_EXIT) { const k = ease((t - o.t1) / gap); return { w: [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], presence: 1 }; }
        const leaving = 1 - ease((t - o.t1) / 0.35), entering = ease((t - (n.t0 - 0.4)) / 0.4);
        return t < o.t1 + 0.4 ? { w: a, presence: leaving } : { w: b, presence: entering };
      }
    }
    return { w: opTip(last, last.t1), presence: 1 - ease((t - last.t1) / 0.35) };
  }

  const screenY = (wy) => (wy - view.cam.cy) * view.cam.z + view.H / 2;
  const screenX = (wx) => (wx - view.cam.cx) * view.cam.z + 540;

  // Fades what the camera pushes outside the platform's safe area, so no line is clipped or covered.
  function visibility(o) {
    const sf = cfg.safe;
    const groupF = o.gy != null ? clamp((screenY(o.gy) - sf.top) / 24) : 1;
    if (o.type === 'text') {
      const l = screenX(o.x), r = screenX(o.x + o.w);
      const top = screenY(o.y - o.size * 0.95), bot = screenY(o.y + o.size * 0.28);
      const limit = bot > sf.lowFrom ? sf.rightLow : sf.right;
      return Math.min(groupF, clamp((l - sf.left) / 30), clamp((limit - r) / 30), clamp((top - sf.top) / 24), clamp((sf.bottom - bot) / 30));
    }
    if (o.gy === TITLE_Y) {
      const l = screenX(built.titleX[0]), r = screenX(built.titleX[1]);
      return Math.min(groupF, clamp((l - sf.left) / 30), clamp((sf.right - r) / 30));
    }
    if (o.gy != null) return groupF;
    o.minY ??= Math.min(...o.pts.map((p) => p[1]));
    return clamp((screenY(o.minY) - (sf.top - 50)) / 24);
  }

  function drawStroke(g, o, p) {
    const target = o.len * p;
    g.strokeStyle = o.col;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    let acc = 0;
    for (let i = 1; i < o.pts.length; i++) {
      const a = o.pts[i - 1], b = o.pts[i], d = dist(a, b);
      if (acc >= target) break;
      let ex = b[0], ey = b[1];
      if (acc + d > target) { const k = d ? (target - acc) / d : 0; ex = lerp(a[0], b[0], k); ey = lerp(a[1], b[1], k); }
      g.lineWidth = o.ws[i];
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(ex, ey);
      g.stroke();
      acc += d;
    }
  }

  // Letters are traced in writing order: each glyph's outline is stroked, then its fill fades in.
  function drawText(g, o, t, p) {
    g.font = fontOf(o.kind, o.size);
    g.textBaseline = 'alphabetic';
    g.fillStyle = o.col;
    if (o.pre || p >= 1) { g.fillText(o.str, o.x, o.y); return; }
    const n = o.chars.length, slice = (o.t1 - o.t0) / n;
    const baseAlpha = g.globalAlpha;
    g.strokeStyle = o.col;
    g.lineWidth = Math.max(1.6, o.size * (o.kind === 'marker' ? 0.05 : 0.06));
    g.lineJoin = 'round';
    g.lineCap = 'round';
    for (const c of o.chars) {
      if (c.ch === ' ') continue;
      const q = clamp((t - (o.t0 + slice * c.i)) / (slice * 1.7));
      if (q <= 0) continue;
      g.setLineDash([q * o.size * 4.2, 100000]);
      g.strokeText(c.ch, o.x + c.x, o.y);
      g.setLineDash([]);
      g.globalAlpha = baseAlpha * clamp((q - 0.5) / 0.5);
      g.fillText(c.ch, o.x + c.x, o.y);
      g.globalAlpha = baseAlpha;
    }
  }
  const fontOf = (kind, size) => `${size}px ${kind === 'marker' ? cfg.fonts.marker : cfg.fonts.hand}`;

  function drawOp(g, o, t) {
    if (!o.pre && t < o.t0) return;
    const a = visibility(o);
    if (a <= 0) return;
    const p = o.pre ? 1 : clamp((t - o.t0) / (o.t1 - o.t0));
    g.save();
    g.globalAlpha = a;
    if (o.grp != null) {
      const gs = groupState(o.grp, t);
      g.translate(gs.tx, gs.ty);
      g.scale(gs.s, gs.s);
      g.translate(-gs.cx, -gs.cy);
    }
    if (o.type === 'text') drawText(g, o, t, p); else drawStroke(g, o, p);
    g.restore();
  }

  // A small drawn marker rides the line being drawn: no hand, nothing to look uncanny.
  function drawPen(g, tx, ty, t) {
    g.save();
    g.translate(tx + Math.sin(t * 37) * 0.6, ty + Math.cos(t * 29) * 0.6);
    g.rotate(-Math.PI * 0.34);
    g.shadowColor = 'rgba(0,30,40,0.25)';
    g.shadowBlur = 10;
    g.shadowOffsetX = 6;
    g.shadowOffsetY = 9;
    g.fillStyle = '#1d2b2a';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(26, -6); g.lineTo(26, 6); g.closePath(); g.fill();
    g.shadowColor = 'transparent';
    g.fillStyle = '#ecebe6';
    g.beginPath(); g.roundRect(24, -8, 22, 16, 3); g.fill();
    g.fillStyle = cfg.colors.ink;
    g.beginPath(); g.roundRect(44, -11, 118, 22, 6); g.fill();
    g.fillStyle = cfg.colors.accent;
    g.fillRect(52, -11, 10, 22);
    g.fillStyle = 'rgba(255,255,255,0.28)';
    g.fillRect(66, -7, 90, 4);
    g.restore();
  }

  window.drawWhiteboard = (g, t, { W, H }, userCfg) => {
    if (!built) built = build(userCfg, W, H);
    const { ops, fills, penOps, camKeys, grain } = built;
    const boardAlpha = built.fade ? 1 - clamp((t - built.fade[0]) / (built.fade[1] - built.fade[0])) : 1;
    if (boardAlpha <= 0) return;
    const cam = camAt(camKeys, t);
    view = { cam, H };
    g.save();
    g.globalAlpha = boardAlpha;
    g.setTransform(cam.z, 0, 0, cam.z, W / 2 - cam.cx * cam.z, H / 2 - cam.cy * cam.z);
    g.fillStyle = g.createPattern(grain, 'repeat');
    g.fillRect(-800, -800, 2700, 3500);
    fills.forEach((f) => {
      const vis = f.gy === TITLE_Y ? visibility({ gy: TITLE_Y }) : f.gy != null ? clamp((screenY(f.gy) - cfg.safe.top) / 24) : 1;
      const a = (f.t0 < -1 ? 1 : clamp((t - f.t0) / 0.3)) * f.a * vis;
      if (a <= 0) return;
      g.save();
      g.globalAlpha = boardAlpha * a;
      g.fillStyle = f.col;
      g.beginPath();
      f.pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      g.closePath();
      g.fill();
      g.restore();
    });
    ops.forEach((o) => drawOp(g, o, t));
    g.restore();

    if (cfg.pen && penOps.length) {
      const pen = penAt(penOps, t);
      if (pen.presence > 0.001) {
        const sx = screenX(pen.w[0]), sy = screenY(pen.w[1]);
        const k = ease(pen.presence);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalAlpha = boardAlpha;
        drawPen(g, lerp(W + 170, sx, k), lerp(sy - 240, sy, k), t);
        g.restore();
      }
    }
  };

  const wire = () => {
    const s = window.STORY;
    if (s && s.whiteboard && !s.board) s.board = (g, t, ctx) => window.drawWhiteboard(g, t, ctx, s.whiteboard);
  };
  wire();
})();
