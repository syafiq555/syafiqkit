#!/usr/bin/env node
// Token lint starter: copy into a project's scripts/ and run it first in the build
// ("build": "node scripts/lint-tokens.mjs && ..."). Dependency-free, so it runs in a
// Docker frontend stage too, as long as that stage COPYs the script before `npm run build`.
//
// usage: node lint-tokens.mjs [path ...]
//   With no paths it checks GUARDED below. Start GUARDED with the screens a design pass
//   has cleaned and widen it as each next screen is cleaned, so the build never fails on
//   screens nobody has touched yet.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const GUARDED = ['resources/js/Pages', 'resources/js/Components'];
const EXTENSIONS = ['.tsx', '.jsx', '.vue', '.svelte', '.blade.php'];

const rules = [
    { pattern: /\btext-\[(?:[0-9]|10)px\]/, message: 'text under 11px: use the smallest named size token' },
    { pattern: /\bborder-l-\[\d+px\]/, message: 'one-sided stripe border: show the state as text or a badge' },
    { pattern: /style=\{\{[^}]*(?:boxShadow|backgroundColor|color)\s*:/, message: 'inline colour or shadow: move it to a class or token' },
    { pattern: /(?:'—'|"—"|>\s*—\s*<)/, message: 'em dash placeholder: render "-" through an empty-value atom' },
];

const root = process.cwd();
const targets = process.argv.slice(2).length ? process.argv.slice(2) : GUARDED;

function files(path) {
    const full = join(root, path);
    let stat;
    try {
        stat = statSync(full);
    } catch {
        return [];
    }
    if (stat.isFile()) return [full];
    return readdirSync(full)
        .flatMap((name) => files(join(path, name)))
        .filter((f) => EXTENSIONS.some((ext) => f.endsWith(ext)));
}

const failures = [];
for (const file of targets.flatMap(files)) {
    readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
        for (const rule of rules) {
            if (rule.pattern.test(line)) {
                failures.push(`${relative(root, file)}:${i + 1}  ${rule.message}\n    ${line.trim()}`);
            }
        }
    });
}

if (failures.length > 0) {
    console.error(`lint-tokens: ${failures.length} breach(es)\n\n${failures.join('\n')}`);
    process.exit(1);
}
console.log('lint-tokens: clean');
