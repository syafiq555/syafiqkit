# Mod kit tests: stubs and test-writing tricks

Read when: writing or fixing a `*.test.ts` mod test, or a test that fails or times out against a stubbed host.

Not here: pane and band drawing, and what Desktop or the terminal draws → `CLAUDE-mod-drawing.md`.

## Kit stubs {#stubs}

**The kit's stubs do not behave like the host.** A test that fails on one of these may fail for a reason the mod does not have.

- `find` locates a `Button` or `Input` by key, not a `Text` or `Box`: match Texts with `findAll({ type: 'Text', text: /re/ })`.
- `process.spawn` stub: an async generator yielding `{ stream, text }`, ending with `return { value: { code, signal } }`, or the hook is skipped as "returned neither { value } nor { deny }".
- `process.run` stub gets the call's options under `e.init` (`e.init.stdin`, `e.init.timeoutMs`), not on `e`.
- `process.run` log also holds the band's background `git` polls: a count of picture work filters `git` out.
- `clock.every` stub returns `{}`, not the host's `{ cancel }`: guard with `typeof timer.cancel === 'function'`.
- A stub cannot return a function ("not plain data"), so a test cannot fire a timer. Drive timer work through an event the mod also hooks (the wrap-up chips re-poll on `turn.complete`).
- `press` resolves only when the whole handler has, so a mid-run state (a spinner, a progress row) cannot be read through `press`; the test times out.
- To see mid-run state: an `async` stub awaiting a gate promise (`on('fs.read', async () => { await gate; ... })`), `$.command.run` started un-awaited, and the Pane mounted while the gate holds.
- Atom `update` reaches the kit as `state.set` (`{ plugin, key, value }`), but stubbing `state.set` replaces the kit's store and fails the test: observe a coalesced redraw through a gated `clock.sleep` stub instead.
- `$.ui.ask` is answered by `on('tool.call', { tool: 'AskUserQuestion' }, ...)` returning `{ result: { questions, answers: { [question]: label } } }`, or `{ deny }` for a dismissal. `on('ui.ask')` refuses to load.
- `$.prompt.compose({...})` needs `model` and `promptModel`, or the hook is skipped.
- An `Image` `{ file }` under `/home/...` is refused as a network path (macOS automounts `/home`): stub HOME as `/Users/test`.
- `$.ui.mount` of a transcript component needs `plugin`.
- A second `on()` for an event a helper already stubs fails the load ("registered twice"): give the helper a skip list.
- A `fs.read` stub that answers every path also answers `mod.log`'s read, so the log write carries the doc. A test asserting on writes filters by path (`/typeset/`).
- `claude plugin test` takes no file filter: a throwaway timing probe runs from a `/tmp` copy of the tree without `register.test.ts`.
- Design pass on a list: dump `ui.findAll({})` (type, key, label, string children) on a fixture shaped like the colleague's layout; web capture scripts don't apply. The kit has no `ui.tree` and no `process`.
- A failed `expect` prints no test line: find it by dumping `findAll({ type: 'Text' })` texts or `console.log` step markers, then delete the markers.
- A kit test can import a pure function straight from the mod (`import { cutLineAt } from './src/core/format.js'`) and unit-test it with no Pane. Plain `node` cannot load those modules, since they import the host.
- A doc page's body draws as `Markdown` nodes: read its words with `findAll({ type: 'Markdown' })` and `props.text`.
