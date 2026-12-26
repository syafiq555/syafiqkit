# The minimum design system for a new build

Read this when there is no app language to inherit. The aim is the smallest set of decisions that keeps every later screen consistent without anyone re-deciding them.

## Audience, subject and job

An 8-year-old's surface reads differently from a surgeon's, and a hospital dashboard and a social network do not share a system. So before any decision below, settle in this order the audience (who, their situation), the subject (what the surface represents) and the job (what friction it solves).

## Decide these first

**Typography.** One typeface, two at most. Prefer a variable font or one with five or more weights, so hierarchy comes from weight and size rather than from a second face. Build a type scale from a ratio (1.125 to 1.25 is the usual range) and name the steps by role (display, heading, label, body) in place of size, so a component asks for "label" instead of "13px".

**Spacing.** An 8px base unit. Three ranges cover most layouts: small (0 to 8px) inside components, medium (12 to 24px) between related elements, large (32 to 80px) between sections. Every margin and padding is a step on that scale; anything off-scale is a decision to justify. Density comes from the job, not inheritance: the dashboard's tight steps on a landing page, or the reverse, is the first thing a user notices without being able to name.

**Colour.** Tokens with semantic names (`surface`, `text-muted`, `danger`) that point at palette values, with components referencing those tokens rather than the palette. Give each hue a full ramp of around ten shades so that hover, disabled and dark-mode variants exist before they are needed. HSL makes those ramps easier to derive than hex. Light or dark as the default is a decision keyed to how the product is used: long sessions, low ambient light and dense data argue for dark; short visits, reading and forms argue for light. A dark default on a product that is read rather than monitored is the commonest way a new build looks like a template.

**Tokens before components.** Colour, type and spacing tokens are the single source of truth; components consume them. This is what makes a later "modernise within" pass cheap: the tokens change, the components follow.

**Start from a mature library.** Material 3, Polaris, Chakra, shadcn or the framework's own system, customised through its tokens. A custom library is a later decision, taken when the product's needs outgrow the base. A system that ships twenty unused components is a maintenance bill, so let a screen's need bring in each one.

**Grid and breakpoints.** Decide the column grid and the mobile-first breakpoints once. `min-width` queries, so the phone layout is the base and wider screens are enhancements.

## Keep it consistent afterwards

Check each new screen against the tokens rather than against the last screen built, which would carry its drift forward. When a screen needs a value the scale lacks, extend the scale so the screen stays on it. GOV.UK's practice of publishing a component only after it has been tested with users is the model for adding to the system: a component earns its place by being needed and shown to work.

Write the decisions where the next session reads before building: the project's frontend conventions doc (the file the brownfield branch looks for first, `frontend/CLAUDE.md` unless the project keeps its conventions elsewhere), holding the tokens, typeface, breakpoints, library and mode, each with its reason. On a greenfield brief that file does not exist yet; create it through `update-claude-docs` so the CLAUDE.md hierarchy loads it, since a doc outside that hierarchy is one the next session never reads. A screen that needs something different records a named deviation there ("the print view uses a 12px label step because …") and the scale stays the one rule. A deviation recorded twice is a gap in the scale: extend the scale and fold the entries back in. A system living only in the first screen's CSS is re-derived, differently, by whoever builds the second.

## Sources

- Spacing scale and ranges: https://atlassian.design/foundations/spacing
- Foundations overview (colour, type, grid): https://atlassian.design/foundations
- Typeface count, weights, variable fonts: https://www.untitledui.com/blog/best-free-fonts (advice only; its figures are opinion)
- Palettes and hierarchy: https://refactoringui.com/
- Research-backed component adoption: https://design-system.service.gov.uk/get-started/
- Persisted source of truth with page-level overrides, density keyed to dashboard vs marketing: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md (its Step 2b and `--density` dial; the practice is adopted, not the script)
- Mode as a per-product decision ("dark mode by default" and "light mode default" each listed as an anti-pattern for different product types): https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/src/ui-ux-pro-max/data/ui-reasoning.csv
