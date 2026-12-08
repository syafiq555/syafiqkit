<!--LLM-CONTEXT
Status: ✅ One rsync executor; --scp is an alias of --sync. Mirrored uploads fixed on macOS and excluded sources refused (D8, D9), 03/12/2026
Domain: scp-upload; not here: SSH session lifetime → tasks/ssh/session-lifetime/, stdin forwarding → tasks/stdin-forwarding/, stdout capture → tasks/stdout-capture/, distribution → tasks/distribution/
Gotchas (critical, full list in ## Critical Gotchas below):
  - A spawned ssh inherits no ssh2 timeout, so only ConnectTimeout bounds an unreachable host
  - An unread ssh2 channel never emits "close", still live for ssh/executor.ts
  - A reject: needle that can never appear passes while asserting nothing
  - Tests silently poison the real ~/.ssh/known_hosts without REMOTE_CLI_KNOWN_HOSTS
Related: tasks/ssh/session-lifetime/current.md, tasks/stdin-forwarding/current.md, tasks/stdout-capture/current.md
Last updated: 2026-12-08: condensed; Severity column and the Bugs Fixed rows that only pointed at gotchas removed, Quick Start gotcha list replaced by a pointer
-->

# remote-cli: SCP/Sync Upload Summary

## Quick Start (read this first in next session) {#quick-start}

**Where we are**: one rsync executor serves both `--sync` and `--scp`, which differ only in a byte count. Uploads without `--to` land at the mirrored path on macOS again (D8), and uploads rsync would silently skip are refused (D9).

**Immediate next actions (in order)**:
1. Nothing is in flight. Open items are in Next Steps.
2. Before touching upload code, read D2 and D6 to D9 in `decisions/upload-decisions.md`: a new flag joins `SYNC_FLAGS`, which `ALL_FLAGS` is built from, `--scp` stays an alias, `--dry-run` stays offline, and no upload relies on `--relative`.

**Key facts for cold start**:
- `bun test` and `bun run typecheck`. Prove a path change with a live spec: offline specs only assert the command string.
- An absolute local path **requires** `--to`; relative paths mirror under `appPath`.
- Success = `Sent <path> (<size>) -> user@host:<path>` for a file; a directory omits the size.
- `--dry-run` never connects on either command: it echoes `Would run: …` and returns.

**Gotchas that will trip you**:
- A spawned `ssh` gets no ssh2 timeout, so only `ConnectTimeout` bounds an unreachable host (G5).
- Any live test must set `REMOTE_CLI_KNOWN_HOSTS`, or it corrupts the real `~/.ssh/known_hosts` (G4).
- A `reject:` needle absent from `src/` passes vacuously (G6).

---

## Overview

The January `--scp` was relative-path-only, refused absolute paths, never implemented its documented `--to` (B9), and hung forever on every real transfer (B3). All of these are fixed, every failure is loud, and D6 then collapsed both upload paths into one rsync executor.

Current flow, one connection does mkdir and transfer:

```mermaid
flowchart LR
    A[--scp/--sync server path] --> B[validateLocalPath]
    B --> C[resolveDestination<br/>--to / absolute / relative]
    C --> S{assertSendable}
    S -->|excluded or file slash| X[LocalPathError]
    S -->|ok| D{dryRun?}
    D -->|yes| E[echo Would run, exit 0<br/>never connects]
    D -->|no| F[spawn rsync<br/>--rsync-path=mkdir -p dir && rsync]
    F --> G{exit 0?}
    G -->|yes| H[Sent path size -> dest]
    G -->|null| I[reject: killed by signal]
```

---

## Architecture / Data Model

`resolveDestination(localPath, to, appPath)` in `src/utils/scp-dest.ts` is the single owner of the destination rules, shared by both executors.

| Local path | `--to` | Remote path |
|-----------|--------|-------------|
| Relative | absent | `appPath/<mirrored path>` |
| Relative | relative | `appPath/<to>` (overrides the mirror) |
| Relative | absolute | `<to>` verbatim |
| Absolute | relative | `appPath/<to>` |
| Absolute | absolute | `<to>` verbatim |
| Absolute | **absent** | `LocalPathError`: "Absolute local path needs --to" |

`validatePath` guards the final remote path in every row, so `..` is rejected even in an absolute `--to`.

---

## Files

- `src/sync/executor.ts`: the only upload path: `assertSendable()`, `matchingExclude()`, `buildMkdirChain()`, `stripRelativeFlag()`, `buildTransferPaths()`, the `dryRun` early return
- `src/utils/scp-dest.ts`: `resolveDestination()`, `formatBytes()`, `sentSize()`
- `src/cli/parser.ts`: `parseSyncArgs(args, i, singleFile)` serving both spellings, `readFlagValue()`, `isMissingValue()`, `ALL_FLAGS`
- `src/utils/ssh-keepalive.ts`: keepalive constants, `SSH_CONNECT_TIMEOUT_SEC`, `hostKeyOptionsString()` (D5)
- `src/config/paths.ts`: `REMOTE_CLI_CONFIG_DIR` override
- `tests/helpers.ts`: `writeFixtureConfig()`, `writeLiveFixtureConfig()`, `spawnCli()`, `runCli()`, `runCliLive()`, `CliCase`
- `tests/live-sshd.ts`: `startLiveSshd()` / `stopLiveSshd()` / `sshdAvailable()`; generates keys + `sshd_config` into gitignored `tests/fixtures/live/`
- `tests/upload.spec.ts`: offline table-driven cases
- `tests/live-upload.spec.ts`: real-transfer cases

---

## Task Status

| # | Task | Status |
|---|------|--------|
| 1 | Hardening: absolute paths, real `--to`, flag validation, hang fixed, failures loud | ✅ |
| 2 | Tests: 31 offline cases + 9 live cases against a throwaway loopback `sshd`, mutation-verified | ✅ |
| 3 | One rsync executor, `--scp` an alias, directories allowed, `src/scp/` deleted | ✅ |
| 4 | Remote `mkdir` failure reason surfaced by deletion (D6 Consequences) | ✅ |
| 5 | Signal-kill rejection cover | ⬜ deferred, diagnosis unresolved |

---

## Key Technical Decisions

The nine decisions (D1 to D9) record each problem, choice, rejected alternative and consequence. They live in `decisions/upload-decisions.md`; a decision ID cited elsewhere in this doc points there.

| ID | Decision | Status |
|----|----------|--------|
| D1 | Absolute local path requires `--to` | committed |
| D2 | Value-slot detection tests all flags (`ALL_FLAGS`) | committed |
| D3 | Feature tests only, driving the real CLI | committed |
| D4 | Completion line reports sent bytes, not confirmed-landed | committed |
| D5 | Quote inside the `-e` string, never at the call site | committed |
| D6 | `--scp` becomes an rsync-backed alias of `--sync` | committed |
| D7 | `--dry-run` never connects, on either command | committed |
| D8 | Never mirror with `--relative` | committed |
| D9 | Refuse what rsync would silently skip | committed |

## Bugs Fixed

| ID | Issue | Fix |
|----|-------|-----|
| B1 | Uploads without `--to` landed in a nested copy of the local path on macOS. Cause: openrsync ignores the `/./` marker; offline specs asserted only the command | D8, plus live specs |
| B2 | An excluded file source left an empty folder on the server. Cause: full destination path plus a skipped source | D9 |
| B3 | Every real `--scp` transfer hung forever, no output, no exit. Cause: see G1 | Drain both channels; the code it lived in is now deleted |
| B4 | An upload to an unreachable host stalled with no output. Cause: see G5 | `-o ConnectTimeout` in `hostKeyOptionsString()` |
| B5 | The live suite appended a host key to the real `~/.ssh/known_hosts` on every run. Cause: see G4. The suite passed only because of that pollution, since every test failed in isolation | `REMOTE_CLI_KNOWN_HOSTS`, set by `runCliLive` (G4; its quoting is D5) |
| B6 | Two `reject:` assertions passed while asserting nothing. Cause: see G6 | Positive assertions instead |
| B7 | A signal-killed transfer reported success. Cause: `resolve(code ?? 0)` mapped a `null` close code to exit 0 | Reject naming the signal |
| B8 | `Unexpected error:` + raw stack trace on a bad key. Cause: `conn.connect()` throws synchronously instead of emitting `error` | try/catch around `connect()`, settling from the catch |
| B9 | 4 earlier flag-parsing and hint bugs. Cause: `--to` documented but never implemented; a value slot never checked for holding a flag; membership tested against one command's flags only; one mkdir hint for every cause | `readFlagValue()`/`isMissingValue()`/`ALL_FLAGS` (D2) |
| B10 | A path with a space silently split into two ssh arguments on `--sync`. Cause: the value was interpolated unquoted into the string rsync word-splits for `-e` | `hostKeyOptionsString()` quotes it (D5) |
| B11 | A missing `sshd` took 22s to report, blaming the ports. Cause: `spawn`'s `ENOENT` is async and never reaches the synchronous poll loop, so it exhausted its whole budget and returned the loop's own failure reason | `existsSync()` the binary before spawning |
| B12 | The live suite reported `pass` where sshd was unavailable. Cause: cases asserted a skip reason instead of skipping, so a machine that verified nothing looked identical to one that verified everything | Register via `test.skip` from a pre-flight |

---

## Critical Gotchas

### Library (ssh2)
| Issue | Rule |
|-------|------|
| G1: An unread channel stream never emits `close` | Scoped to `ssh/executor.ts` since D6 deleted the other call site. Its `stream.on("data", …)` / `stream.stderr.on("data", …)` handlers are load-bearing, not dead code; removing them reopens the hang for `remote <srv> "cmd"`. Preserve-rule in `.claude/agents/code-simplifier.md`. |
| `conn.connect()` throws synchronously | A malformed/unparseable key throws rather than emitting `error`, so an event-only `new Promise` executor lets it escape as a raw stack trace. Wrap it. |
| Neither `readyTimeout` nor keepalive catches a non-settling promise | Both assume the link is the problem. Here the handshake succeeded and the link was healthy, so only a `settled` guard plus an explicit deadline bounds it. |

### CLI / transfers
| Issue | Rule |
|-------|------|
| `-R` can return through `--flags` | `--flags` replaces the default string wholesale and `R` can be fused (`-4avR`), so `stripRelativeFlag()` edits the resolved flags. |
| rsync nests a directory one level too deep | `src` vs `src/` decides nesting vs contents. Verify with local `rsync -n` between two temp dirs; no SSH needed. |
| `--mkpath` unavailable on macOS | macOS 15+ ships openrsync, not GNU rsync. Chain the mkdir into rsync's remote command via `--rsync-path` instead (`buildMkdirChain()`). |
| G4: A live test poisons the real `~/.ssh/known_hosts` | The CLI's `StrictHostKeyChecking=accept-new` writes the fixture's per-run host key into the developer's own file, so the next run fails verification. Redirecting `HOME` cannot prevent it, because OpenSSH resolves `~` via `getpwuid()`. Set `REMOTE_CLI_KNOWN_HOSTS`; `runCliLive` does. |
| G5: A spawned `ssh` inherits no ssh2 timeout | `readyTimeout` bounds a handshake, keepalive bounds an *established* session, and neither reaches a spawned binary, so only `-o ConnectTimeout` bounds TCP connect. Without it an unreachable host stalls silently and indefinitely. Set in `hostKeyOptionsString()`. |
| G6: A `reject:` needle that can never appear passes while asserting nothing | Verify every `reject:` against `grep -rn "<needle>" src/`; zero hits means the assertion is vacuous. Prefer a positive `expect:` on the correct output. |
| A value interpolated into `-e`'s ssh string splits on spaces | `spawn` passes an argv array through untouched, but **rsync word-splits** the single `-e` string. Quote inside `hostKeyOptionsString()`. |
| A suite reports `pass` for cases that never ran | `bun:test` picks `test` vs `test.skip` at module-eval time, before `beforeAll` can boot a dependency. Decide from a registration-time pre-flight (`sshdAvailable()`), else an unavailable sshd reads as verified. |

---

## Testing

`bun test`. Offline cases use fixture config (`REMOTE_CLI_CONFIG_DIR`) with RFC 5737 TEST-NET-1 hosts, so no test can reach a real server (D3); keep any new case on them. Each is one row in `tests/upload.spec.ts`'s `CliCase[]` table; live cases go in `tests/live-upload.spec.ts` and get their runner from the `live()` wrapper.

The live suite boots an unprivileged `sshd` on a loopback high port (`tests/live-sshd.ts`), so it needs no server and no admin rights. Where `sshd` is unavailable it reports `skip`, never `pass`.

Verification performed:
- Mutation-tested both suites: reverting 5 earlier bugs turned 3, 2, 1, 1 and 1 offline tests red; removing G1's drain handlers turns the live suite red with a real timeout. Source restored byte-identical each time.
- Every live case also passes in isolation, which is what caught the `known_hosts` pollution: they passed only as a group beforehand.
- The rsync mkdir chain was proven against the live `sshd` before `src/scp/` was deleted: a file into `np/deep/nest` and a directory into `np2/deeper/tree` both landed, nested children included.

---

## Last Session

- 03/12/2026: shipped D8 (1.514.4), then D9 after review. Read-only check of the configured servers found no stray `Users`, `private` or `Volumes` folder on the 16 reachable ones.

---

## Next Steps {#next-steps}

### Unverified servers and edge-case paths
- [ ] 🟢 `mrcount-staging`, `autorentic-cloudways`, `autorentic-staging-cloudways` and `autorentic-tooluse` timed out, so they are unchecked for a stray `Users` folder under `appPath` (the Cloudways three are retired per their config names)
- [ ] 🟢 `./` or `../` alone as the source is still rejected as unsafe characters (older than D8)

### Coverage gaps
- [ ] 🟡 Signal-kill rejection has no automated cover, and the diagnosis is open: `spawnRsync`'s `code === null` branch fires for a TERMed child when probed directly, yet killing the real child yielded exit 1 with no signal message across four probe variants. Re-attempt against the rsync implementation.
- [ ] 🟢 `REMOTE_CLI_KNOWN_HOSTS` has no test asserting the real `known_hosts` is untouched by a full `bun test` run; the current case only checks the fixture file gets written.

### Deferred / accepted
- [ ] 🟢 `ScpError` is defined in `src/errors.ts` with zero throw sites. Kept for taxonomy stability; delete if nothing reclaims it.
