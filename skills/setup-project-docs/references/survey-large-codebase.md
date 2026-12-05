# Surveying a codebase too large to read

Past a few thousand lines the survey must be delegated. Scale the fan-out to the repo: one `Explore` for a handful of directories, several when the system splits into areas searched independently.

**Partition by subsystem, not by file count.** "Survey `app/`" returns a directory listing; "where does money get calculated, and what guards surround it" returns the constraint. Give each agent a question the essentials file needs answered: how tenancy is enforced, where money is represented, the auth boundary, which external systems are called and what happens when they fail. A partition that mirrors those questions also keeps two agents off the same files.

**An `Explore` report is orientation, not evidence.** A summary drops the line a constraint turns on. Treat it as a map of which files to open.

**Verify before a constraint reaches a doc**, since documented constraints get trusted. Three checks: (1) open the file at the line; a report that cannot say where a constraint lives has not found one. (2) Grep every identifier (symbol, path, key, name): a fabricated one wears credibility from its neighbours. (3) Ask what would have to be true: a guard implies callers that could violate it; "we always do X" implies no counter-examples. A uniformly confident report across a large survey deserves more checks, not fewer. 📖 `../../_shared/references/explore-delegation.md` for batching, waiting and count verification.
