<!--LLM-CONTEXT
Status: 9 decisions committed (D1 to D9); D8 and D9 added 03/12/2026
Domain: scp-upload (upload decisions); not here: SSH session lifetime → tasks/ssh/session-lifetime/, stdin forwarding → tasks/stdin-forwarding/, stdout capture → tasks/stdout-capture/, distribution → tasks/distribution/
Gotchas (critical):
  - A new flag must join `ALL_FLAGS`, or it is swallowed as another flag's value (D2)
  - `--dry-run` stays offline on both commands; a connecting dry run slows the offline suite 3.5x (D7)
  - Never mirror with `--relative`: macOS openrsync ignores the `/./` marker (D8)
Related: `../current.md` (index)
Last updated: 2026-12-08 (moved from current.md; headings reformatted, text otherwise unchanged)
-->

# remote-cli: SCP/Sync Upload Decisions

Each record holds the problem, the choice, the rejected options and their reasons, and what follows. The index (`../current.md`) lists these by ID.

## Key Technical Decisions {#decisions}

### D1: Absolute local path requires `--to` (30/07/2026)

**Problem**
An absolute source has no cwd-relative segment to mirror under `appPath`, so allowing absolute paths forces a choice about where the file lands.

**Decision**
Chosen: hard error naming the flag. Rejected a basename guess (lands the file somewhere plausible-but-wrong and looks like success) and mirroring the full absolute path (junk directories from local paths meaningless remotely).

**Consequences**
`--to` is load-bearing rather than convenience, which makes unknown-flag rejection mandatory: without it a typo'd `--to` triggers the required-flag error on a command that did supply one.

**Status**: committed · **Reversible**: yes

### D2: Value-slot detection tests ALL flags (30/07/2026)

**Problem**
Deciding whether an argv slot holds a value or a forgotten flag. A leading dash cannot be the test, because `--flags "-avz --progress"` legitimately carries a dash-leading value.

**Decision**
Chosen: `isMissingValue()` tests membership against `ALL_FLAGS`. Rejected a per-command set (`--to --exclude` then reads as a destination named `--exclude`) and `value.startsWith("-")` (breaks `--flags`).

**Consequences**
A new flag must join `ALL_FLAGS`, or it becomes swallowable as another flag's value. D6 collapsed the two flag sets into one, so reintroducing a second reopens this.

**Status**: committed · **Reversible**: yes

### D3: Feature tests only, driving the real CLI (30/07/2026)

**Problem**
The riskiest logic (arg construction, destination resolution) lives in non-exported functions.

**Decision**
Chosen: table-driven feature tests spawning the real CLI and asserting on its output: nothing is exported for testing, and `--dry-run`'s echo is the assertion target. Fixture config via `REMOTE_CLI_CONFIG_DIR` with RFC 5737 TEST-NET-1 hosts, so no test can reach a real server; results cached by argv. Rejected unit-testing the builders (exports for tests only) and arg-array snapshots (a typo'd snapshot passes forever).

**Consequences**
Anything requiring a live connection needs the live suite: see Testing.

**Status**: committed · **Reversible**: yes

### D4: Completion line reports SENT bytes, not confirmed-landed (30/07/2026)

**Problem**
The caller needs to verify a transfer without a separate `ls`.

**Decision**
Chosen: print the byte count on exit 0 only, labelled "Sent". A single file gets `Sent <path> (<size>) -> dest`; a directory omits the size, since `statSync` reports the inode size and rsync prints its own totals. Rejected a remote `stat` round-trip: a second connection for a guarantee the exit code already provides.

**Consequences**
The number is what we transmitted, not what landed. The label carries that distinction, so do not reword it to imply verification. Keyed off `singleFile`, not off file-ness, so `--sync` behaviour is unchanged.

**Status**: committed · **Reversible**: yes

### D5: Quote inside the `-e` string, never at the call site (30/07/2026)

**Problem**
Live tests need `UserKnownHostsFile` redirected, and that value reaches rsync's `-e` string, which rsync itself word-splits.

**Decision**
Chosen: `hostKeyOptionsString()` owns the quoting and `hasUnsafeShellChars()` rejects the env var before interpolation. Rejected letting call sites format a shared list (shipped briefly and broke `--sync` on any path with a space) and redirecting `HOME` (does nothing: OpenSSH resolves `~` via `getpwuid()`).

**Consequences**
D6 deleted the argv-shaped `hostKeyOptions()` with `src/scp/`, leaving one shape. Reintroducing a second means keeping two escaping disciplines in step.

**Status**: committed · **Reversible**: yes

### D6: `--scp` becomes an rsync-backed alias of `--sync` (30/07/2026)

**Problem**
`--scp` used two auth stacks for one upload (ssh2 `mkdir -p`, then a spawned `scp`), and that seam is where the hang bug lived.

**Decision**
Chosen: route `--scp` through rsync with `--rsync-path="mkdir -p <dir> && rsync"`, deleting `src/scp/` entirely, and **allow directories** so `--scp` is an alias rather than a second near-identical path. The mkdir target is the destination itself for a directory source, `dirname()` for a file: `dirname()` on a directory destination creates the parent and rsync still fails on the missing leaf.

**Rejected**
- The earlier framing, that `--rsync-path` was a small shared fix, rests on a false premise: `--sync` never called `ensureRemoteDirectory` at all, so the bug class was `--scp`-only, and `scp` has no `--rsync-path` equivalent.
- Keeping `scp` as a fallback when rsync is missing: preserves Windows support but keeps the bug class alive, so it delivers no simplification. Moot for now: this is a macOS machine.

**Consequences**
rsync is now a hard dependency for single-file uploads. `ScpError` is defined with zero throw sites. Phase 3 (surface the real mkdir-failure reason) is closed by deletion: rsync's own stderr reaches the user through `stdio: "inherit"`, verified as `Permission denied (publickey` on a bad key. G1's subject is gone but the rule stays live for `ssh/executor.ts`.

**Status**: committed · **Reversible**: yes

### D7: `--dry-run` never connects, on either command (30/07/2026)

**Problem**
Routing `--scp` into `executeSync` would have made 13 previously-offline dry-run cases spawn rsync against unroutable fixture hosts, each terminated by a 4s SIGKILL, measured at 20.94s → ~55-73s for the offline suite.

**Decision**
Chosen: `executeSync` echoes `Would run: …` and returns 0 before spawning. `spawnRsync` already printed the command line *before* spawning, so a dry run's entire output is produced client-side and the connection contributed nothing.

**Rejected**
- Keep spawning and absorb the cost: preserves the documented "`--sync --dry-run` connects" wording, but trades a 3.5x slower suite and 13 timeout-terminated tests for a behaviour nobody chose: rsync's `-n` being server-side was an accident of rsync, not a design.
- Early-return on the `--scp` route only: keeps both old gotchas true, but leaves a divergent branch inside the executor, which is the duplication D6 exists to remove.

**Consequences**
Offline suite runs in ~6s, fully offline. `--sync --dry-run` no longer verifies reachability as a side effect; `remote <srv> "true"` covers that. The old gotcha was documented in four places, all corrected.

**Status**: committed · **Reversible**: yes

### D8: Never mirror with `--relative` (03/12/2026)

**Problem**
Mirrored uploads used `-R` with a `/./` marker. macOS openrsync ignores the marker, so files landed at `appPath/<full local path>` while `Sent` named the intended path, exit 0.

**Decision**
Both forms send the absolute source to the destination `resolveDestination()` computes, with the mkdir chain. `-R`/`--relative` is stripped even from `--flags`.

**Rejected**
Keeping `-R` with a cwd-relative source: it keeps a second path-building mode, and a `../` source already resolved wrongly under the marker.

**Consequences**
Excludes with a slash are relative to the folder sent. Naming a folder sends its contents.

**Status**: committed · **Reversible**: yes

### D9: Refuse what rsync would silently skip (03/12/2026)

**Problem**
With a full destination path, an excluded file source made openrsync exit 0 and leave an empty folder under the file's name (`.env/`).

**Decision**
`assertSendable()` refuses a file matching an exclude (defaults, `--exclude`, or `--exclude` inside `--flags`; skipped when `--flags` has `--include`), a file path ending in `/` or `/.`, and without `--to` a path through a default-excluded name. The message gives the command or `--to` that would send it.

**Status**: committed · **Reversible**: yes
