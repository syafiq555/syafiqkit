# The user's saved notes {#knowledge-store}

The index (`~/.claude/knowledge/INDEX.md`, built by `learn`) holds one line per note: `as_of | creator/id | status | type | title | use_when | [topics]`; the note is `sources/<creator>/<id>.md`. No index means this user saves no notes, so carry on without saying anything.

## When to look {#when}

Just before writing advice, a quote, a reply, a list of who to chase, a content plan, a script or a screen, or choosing a tool or approach in code or bug work, judged by what the work turned out to be. The request's wording says little: "check the client's message" can end in a price or a follow-up, which is where a note helps (31/12/2026: of 290 runs that never searched, 28 had a note that fit, and 14 of those requests began with "check").

## How to look {#how}

`grep -m1 '^Subjects:'` the index; where a subject fits the work, `grep -iw` words for the kind of work (pricing, offer, follow up, enquiry, hook, launch), not the request's words or the product or client it names: a quote for a warranty system is searched as pricing and offer (matching lines only; a noun that is part of a creator's folder name matches all their lines). Open at most 5 notes (most nouns matched, newest on ties) and read each Principle and Example. Where one changes what you write, use it and say which in one short line outside any draft.

## How far to trust a note {#trust}

- A figure is the creator's claim: quote it "per <creator>, as of <date>"; a decision (price, quote, go/no-go, adopting a tool) re-checks the primary source first.
- The `Checked` list is an agent's snippet-level lead (3 of 5 hand-checked disagreements were wrong), so it upgrades nothing. A URL in a note is not a page you saw: cite it once opened, else leave it out and say "per <creator>".
- A film note (`-technique` type) is what a session saw, not the creator's claim or always their work, so the wording is "seen in <creator>'s reel". It does not age like a figure.
- Other notes over 90 days old by `as_of` are leads (over 12 months, say so). A figure found wrong at its primary source gets `status: needs-recheck`; rerun `learn`'s `scripts/build-index.py` to index it. `needs-recheck` or `superseded` notes stay leads.
- No note answers: carry on with WebSearch or memory, and mention the miss only when the user asked a how-to question, since a miss is not a finding about the topic.
