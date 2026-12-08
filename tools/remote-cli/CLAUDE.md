# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

<!--LLM-CONTEXT
[Scope]: CLI tool for executing commands on remote servers via SSH + file sync (rsync/scp)
[Stack]: Bun, TypeScript, ssh2, zod
[Architecture]: Modular with src/ directory structure
[Key modules]: ssh/ (command exec), sync/ (all uploads, both --sync and --scp), get/ (SFTP download, --get), cli/ (parsing)
-->

---

## Essential Commands {#commands}

| Task | Command |
|------|---------|
| Install deps | `bun install` |
| Run CLI | `bun run index.ts` or `remote` (if aliased) |
| Type check | `bun run typecheck` |
| Test | `bun test` |

> **No build/deploy step.** `~/.local/bin/remote` symlinks to `bin/remote`, a POSIX `sh` wrapper that finds `../index.ts` through its symlink and `bun` on PATH or in `~/.bun/bin`, `/opt/homebrew/bin`, `/usr/local/bin`. It runs from hooks and cron, which lack the shell profile, and source edits apply on the next invocation. New machine: `bun install` here, then `ln -sfn "$PWD/bin/remote" ~/.local/bin/remote`. Supported on macOS and Linux only.
>
> **Config never lives here.** `servers.json` and `secrets.json` stay in `~/.config/remote-cli/` (override with `REMOTE_CLI_CONFIG_DIR`), because the plugin repo is public and `servers.json` holds hosts, users and paths.

---

## CLI Usage {#usage}

`remote --help` prints the syntax. Quote the command: `--help`/`-h`, `--list`/`-l` and `--edit`/`-e` are read anywhere in argv, so `remote <server> ls -l` lists the servers instead of running. Write `remote <server> "ls -l"` (📖 `.claude-companions/shared/CLAUDE-remote-cli-gotchas.md#cli-args`). Servers match by ID, list number, partial name or tag.

### Capturing output (clean stdout) {#stdout-capture}

For `remote <server> "command"`, stdout carries only the remote command's bytes, so capturing, redirecting and piping are safe, binary included: `VAL=$(remote <server> "cat /etc/hostname")`, `remote <server> "gzip -c dump.sql" | gunzip`. `remote <server> "cmd" > out.txt` keeps the banner on the terminal, and `remote <server> "cmd" 2>/dev/null` suppresses decoration entirely. The carve-outs and their reason are under #principles.

### Piping scripts over stdin (mangle-free) {#stdin-pipe}

When stdin is redirected (not a TTY), `executeCommand()` forwards it to the remote command, so a multi-line script reaches a remote interpreter with no shell escaping: `remote "Production" "php" < /tmp/diag.php`. Neither the local zsh nor the remote shell parses those bytes, so `$`, `??`, `{}`, quotes and `%` stay intact. Interactive commands (TTY stdin) are not piped, so they do not block waiting on EOF. This replaces the old base64-bootstrap workaround; use base64 only for a channel that cannot take stdin.

**Upload options** (`--sync` and `--scp`): `--dry-run`/`-n`, `--exclude <pattern>`, `--flags "<rsync-flags>"`, `--to <remote-path>`. Unknown flags and missing values are rejected.

**`--scp` is `--sync` with `singleFile`**: same executor and flags. It only prints the byte count for a single-file source; a directory omits it, since `statSync` would report the inode size. Both accept directories.

**`--to`**: destination relative to `appPath`, or absolute as-is. It replaces the mirrored path and is **required when the local path is absolute**. The rules live in `src/utils/scp-dest.ts`. Both forms send the absolute local path to the resolved destination without rsync's `--relative`: macOS openrsync ignores the `/./` marker it needs, so `-R` is stripped even from `--flags` (📖 `.claude-companions/shared/CLAUDE-remote-cli-gotchas.md#rsync`).

**Excludes**: uploads always exclude `.git`, `node_modules`, `vendor`, `.env` and `.DS_Store`. `--exclude` adds to them; `--flags` replaces the default `-avz --progress` but not the excludes. Exclude patterns containing a slash are relative to the folder being sent. `assertSendable` refuses a file source that matches an exclude (rsync would skip it and could leave an empty folder under its name), a file path ending in a slash, and, without `--to`, a path through a default-excluded name. Send such a file through the stdin pipe: `remote <server> "cat > <remote-path>" < <file>`, which overwrites the remote file with no byte-count check, so name the server by exact ID (matching is fuzzy, first match wins) and check the result (📖 `.claude-companions/shared/CLAUDE-remote-cli-gotchas.md#rsync`).

**`--get`** downloads over SFTP on the same ssh2 login, so password-only servers need no `sshpass`. The path is relative to `appPath`, `~/...` (sent home-relative, since SFTP has no `~`) or absolute. It writes `<target>.part`, checks the byte count against `stat`, then renames. One regular file per call; stdout carries only the local path.

**`--dry-run`** echoes the real command line and never connects, on both commands. It is the quickest check of rsync flag construction, since the echo is built client-side; rsync's own `-n` is server-side and needs a connection, so the echo is the test assertion target.

---

## Architecture {#architecture}

- `index.ts`: orchestration only. `bin/remote`: the `sh` wrapper the `~/.local/bin` symlink targets.
- `src/ssh/`: command execution (`executor.ts`, which cleans up on every terminal path and detaches piped stdin), ProxyJump dialling (`dial.ts`), `~/.ssh/config` parsing (`parser.ts`).
- `src/sync/executor.ts`: every upload, `--sync` and `--scp` alike. `src/get/`: SFTP download. `src/cli/parser.ts`: `parseArgs()` and the `CLICommand` union.
- `src/types.ts`: Zod schemas. `servers.schema.json` is a second JSON Schema for `servers.json`, beside them. `src/errors.ts`: error classes with hints. `src/utils/`: path checks, keepalive constants (ms for ssh2, seconds for the spawned `ssh`, plus `hostKeyOptionsString()`), destination rules.
- `tests/`: see #testing.

---

## Architectural Principles {#principles}

**stdout is the remote command's data channel; everything this CLI says goes to stderr.** `src/ssh/executor.ts` forwards the remote stream straight to `process.stdout`, so any `console.log` in an execute path lands inside a caller's `$(remote …)` and corrupts it. The corruption is silent where it is captured and surfaces far away: a captured credential as `Access denied`, a captured `mysqldump` as `not in gzip format`. This was live until 2026-08-14. Banners, progress, `Sent`, errors and hints use `console.error`.

The deliberate exceptions are a command's own primary output: `--dry-run`'s `Would run:` / `Would fetch:` line, `--get`'s local path, the `--help`/`--list` screens (`src/cli/commands.ts`) and the interactive prompts (`src/cli/interactive.ts`). POSIX calls stdout "conventional output" and stderr "diagnostic output". Before adding a `console.log` anywhere else, ask whether a caller piping the command would want that text in a variable. A real `--sync`/`--scp` is a further carve-out: rsync runs with `stdio: "inherit"` and `--progress`, so its file list and percentages reach stdout directly, and that inheritance also carries its permission errors to the user. Change upload output with rsync's own flags, not a `console.error`.

**One executor per mechanism.** `--scp` is `--sync` with a flag, not a second upload path. The old `scp` executor had a stream-not-drained hang that `sync` fixed; two near-identical paths drift, so keepalive, error handling and the timeout model have one home. The remote `mkdir` rides rsync's own `--rsync-path` rather than a separate ssh2 stage, which was a second auth stack to keep in step.

**Flag validation tests membership in `ALL_FLAGS`, not a per-command set.** A per-command set reads `--to --exclude` as a destination value when a command omits them, misparsing arguments silently. The bug reopens when a second command adds them.

**Every terminal state of an event emitter wrapped in a Promise must settle it.** A success-only `resolve()` hangs forever, and `readyTimeout` cannot catch it, because the handshake succeeded. The two ssh2 paths differ: `src/ssh/dial.ts` (the ProxyJump hop) has a `settled` guard and a `READY_TIMEOUT_MS` (30000) deadline; `src/ssh/executor.ts` has neither and resolves on stream close, stream error, exec error, connection error or connection timeout. `SSH_STAGE_TIMEOUT_MS` (`src/utils/ssh-keepalive.ts`) feeds only the spawned `ssh`'s `ConnectTimeout`; no ssh2 code reads it. A new emitter wrapper takes the `settled` guard and a deadline. Stdout and stderr must both be drained or `close` never fires (📖 `.claude-companions/shared/CLAUDE-remote-cli-gotchas.md#timeouts`).

**`validatePath()` is for Unix remote paths only.** Its whitelist excludes `\` and `:`, so it rejects legitimate Windows local paths. Local paths need a character check for quotes and `$` instead. It is not a stricter guard for them; it is aimed at a different surface.

---

## Config Files {#config}

`servers.json` (hosts, users, paths) and `secrets.json` (passwords, mode 0600 on load, gitignored) live in `CONFIG_DIR` (`~/.config/remote-cli`). `REMOTE_CLI_CONFIG_DIR` overrides it, for the tests and alternate profiles. Keep the two files apart: mixing them exposes credentials to the same surface as host definitions.

### Validation Rules

- Checked by Zod at load time, before any connection attempt. A server has `sshAlias` (delegating to `~/.ssh/config`) OR `host`/`user`, never both; the schema enforces this, because when a server can be specified two ways, later code must guess which is real, and that ambiguity is where inconsistency hides.
- `appPath` is required and checked for safe characters.
- All secrets values must be strings.
- `servers.json` may carry a per-server `password`, and `secrets.json` wins when both are set. Keeping passwords out of `servers.json` is a convention the schema does not enforce.

### Jump hosts (`ProxyJump`) {#proxy-jump}

`remote` does not run OpenSSH for commands or `--get`. It reads `~/.ssh/config` itself (`src/ssh/parser.ts`) and dials with ssh2, so an alias setting works only if the parser reads it: `HostName`, `User`, `Port`, `IdentityFile` and `ProxyJump`, matched case-sensitively. Anything else is dropped without a warning, and `Host *` and `Include` have no effect. A `Match` line is not recognised, so the settings under it are read into the preceding `Host` block. A block with no `HostName` uses the alias as host, as OpenSSH does. ProxyJump went unread until 1.406.4: plain `ssh <alias>` went through the hop while `remote` dialled the target directly and timed out. Parser edge cases: 📖 `.claude-companions/shared/CLAUDE-remote-cli-gotchas.md#ssh-config`.

With ProxyJump, `src/ssh/dial.ts` connects to the jump host and opens a `forwardOut` channel to the target, which becomes the target connection's `sock`. Uploads take the same route as an `ssh -W` `ProxyCommand`. One hop only: a chain is a ConfigError, and `ProxyJump none` clears it. A hop that drops mid-session is an error on the target connection, so a cut-off command exits 1, not 0. The jump host uses its own `IdentityFile`; when the spec names none it falls back to `defaults.sshKey`, and a named but unreadable `IdentityFile` is an error with no fallback. Passwords in `secrets.json` never reach the jump host. `tests/live-jump.spec.ts` proves the hop.

---

## Security Patterns {#security}

Guards run in layers, and no single gate is relied on.

- **Path checks, two layers**: user input passes `validatePath()` (whitelist plus `..` rejection), and `hasUnsafeShellChars()` runs again where a path is interpolated into a shell string (`buildMkdirChain()` for `--rsync-path`). An upload rejects unsafe shell characters in the local path before checking whether the file exists.
- **Secrets**: credentials are not hardcoded or passed on the command line. `secrets.json` is set to 0600 on load (a failed chmod is swallowed). Password auth for rsync uses `sshpass -e` with the `SSHPASS` env var, which keeps the password out of `ps aux`.
- **Timing**: a spawned `ssh` takes `ConnectTimeout` in seconds and inherits neither ssh2's milliseconds nor its keepalive. Connection establishment, handshake and session liveness each have their own gate, so a rule that covers one does not blind you to failure in another.
- **Host keys**: the ssh2 paths (`remote <server> "cmd"`, `--get`) set no `hostVerifier`, so they accept any host key. Only the rsync upload checks `known_hosts`: the spawned `ssh` runs `StrictHostKeyChecking=accept-new`, and `REMOTE_CLI_KNOWN_HOSTS` redirects `UserKnownHostsFile` for that rsync only and does not weaken `accept-new`. Its path is validated before it is interpolated into `-e`.

---

## Testing {#testing}

Commands are in the table at the top. The four spec files, two offline and two live (live ones need a throwaway loopback `sshd` and skip where it is missing), are listed in 📖 `.claude-companions/shared/CLAUDE-remote-cli-testing.md#suites`.

- ❌ **Never add a `reject:` needle without a hit in the source.** Run `grep -rn "<needle>" src/` first; zero hits means the needle can never appear, so the case passes while asserting nothing. Prefer a positive `expect:`.
- ❌ **Never check stream routing on `CliResult.output`.** It merges stdout and stderr, so a banner on the wrong stream still passes. Assert on `.stdout` and `.stderr` separately.
- ❌ **Never spawn a live case without `REMOTE_CLI_KNOWN_HOSTS`.** `runCliLive` and `runCliLiveWithHome` set it; a direct `spawnSync` sets it itself. Without it the per-run fixture host key lands in the developer's real `~/.ssh/known_hosts`.

Other traps (fixtures, `runCli` caching by argv, `--dry-run` being offline, `bun:test` skip timing, `"types": ["bun"]`) and their costs: 📖 `.claude-companions/shared/CLAUDE-remote-cli-testing.md#traps`.

---

## Failure Symptoms & Fixes {#gotchas}

When a `remote` invocation fails, look the error or symptom up in 📖 `.claude-companions/shared/CLAUDE-remote-cli-gotchas.md` before reading code. It is indexed by the message you see, and covers rsync, sshpass and openrsync quirks, timeouts, path handling and test isolation.

---

## Error Handling {#errors}

All error classes extend `RemoteCliError` (`src/errors.ts`) and carry hints. An upload failure surfaces as `RsyncError`, `LocalPathError` or `PathValidationError`. `ScpError` is defined with zero throw sites, so grepping it to trace an upload is a dead end.

Only `--help`/`-h` prints the help page, with exit 0. Misuse that printed help made `remote dourr --scp <file> --to <path>` exit 0 having sent nothing (26/11/2026), and a script reading the exit code took it as uploaded. Now `UsageError` (exit 1) covers `--sync`, `--scp` or `--get` missing its path or given after the server; unknown flags and a value flag given no value throw too.

---

## Adding Features {#extending}

- **New CLI command**: add it to the `CLICommand` union in `src/cli/parser.ts` and handle it in `index.ts`.
- **New server property**: schema in `src/types.ts` and in `servers.schema.json`, then handle it in the module that uses it.
- **New execution module**: `src/<module>/executor.ts` plus `index.ts`, following `ssh/` and `sync/`.
- **New error type**: a class in `src/errors.ts`, thrown where needed.
- **New upload flag**: add it to `SYNC_FLAGS` in `src/cli/parser.ts` (`ALL_FLAGS` is built from it, so another flag cannot swallow it as a value) and to `VALUE_FLAGS` if it takes a value, and keep `--dry-run` offline with it (`tasks/scp-upload/decisions/upload-decisions.md` D2, D7).

---

## Task Tracking {#tasks}

Multi-step feature work lives in `tasks/<feature>/current.md`; `tasks/CLAUDE.md` says which folder owns a question. Session start reads it when referenced.
