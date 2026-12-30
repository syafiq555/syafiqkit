#!/usr/bin/env node
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';

const USAGE = `usage: node check-pass.mjs <pass folder> [--screens part,part] [--interactive] [--since file,file] [--no-critique] [--no-motion] [--no-motion-for part,part] [--public]

Fails a design pass whose folder lacks a required result. Every tool writes into the one pass folder:
  probe-design-system.mjs <repo> --json > <pass>/probe.json
  check-render.mjs <url> --out <pass>/<name>        (one per changed screen, phone and desktop widths)
  record-clickthrough.mjs <url> --steps steps.json --out <pass>/<name> (with --interactive: a phone and a desktop width)
  record-clickthrough.mjs <url> --from-load --out <pass>/motion-<screen>                  (one pair per changed screen,
  record-clickthrough.mjs <url> --from-load --reduced-motion --out <pass>/reduced-<screen>  signed in if it needs it;
      <screen> is the --screens entry with anything but letters and digits as "-", "/" alone as "home".
      --no-motion-for drops the screens with no motion moment; --no-motion drops the whole pass, for a
      one-element fix, an email or a static page)
  app-kit inspect.mjs <url> --app --out <pass>/<name>     (an app screen)
  app-kit lint.mjs --app <files> > <pass>/lint.txt        (an app screen)
  --public (a public marketing page: landing, company site, portfolio; taste's page, whose rules the app-kit
  inspector would fail against the page's own design) asks for taste's checks in place of those two:
  taste consistency.mjs <url> --profile <temp dir> --quick --out <pass>/<name>   (writes report.json there)
  taste copy-lint.mjs <page or source files> --json > <pass>/copy-lint.json
  A sign-up, login, invite, apply or payment step and a shop's storefront are app screens: no --public.
  impeccable critique: the parent saves each reviewer's report as <pass>/critique-a.md and critique-b.md

--screens names each changed screen by a part of its URL ("dashboard", "/admin") or by the check-render
--out folder name ("menu" for <pass>/menu, or <pass>/after-menu and before-menu, whose older run is ignored). Unreadable entries (a dangling link in a leftover browser
profile) are skipped.

--since takes the newest modified time across every file it lists, and every run must be newer than that,
so an edit to one screen's file makes the other screens' runs stale too: re-run each screen's checks after
the last edit to any of them.`;

const args = process.argv.slice(2);
const dir = args.find((a) => !a.startsWith('--') && !isValue(a));
function isValue(a) {
  const i = args.indexOf(a);
  return i > 0 && ['--screens', '--since', '--no-motion-for'].includes(args[i - 1]);
}
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
if (!dir || args.includes('--help')) {
  console.log(USAGE);
  process.exit(dir ? 0 : 2);
}

const files = [];
const walk = (d) => {
  for (const name of readdirSync(d)) {
    if (name === 'frames' || name.startsWith('.')) continue;
    const p = join(d, name);
    let s;
    try {
      s = statSync(p);
    } catch {
      continue;
    }
    if (s.isDirectory()) walk(p);
    else files.push({ path: p, mtime: s.mtimeMs });
  }
};
try {
  walk(dir);
} catch (error) {
  console.log(`cannot read ${dir}: ${error.message}`);
  process.exit(2);
}

const json = (p) => {
  try {
    return JSON.parse(readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
};
const reports = files.filter((f) => f.path.endsWith('.json')).map((f) => ({ ...f, data: json(f.path) })).filter((f) => f.data);
const renders = reports.filter((r) => Array.isArray(r.data.runs) && Array.isArray(r.data.widths));
const inspects = reports.filter((r) => r.data.viewports && Array.isArray(r.data.findings));
const timelines = reports.filter((r) => typeof r.data.frames === 'number' && Array.isArray(r.data.steps));
const consistencies = reports.filter((r) => !Array.isArray(r.data.runs) && Array.isArray(r.data.widths) && r.data.checks && r.data.counts);
const copyLints = reports.filter((r) => Array.isArray(r.data.files) && r.data.cross && r.data.files.every((f) => Array.isArray(f.findings)));
const probes = reports.filter((r) => r.data.stack && r.data.components);
const text = (name) => files.find((f) => basename(f.path) === name);

const since = (opt('--since') || '')
  .split(',')
  .filter(Boolean)
  .map((p) => {
    try {
      return statSync(p).mtimeMs;
    } catch {
      console.log(`--since: no such file ${p}`);
      process.exit(2);
    }
  });
const lastEdit = since.length ? Math.max(...since) : 0;
const fresh = (r) => !lastEdit || (Date.parse(r.data.at) || r.mtime) >= lastEdit;

const rows = [];
const need = (ok, item, why) => rows.push({ ok, item, why });

need(probes.length > 0, 'design-system probe', probes.length ? basename(probes[0].path) : 'no probe.json (probe-design-system.mjs --json)');

// A screen starting with "/" names a path exactly ("/admin" is the home, not every page under it);
// anything else matches as part of the URL.
const matches = (url, part) => {
  if (!part.startsWith('/')) return url.includes(part);
  try {
    const u = new URL(url);
    return part.includes('?') ? u.pathname + u.search === part : u.pathname === part;
  } catch {
    return false;
  }
};
const widthsOf = (r) => r.data.widths.map(Number);
const both = (ws) => ws.some((w) => w < 600) && ws.some((w) => w >= 1024);
const screens = (opt('--screens') || '').split(',').filter(Boolean);
if (screens.length) {
  for (const part of screens) {
    const folderIs = (r) => {
      const folder = basename(dirname(r.path));
      return folder === part || folder.endsWith(`-${part}`);
    };
    const hit = renders.filter((r) => matches(String(r.data.url), part) || folderIs(r));
    const good = hit.filter((r) => both(widthsOf(r)) && fresh(r));
    need(good.length > 0, `check-render: ${part}`, good.length ? good[0].path : hit.length ? (fresh(hit[0]) ? 'no phone and desktop width in one run' : 'older than the last edit') : 'no report for this screen');
  }
} else {
  const good = renders.filter((r) => both(widthsOf(r)) && fresh(r));
  need(good.length > 0, 'check-render', good.length ? `${good.length} report(s)` : renders.length ? 'no fresh phone and desktop run' : 'no report');
}
const failing = renders.filter((r) => r.data.exit === 1 && fresh(r));
need(failing.length === 0, 'check-render verdicts', failing.length ? `FAIL in ${failing.map((r) => r.path).join(', ')} (fix it; a FAIL outside the change: keep that full-page run outside the pass folder and re-run with --selector on the changed region, design-pass-details.md § Captures)` : 'no FAIL');

if (args.includes('--interactive')) {
  const widths = timelines.filter((t) => t.data.steps.length && !t.data.reducedMotion).map((t) => Number((basename(dirname(t.path)).match(/^w(\d+)$/) || [])[1])).filter(Boolean);
  need(both(widths), 'clickthrough (phone and desktop)', widths.length ? `widths ${[...new Set(widths)].join(', ')}` : 'no timeline.json');
}

if (!args.includes('--no-motion')) {
  const still = (opt('--no-motion-for') || '').split(',').filter(Boolean);
  const wanted = screens.length ? screens.filter((part) => !still.includes(part)) : [null];
  const slug = (part) => part.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home';
  const recorded = (kind, part) => timelines.filter((t) => {
    if (!(t.data.frames > 0) || !fresh(t) || Boolean(t.data.reducedMotion) !== (kind === 'reduced')) return false;
    if (kind === 'motion' && !t.data.fromLoad) return false;
    return part === null || basename(dirname(dirname(t.path))) === `${kind}-${slug(part)}`;
  }).length;
  for (const part of wanted) {
    for (const [kind, label, flags] of [['motion', 'motion recording', '--from-load'], ['reduced', 'reduced-motion recording', '--from-load --reduced-motion']]) {
      const n = recorded(kind, part);
      need(n > 0, part === null ? label : `${label}: ${part}`, n ? `${n} recording(s)` : `no fresh record-clickthrough ${flags}${part === null ? '' : ` --out <pass>/${kind}-${slug(part)}`}`);
    }
  }
}

if (args.includes('--public')) {
  const freshConsistency = consistencies.filter(fresh);
  need(freshConsistency.length > 0, 'taste consistency', freshConsistency.length ? `${freshConsistency.length} report(s)` : consistencies.length ? 'older than the last edit' : 'no consistency report.json (taste scripts/consistency.mjs --out <pass>/<name>)');
  const consistencyFails = freshConsistency.filter((r) => r.data.counts.FAIL > 0);
  need(consistencyFails.length === 0, 'taste consistency verdicts', consistencyFails.length ? `FAIL in ${consistencyFails.map((r) => r.path).join(', ')} (fix it, or report why it is false)` : 'no FAIL');
  const freshCopy = copyLints.filter(fresh);
  need(freshCopy.length > 0, 'taste copy-lint', freshCopy.length ? `${freshCopy.length} report(s)` : copyLints.length ? 'older than the last edit' : 'no copy-lint.json (taste scripts/copy-lint.mjs <page> --json > <pass>/copy-lint.json)');
  const copyFails = freshCopy.filter((r) => r.data.files.some((f) => f.findings.some((x) => x.sev === 'FAIL')));
  need(copyFails.length === 0, 'taste copy-lint verdicts', copyFails.length ? `FAIL in ${copyFails.map((r) => r.path).join(', ')} (fix it, or report why it is false)` : 'no FAIL');
} else {
  const freshInspects = inspects.filter(fresh);
  need(freshInspects.length > 0, 'app-kit inspect --app', freshInspects.length ? `${freshInspects.length} report(s)` : inspects.length ? 'older than the last edit' : 'no inspect report');
  const lint = text('lint.txt');
  need(Boolean(lint && readFileSync(lint.path, 'utf8').includes('LINT')), 'app-kit lint --app', !lint ? 'no lint.txt' : readFileSync(lint.path, 'utf8').includes('LINT') ? 'lint.txt' : `lint.txt holds no result (${readFileSync(lint.path, 'utf8').trim().split('\n')[0].slice(0, 120) || 'empty'}): run lint.mjs --app on the changed files by name, .php pages included`);
}

if (!args.includes('--no-critique')) {
  for (const side of ['a', 'b']) {
    const f = text(`critique-${side}.md`);
    const ok = Boolean(f && readFileSync(f.path, 'utf8').trim().length > 200);
    need(ok, `impeccable critique ${side.toUpperCase()} (separate reviewer)`, f ? (ok ? basename(f.path) : 'nearly empty') : `no critique-${side}.md`);
  }
}

const width = Math.max(...rows.map((r) => r.item.length));
for (const r of rows) console.log(`${r.ok ? 'ok  ' : 'MISS'}  ${r.item.padEnd(width)}  ${r.why}`);
const missing = rows.filter((r) => !r.ok);
console.log(missing.length ? `\nPASS INCOMPLETE: ${missing.length} missing (${missing.map((r) => r.item).join('; ')})` : '\nPASS COMPLETE');
process.exit(missing.length ? 1 : 0);
