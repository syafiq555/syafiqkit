# Common Gotchas & Failure Symptoms

Indexed by error or symptom. Use when a `remote` invocation fails. Supported platforms are macOS and Linux only; Windows is unsupported (sh wrapper, `~/.local/bin`).

---

## Timeout & Keepalive Issues {#timeouts}

| Error/Symptom | Issue | Fix |
|---------------|-------|-----|
| A `remote` call hangs with no output and never exits | Missing keepalive: `readyTimeout` covers the handshake only | Constants in `src/utils/ssh-keepalive.ts` must reach every call site |
| An upload to an unreachable host stalls with no output, where a `remote <srv> "cmd"` to the same host fails in ~1s | A spawned `ssh` inherits **neither** ssh2's `readyTimeout` nor its keepalive, and `ServerAliveInterval` governs only an already-**established** session, so nothing bounded TCP connect | `-o ConnectTimeout=${SSH_CONNECT_TIMEOUT_SEC}` in `hostKeyOptionsString()`. Verify by timing an upload to `192.0.2.1`: expect ~30s and `ssh: connect to host … port 22: Operation timed out`, not an indefinite hang |
| A hang AFTER the header prints, on a healthy link | An ssh2 `conn.exec()` stream that is never read stays paused and never emits `close`, so the wrapping promise never settles. Keepalive and `readyTimeout` cannot catch it: the handshake succeeded and the link is fine | Drain both channels in `ssh/executor.ts`: `stream.on("data", …)` + `stream.stderr.on("data", …)`. Those handlers are load-bearing, not dead code |

---

## SSH Connection & Auth {#ssh-auth}

| Error/Symptom | Issue | Fix |
|---------------|-------|-----|
| `Unexpected error:` + a raw ssh2 stack trace instead of the CLI's error UX | `conn.connect()` **throws synchronously** on an unparseable key rather than emitting `error`, so an event-only promise executor lets it escape | **Open defect** on `remote <server> "cmd"`: `src/ssh/executor.ts` has no try/catch around `dial()`, so an unparseable key on a direct connection (reproduced 03/12/2026 with the fixture key) or on the jump host (`src/ssh/dial.ts` re-throws from `hop.connect`) prints the raw trace. A bad target key behind a good hop is caught in `dial.ts` and reported through the error handler; `--get` catches the throw and prints `Error: ...`. Fix: wrap the call in try/catch and settle from the catch |
| Tests append to the developer's real `~/.ssh/known_hosts` | OpenSSH resolves `~` via `getpwuid()`, so redirecting `HOME` cannot move it; only `-o UserKnownHostsFile` can | Set `REMOTE_CLI_KNOWN_HOSTS`. Symptom of the leak: `REMOTE HOST IDENTIFICATION HAS CHANGED` on the second run, and tests that pass together but fail individually |
| An SSH option set in code has no effect on an upload | `--sync`/`--scp` `spawn()` the system `rsync` and never touch ssh2 | ssh2 options (`keepaliveInterval`, ms) reach the ssh2 connections made through `src/ssh/dial.ts`, used by both the command and `--get` executors, not only `ssh/executor.ts`. The spawned `ssh` needs `-o` flags in **seconds** via `buildSSHCommand()` |

---

## SSH Config & Jump Hosts {#ssh-config}

| Error/Symptom | Issue | Fix |
|---|---|---|
| `has no readable IdentityFile` for a ProxyJump host | The jump alias or `[user@]host` spec names no `IdentityFile` and `defaults.sshKey` is not a readable key. The fallback to `defaults.sshKey` applies only when the spec names no `IdentityFile`; an alias naming an unreadable one errors with no fallback (`src/ssh/connection.ts` `applyAliasDefaults`, `resolveJumpHost`) | Give the jump alias a readable `IdentityFile`, or, when it names none, point `defaults.sshKey` at a readable key. `secrets.json` passwords are never used for the jump host |
| `ConfigError` on a `ProxyJump` value | A comma chain or a nested ProxyJump; one hop only | Use one alias or `[user@]host[:port]`. `ProxyJump none` clears it |
| A `Host a b` block applies only to `a` | The parser matches only the first name on a `Host` line | Give each name its own `Host` block |
| A setting under `Match` appears to apply to the Host block above it | The parser does not recognise `Match`, so its lines are read into the preceding block (from reading the code, not run) | Move the setting into its own `Host` block |
| An `Include` or `Host *` setting has no effect | The parser ignores both | Repeat the setting in each `Host` block it must apply to |

## Path & File Handling {#path-files}

| Error/Symptom | Issue | Fix |
|---------------|-------|-----|
| `validatePath` rejects Windows keyPath | Regex `^[a-zA-Z0-9\/_\-\.~]+$` excludes `\:` | Use char-specific check for local paths (`["'\`$]`) |
| Absolute local path rejected on `--sync`/`--scp` | An absolute source has no relative segment to mirror under `appPath` | Add `--to <remote-path>`; relative paths still work without it |
| rsync "source and destination both remote" | Windows `C:\path` colon interpreted as remote host | Convert to POSIX style `/c/path` via `toPosixPath()` |
| Path with `..` rejected | `validatePath()` blocks traversal sequences | Intentional security: prevents `/var/www/../../../etc/passwd` escapes |
| A value interpolated into `-e`'s ssh string silently splits on spaces | `spawn` passes an argv array through untouched, but **rsync itself word-splits** the single `-e` string | Quote the value inside `hostKeyOptionsString()`. Verify with a path containing a space and `--dry-run` |

---

## rsync & Directory Transfers {#rsync}

| Error/Symptom | Issue | Fix |
|---------------|-------|-----|
| rsync flattens directory structure | Without `-R`, rsync only preserves last path component | Use `--relative` with `.` marker: `/cwd/./relative/path` (GNU rsync form; see the next row) |
| An upload without `--to` prints `Sent ... -> appPath/<relative path>` but the file lands at `appPath/<full local path>` | **Open defect**: macOS openrsync ignores the `/./` marker that `buildRelativePaths` (`src/sync/executor.ts`) relies on. Reproduced 03/12/2026 through the CLI against the loopback test `sshd` (exit 0); GNU rsync not tested. The offline specs assert only the command string | Upload with `--to <remote-path>`. The code fix is to stop relying on the marker |
| Dropping `-R` for an explicit destination doesn't work | `DEFAULT_RSYNC_FLAGS = "-avzR --progress"` fuses `R` into a flag **string**, and `--flags` replaces it wholesale | String surgery on the resolved flags (`stripRelativeFlag`), not skipping a `push()` |
| A directory lands one level too deep (`releases/build/build/`) | rsync's `src` vs `src/` decides nesting vs contents | Append `/` for a directory source. Verify with local `rsync -n` between two temp dirs; no SSH needed |
| `--mkpath` not recognised on macOS | macOS 15+ ships **openrsync**, not GNU rsync | Don't rely on `--mkpath`; chain the mkdir into rsync's remote command via `--rsync-path` (`buildMkdirChain()`) |
| `Upload failed (rsync exit N)` with a hint about status 127 | Exit 127 from the child means the server has no `rsync`; any other status means the transfer may be missing or incomplete, as the message says. "Sent" prints only on exit 0 | Exit 127: install rsync on the server, or use scp through the SSH alias |
| A `vendor/`, `.env` or `.DS_Store` file never arrives, or `Sent` prints with nothing sent | `executeSync` always excludes `.git`, `node_modules`, `vendor`, `.env` and `.DS_Store` (`DEFAULT_EXCLUDES`, `src/sync/executor.ts`); `--exclude` adds to them and `--flags` does not clear them. An explicit file source named `.env` is skipped by rsync (`skipping excluded file`) and rsync exits 0, so the CLI prints `Sent` though nothing was sent (rsync part reproduced with local openrsync 03/12/2026; CLI line from reading `src/sync/executor.ts`). A directory given with `--to` whose own name is `vendor` has its contents sent, since excludes are relative to the transfer root (reproduced locally). The mirrored relative form skips a `.env` source | Intended for the excluded set. Send such a file through the stdin pipe instead: `remote <server> "cat > <remote-path>" < <file>`. Do not trust `Sent` for an excluded `.env` source |

---

## Binary Installation {#binaries}

Supported on macOS and Linux only. The Windows rows and the MSYS2 steps below are historical install notes, not a support claim.

| Error/Symptom | Issue | Fix |
|---------------|-------|-----|
| rsync not found on Windows | Not in PATH | Install from [MSYS2 repo](https://repo.msys2.org/msys/x86_64/) with DLLs (see below) |
| sshpass not found (Linux/macOS) | Password auth needs sshpass | `apt install sshpass` or `brew install sshpass` |
| sshpass not found (Windows) | No native sshpass on Windows | Use [sshpass-win32](https://github.com/xhcoding/sshpass-win32) or SSH keys instead |
| A missing binary reports as a timeout minutes later | `spawn`'s `ENOENT` is delivered asynchronously and never reaches a synchronous `spawnSync` poll loop, so the loop exhausts its whole budget | `existsSync()` the binary before spawning; the async `error` handler cannot substitute |

### rsync Installation (Windows/Git Bash, historical, unsupported)

Download from [MSYS2 x86_64 repo](https://repo.msys2.org/msys/x86_64/):
- `rsync-3.3.0-1-x86_64.pkg.tar.zst`
- `libxxhash-0.8.2-1-x86_64.pkg.tar.zst`
- `libopenssl-3.4.0-1-x86_64.pkg.tar.zst`
- `libzstd-1.5.6-1-x86_64.pkg.tar.zst`

Extract with 7-Zip (two-step: .zst → .tar → contents), copy `usr/bin/*` to `~/.local/bin/` or `C:\Program Files\Git\usr\bin\`

---

## CLI Arguments {#cli-args}

| Error/Symptom | Issue | Fix |
|---|---|---|
| `remote <server> ls -l` prints the server list instead of running | `parseArgs` checks `--help`/`-h`, `--list`/`-l` and `--edit`/`-e` anywhere in argv, so an unquoted flag the remote command owns is taken as the CLI's own | Quote the command: `remote <server> "ls -l"` |
| `--help` says `--flags` overrides `-avz --progress` | The help text is stale; the real default is `-avzR --progress` (`DEFAULT_RSYNC_FLAGS`, `src/sync/executor.ts`). Reported, not fixed | Read `DEFAULT_RSYNC_FLAGS` for the truth |

## Testing {#testing}

| Error/Symptom | Issue | Fix |
|---------------|-------|-----|
| A test passes while asserting nothing, or a live case leaves a fixture key in `known_hosts` | Testing traps (vacuous `reject:`, merged stdout and stderr, `bun:test` skip timing, mandatory `REMOTE_CLI_KNOWN_HOSTS`) | 📖 `.claude-companions/shared/CLAUDE-remote-cli-testing.md#traps` |
