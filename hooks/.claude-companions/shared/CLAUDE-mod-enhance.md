# Enhance button: fork details

Read when: changing the Enhance button's forked headless run, its resume, retry, deadline or cost, or a fork that replies unreadably. The read-only flags themselves are stated in `CLAUDE.md` § What it runs and writes.

## Fork details {#fork-details}

Since 1.490.0 the press adds `--resume <$.session.id> --fork-session --no-session-persistence`: the child sees the whole conversation the draft was typed in, the live session is untouched, and no fork shows in `/resume`.

- **Cost:** US$0.10 to 0.24 a press (measured on three real sessions, 27/11/2026). A fork's reported `total_cost_usd` includes the parent's saved `cost-state`, so subtract it.
- **Read-only:** the allow-list leaks are in the root `CLAUDE.md` (a headless `claude -p` meant only to read). `Skill` is in the deny list, so the fork is told to Read the read-summary `SKILL.md` instead.
- **Bash:** a redirect, pipe, `;` chain or `$(...)` on an allowed prefix (`cat f > x`, `ls | tee x`) is denied under `dontAsk` (probe 27/11/2026), so no file is written.
- **Deadline:** both attempts share one 180 s deadline.
- **Retry:** an errored or unreadable fork reruns once without the fork, unless the shared deadline has passed. A timeout or a missing `claude` is not retried.
- **Lasting failures** (`isLastingForkFailure`: prompt too long, context window, no conversation found, an unknown option) skip the fork for the rest of that session (`forkFailedSession`). Transient ones (an overload, a network error, an unreadable reply) fork again on the next press.
- **No result event:** judged from the child's last 1,000 characters of stderr. An older `claude` rejecting `--fork-session` counts as lasting.
- **Fallback:** when that fails too, two `$.model.complete` haiku calls.
- **Labels:** facts from a forked run are headed `Context from this chat and <docs>:`, and the done row says `read this chat`. A press whose result did not come from the fork, with a session id, says `chat not read` (1.496.0).
- **Flags:** `--disallowedTools` holds in the child's sub-agents too ("disabled for this session, in subagents as well as here"), and auto mode works under `-p`.
