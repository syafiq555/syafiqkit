# Mod token count: how /task-docs counts skill tokens {#token-count}

Read when: changing how `/task-docs` counts or flags a skill or reference file against the 5,000-token re-attach limit, or when a skill's size flag looks wrong.

Not here: the program list the mod runs → `../../CLAUDE.md#what-it-runs`.

## The counter {#counter}

- `python3 -c` with `tiktoken` runs once per `/task-docs` open, with the paths on stdin (`TOKEN_COUNT_PY`). `python3` is taken from PATH, then `/usr/bin`, `/opt/homebrew/bin`, `/usr/local/bin`.
- It counts skill and reference tokens against the 5,000 kept after compaction. For a file over that, it also reports where token 5,000 ends in UTF-16 units, which places the page's cut line and cut heading.
- Results are cached by path, mtime and size. After a failure the counter rests 10 minutes before retrying.
- Without it the picture falls back to text.

## The estimate {#estimate}

The bytes ÷ 4.46 estimate never flags a skill over, since it errs both ways: `motion-clip` estimates under at 4,676 and the counter measures 5,300. Count with the tokenizer, never the estimate.
