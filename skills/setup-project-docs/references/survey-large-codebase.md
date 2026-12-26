# Surveying a codebase too large to read

Past a few thousand lines the survey is more than one reader can hold, so delegate it, with a fan-out sized to the repo: one `Explore` for a handful of directories, several when the system splits into areas searched independently.

"Survey `app/`" returns a directory listing; "where does money get calculated, and what guards surround it" returns the constraint. So split by subsystem rather than file count, and give each agent a question the essentials file needs answered: how tenancy is enforced, where money is represented, the auth boundary, which external systems are called and what happens when they fail. A partition that mirrors those questions also keeps two agents off the same files.

What comes back is orientation, not evidence: a map of which files to open, since a summary drops the line a constraint turns on. Readers will trust whatever a doc records as a constraint, so test each one before it goes in:

- Open the file at the line, since a report that cannot say where a constraint lives has not found one.
- Grep every identifier it names (symbol, path, key, name). A fabricated one wears credibility from its neighbours.
- Ask what would have to be true, then look. A guard implies callers that could violate it, and "we always do X" implies no counter-examples.

A uniformly confident report across a large survey deserves more checks, not fewer. 📖 `../../_shared/references/explore-delegation.md` covers batching, waiting and count verification.
