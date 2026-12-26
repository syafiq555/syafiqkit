# Is the existing design language healthy?

Read this when the app has a language and the job is to decide whether to work inside it, modernise it, or propose leaving it. The verdict is a finding, and a polish stays a polish: migration is its own task.

## Signals, by layer

A dated system shows itself at three layers, each with its own repair. Judge them separately: a healthy visual language can sit on a dead library, and a modern library can be used inconsistently.

**Visual language:** hardcoded colours and pixel values where tokens should be; spacing with no scale (13px here, 18px there); one border-radius and one shadow on everything regardless of hierarchy; dense tables with no visual hierarchy; two or three typefaces doing one job; icons from more than one family at mixed sizes.

**Component library:** components with local overrides drifting from the base (the same button styled four ways); a Bootstrap-3-era grid or float layout; utility classes and component classes fighting; no consistent states (hover, focus, disabled) across components; a library with no dark-mode or reduced-motion story where the product needs one.

**Framework and tooling:** DOM wired by jQuery selectors alongside a component framework; no bundler, so no code splitting and no dead-code removal; fixed-pixel layouts with no responsive units; no `prefers-reduced-motion` handling anywhere; a build that cannot produce a modern output target.

Confirm the stack from what *loads* it: the layout's script tags, the entry point, the actual import sites, since a manifest declares what could load, not what does. A declared dependency is routinely installed and never wired.

## Verdict routes

- **Keep.** The language is consistent and its tokens exist. Work inside it, as § Working inside an app's language sets out.
- **Modernise within.** The visual layer drifts but the library is sound. Introduce tokens *beside* existing values, not as a replacement; new work uses tokens by default and old screens migrate one at a time. Normalise spacing scale, radius, shadow and icon family first, since they are the cheapest and most visible fixes.
- **Migrate off.** The library or framework blocks the product's needs (responsive layout, accessibility, performance). Propose the strangler shape: the new library or framework runs beside the old, one low-risk screen moves first, a route or feature flag picks the version, and the old one goes once nothing routes to it, since removing it sooner breaks whatever still does. Name the first screen and what "done" looks like for it.

A framework or tooling verdict has the largest blast radius: state it as a proposal with its cost, send execution to `brainstorming` as its own task, and name it before designing on top of it. `/done` writes it into the task doc, so the next session inherits the finding rather than rediscovering it.

## Working inside an app's language

Work inside the app's conventions unless told otherwise, and say which one you break and why. A brief that pins a direction overrides them. Treat a verdict beyond the visual layer as the framework verdict above does: its own task, with its blast radius, so a polish doesn't quietly carry it.

## Sources

- Audit shape (token binding, component drift, maturity classification): https://github.com/edenspiekermann/Skills/blob/main/skills/audit-design-system/SKILL.md
- Token-first, incremental migration of a live UI: https://developer.android.com/develop/ui/compose/designsystems/material2-material3
- Strangler pattern for frontends: https://www.future-processing.com/blog/strangler-fig-pattern/ and https://altersquare.io/how-teams-incrementally-modernize-large-frontend-codebases/
