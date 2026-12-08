# remote-cli: Task Index {#index}

Each folder below holds one `current.md`, with any `decisions/` files it routes to. Read the row that matches your question, then that folder's Quick Start.

## Folders {#folders}

| Folder | Read it when you are asking |
|---|---|
| `distribution/` | How colleagues get `remote`: the marketplace-clone link, the README setup, test-suite naming, and the open host-key and Windows gaps |
| `scp-upload/` | How `--sync` and `--scp` upload: the rsync executor, the `--to` and `appPath` path rules, `--dry-run`, and which uploads are refused |
| `stdin-forwarding/` | Piping a local file into a remote command, such as `remote <srv> "php" < x.php`, and when stdin is forwarded |
| `stdout-capture/` | Capturing a remote command's output in a variable or a pipe, and which decoration goes to stderr |
| `ssh/session-lifetime/` | A connection that hangs or drops: keepalive, ConnectTimeout, readyTimeout, and the ssh2 versus OpenSSH split |

## Where the usual mix-ups belong {#mix-ups}

- **A hang against an upload rule:** a stall while connecting, or a timeout or keepalive on any SSH call (ssh2 options reach only half the tool, and `--sync` and `--scp` spawn OpenSSH), is `ssh/session-lifetime/`; the `--to`, `appPath` and rsync rules for an upload are `scp-upload/`.
- **Stdin against stdout:** input redirected into a remote command is `stdin-forwarding/`; output the command writes, including rsync's own chatter on a real transfer, is `stdout-capture/`.
- **Host keys against upload checks:** host-key checking missing on `remote <server> "cmd"` and `--get` is `distribution/`; the known_hosts check an upload makes, and the tests that must set `REMOTE_CLI_KNOWN_HOSTS`, are `scp-upload/`.
- **Test runner against live specs:** which runner loads a suite, and why suites are `*.spec.ts`, is `distribution/`; a live upload spec that touches the real known_hosts is `scp-upload/`.
