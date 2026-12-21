---
name: ci-ssh-deploy-timeout
description: >
  Diagnose a CI deploy's intermittent SSH connect failure, then add connect-retry. Use whenever a
  deploy fails at connect but passes on re-run, even if they never say SSH.
  Phrases: "i/o timeout", "Connection timed out", "deploy keeps timing out", "passes on re-run".
  Check before an IP allowlist, usually wrong.
disable-model-invocation: true
---

# CI SSH Deploy Timeout - Diagnose & Fix

A CI job that SSHes into a server to deploy (GitHub Actions `appleboy/ssh-action`, a raw `ssh user@host` in a script, rsync-over-ssh) intermittently fails at the **connect** step: the runner's SYN never gets a SYN-ACK back in time, so the step dies with `dial tcp ***:22: i/o timeout` or `Connection timed out`, and passes when re-run by hand. The instinct is "the server's firewall is blocking the runner, allowlist GitHub's IPs". That instinct is almost always wrong and burns a deploy cycle. The goal is to diagnose which cause it is, then fix that one.

## The core insight

Three causes look identical in the CI log and need opposite fixes:

| Cause | What you'd see | Right fix |
|-------|----------------|-----------|
| **Transient packet loss** (most common) | Server reachable from your own machine; firewall inactive; fails ~1-in-N runs | **Retry the connect** - the subject of this skill |
| **Real firewall / allowlist** | Port 22 unreachable from *everywhere except* whitelisted IPs; consistent, not flaky | Allowlist - but verify it's actually this first |
| **sshd connection throttling** | Fails in *bursts* (parallel/queued deploys), `MaxStartups` drops | Raise `MaxStartups`, or serialize deploys |

An IP allowlist is unnecessary for the common case and impractical against GitHub-hosted runners: their IP pool is huge and rotates constantly, so a static allowlist is a maintenance trap that still won't reliably help. A self-hosted runner with a fixed IP is the exception, where an allowlist is reasonable.

## Confirm it is the connect, not the script

Read the failing CI log. A connect timeout fires fast (the action's connect timeout, often 30s) before any remote command runs. If the log shows remote commands executing and then failing, this is a real deploy failure (bad migration, failed build) and this skill does not apply: debug the remote failure instead.

Signature of a genuine connect timeout (nothing ran remotely):
```
2026/06/05 03:52:01 dial tcp ***:22: i/o timeout
##[error]Process completed with exit code 1.
```

## Rule out the firewall with evidence

Test each theory with read-only checks, since a changed production firewall rule, sshd setting or key, or a lockout, cannot be undone from the CI side (unenforced: no hook gates it, so the discipline is yours). Prefer the user's `remote <alias>` CLI if the project has one (`~/.config/remote-cli/servers.json` lists aliases); fall back to plain `ssh <user>@<host>` when there is no alias. A secret pasted into a log, a doc or a reply cannot be recalled, so keep private keys, tokens and secrets out of what you write while checking.

Four questions, each ruling a cause in or out:

1. **Is port 22 reachable from your own machine right now?** Open here while CI fails points at something transient rather than a rule.
2. **Is a host firewall active at all?** An inactive or absent one rules the firewall out entirely, which is the theory you are trying to disprove.
3. **Is fail2ban banning the runner?** Not installed means not the cause; installed means read its sshd jail for the runner's address.
4. **Is sshd throttling connections?** Read `MaxStartups`, `MaxSessions` and `LoginGraceTime` out of `sshd_config`, ignoring commented lines. The defaults (`10:30:100` for `MaxStartups`) are generous enough that a non-default value is itself the finding.

Interpretation:
- Port open from your machine, ufw inactive, no fail2ban, default sshd: **transient packet loss.** Apply the retry fix.
- Port unreachable from your machine too, and ufw or a cloud firewall shows a deny: genuine firewall. The allowlist conversation is now legitimate, for a self-hosted runner with a stable IP.
- Fails in bursts and `MaxStartups` is non-default: throttling. Raise it or serialize (GitHub Actions: a `concurrency:` group already serializes, so check it is set).

⚠️ A host-level `ufw` being inactive does **not** rule out a *cloud-provider* network firewall (DigitalOcean Cloud Firewall, AWS security group). If `ufw` is inactive but the port is unreachable from everywhere, check the provider console. If the port is reachable from your machine, no blocking firewall exists at any layer; that single check is the strongest signal.

## Fix: retry the connect, and only the connect

Once confirmed transient, make the deploy self-heal. **Retry on a connection failure, and let a genuine remote failure fail on the first attempt.** A deploy is destructive, and a blanket retry re-runs a bad migration or failed build 3 times before it surfaces: slower to fail and potentially harmful. SSH exits **255** when it cannot establish the connection; any other non-zero exit is the remote command's own failure. Scoped to exit 255, transient drops self-heal and real failures fail fast on the first attempt. A deploy in flight is re-run or cancelled only on evidence, for the same reason: a half-applied deploy is not undone by a retry.

Pick the variant that matches the deploy:

- **GitHub Actions**: read `references/github-actions.md`
- **Generic SSH in a shell script** (any CI, or local): read `references/generic-ssh.md`

Both converge on a connect-scoped retry wrapper, a longer connect timeout, and a couple of robustness touches (CR-stripping the key, keyscanning known_hosts). A bumped timeout alone is not the fix: a longer single attempt lowers the failure rate but still needs manual re-runs, and retry is what removes the human from the loop. Switching the deploy to polling or manual is a regression dressed as a fix.

## Leave a trail

So the next person or session does not re-chase the firewall theory, record in the project's deploy notes (a `CLAUDE.local.md`, a `tasks/**/deploy*.md`, a runbook): the symptom, that the firewall was ruled out with the evidence, and the retry fix. State plainly that the IP-allowlist path is a dead end for hosted runners, since it is the wrong turn everyone takes. Say that the change is unverifiable until the next real deploy: the only true test is the next push that triggers the pipeline.
