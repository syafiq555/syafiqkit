# Testing traps, tools/remote-cli

Read before adding or changing a spec under `tests/`. The suite list is in #suites below; the commands and the three hard rules are in `CLAUDE.md` #testing. This file holds the traps behind them, each keyed by the symptom a failing run shows.

## Suites and helpers {#suites}

- Most cases drive the real CLI as a subprocess and assert on its output. The exception is `tests/get.spec.ts` (below), which calls the resolvers in `src/get` directly.
- `tests/upload.spec.ts`: offline. Argument construction and destination resolution via `--dry-run` against unroutable hosts (`runCli()`), plus stdout/stderr stream separation.
- `tests/get.spec.ts`: offline. `--get` source and target resolution (`resolveSource`, `resolveTarget` from `src/get`).
- `tests/live-upload.spec.ts`: real transfers against a throwaway loopback `sshd` (`runCliLive()`): bytes landing, the `Sent` line, nested remote `mkdir`, loud failure on an unwritable destination, captured stdout with no ANSI surviving a gzip round-trip.
- `tests/live-jump.spec.ts`: ProxyJump through a throwaway `.ssh/config` (`runCliLiveWithHome()` points `HOME` at it): a dead jump host in front of a reachable target, proving the hop.
- `tests/helpers.ts` holds `writeFixtureConfig()`, `writeLiveFixtureConfig()`, `runCli()`, `runCliLive()`, `runCliLiveWithHome()` and the `CliCase` type. `tests/live-sshd.ts` holds `startLiveSshd()`, `stopLiveSshd()` and `sshdAvailable()`.
- Config isolation: `REMOTE_CLI_CONFIG_DIR` overrides `CONFIG_DIR` (and so `SECRETS_PATH`). The helpers generate a fixture `servers.json` and a dummy key at runtime; both are gitignored.
- Fixture hosts are `192.0.2.0/24` (RFC 5737 TEST-NET-1), guaranteed unroutable, so no test can reach a real server.
- Adding a case: one row in the `CliCase[]` table with `name`, `args`, optional `expect`/`reject` substrings, optional `fails: true`.

## Traps {#traps}

Find a trap by its symptom in the left column. The three hard rules (`reject:` needles, stream routing, `runCliLive`) are in `CLAUDE.md` #testing; their costs are here.

| Symptom | Cause, cost and fix |
|---|---|
| A case passes while asserting nothing | A `reject:` needle that can never appear. `reject: ["-P "]` kept passing after the move to rsync, which spells the port `-p`; `"only transfers single files"` names code deleted since. Zero hits under `src/` means the assertion is vacuous. |
| Banner or `Sent` text passes on the wrong stream | `CliResult.output` merges both streams, so a case passes whichever one the text used. This is how the banner sat on stdout undetected. |
| Live tests pass together and fail one at a time with `REMOTE HOST IDENTIFICATION HAS CHANGED` | A live spawn without `REMOTE_CLI_KNOWN_HOSTS` writes the per-run fixture host key into the developer's real `~/.ssh/known_hosts` (`accept-new`). The next run fails host-key verification. |
| Escape bytes not found in a case that expects them | `runCli` and `runCliLive` strip ANSI from both streams. Capture with `spawnSync` and `encoding: "buffer"` directly; see `capture()` in `tests/live-upload.spec.ts`. |
| A case returns another case's output | `runCli` caches by argv. A case whose result depends on state changing mid-suite needs an argv no other case uses. |
| A real transfer replayed from a cache | `runCliLive` is uncached on purpose: a transfer has side effects, so its result must not be replayed. |
| A connection case passes in milliseconds with no transfer | `--dry-run` is offline on both commands (`executeSync` returns after echoing), so it proves arguments only. A case that needs a real connection omits `--dry-run` and expects the 4s `runCli` timeout. |
| Live cases report `skip` on a machine without `sshd` | Expected. Live suites skip, never fail, where `/usr/sbin/sshd` or `USER` is missing, decided by `sshdAvailable()` at registration. A suite that reports `pass` while doing nothing is what this prevents. |
| A live case reports `pass` though its server never started | `bun:test` chooses `test` or `test.skip` at module evaluation, before `beforeAll` can boot anything. Decide from `sshdAvailable()` at registration, and throw inside the body if the boot later fails. |
| `Cannot find module 'bun:test'` in the IDE while `bun run typecheck` passes | `"types": ["bun"]` is missing from `tsconfig.json`. Typecheck does not need it, so it passes without it. |
