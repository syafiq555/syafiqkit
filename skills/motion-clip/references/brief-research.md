# Research and shape for the brief {#brief-research}

Detail for SKILL.md section 1. The brief itself still notes what the film borrowed.

## Refreshing an existing clip {#refresh}

A refresh, re-record or improvement starts from the brief, not from a patch to the capture script. Incident (01/12/2026): a hand-patched refresh had to be redone once the brief was written.

## Starting points {#research}

recent.design's `/launch-videos` section is a credited, plain-HTML start.

## Lit 3D objects {#three-d-objects}

Lit 3D objects in brand colours (icons, a record as 3D paper, a drop-in that lands) come from `product-still`'s free Blender scripts as transparent stills or numbered frames played through the story's `footage` key (📖 `premium-motion.md#story-options`, `../../product-still/references/blender-3d.md#motion`). A 3D object enters with one smooth move, then holds on a slow push-in (a looping sway reads as forced, and one frozen through a whole act reads as dead).

## Batches and series {#series}

A batch of films (a content calendar, a series) varies per film inside one system: its own story structure, ground order, caption style and picture material, with free stock footage mixed in for mood beside the real screens. Run parallel `haiku` research per style family first: 📖 `../../_shared/references/series-variation.md`.

## A film that teaches a physical skill {#teaching-film}

A how-to film of a manoeuvre or a hands-and-feet procedure is judged on whether a learner can do it afterwards, so a film that only shows the steps fails it (19/12/2026: a 60 s hill-start film needed two user corrections, "animate how the driver reacts as if they are driving", then "research how to help the student understand", before it taught). Before the storyboard, research what learners get stuck on (forums in the audience's own language, one URL per claim) and write the stuck points into the brief, then apply what learning research supports:

- **The doer's eye view.** Film from the learner's own seat, hands and feet in view; first-person viewpoint helped learning a procedure (Fiorella, van Gog, Hoogerheide and Mayer 2017, Journal of Educational Psychology 109(5); not re-opened when this was written).
- **Short numbered chunks, split where the idea changes.** Segmenting showed d = 0.35 on transfer and d = 0.42 on retention (Castro-Alonso et al. 2021 review, https://pmc.ncbi.nlm.nih.gov/articles/PMC7940870/, opened 19/12/2026).
- **Light the control in use, not every control.** The same review supports signalling both with added elements (arrows, frames) and without (contrast, colour), so a dimmed panel with one lit control needs no arrows. `controls_panel.py` does this (📖 `exact-motion-restyle.md#controls-panel`).
- **A mistake appears with its reason.** The 2025 special-issue commentary by Narciss and Alemdag (https://pmc.ncbi.nlm.nih.gov/articles/PMC11803059) reports conflicting findings on erroneous examples and names reflecting on why an error happened as the process that helps. It is a commentary, not a meta-analysis, and gives no effect size: do not quote one.
- **A short recap at the end** that replays the steps in order.
- **Each step's goal comes in the viewer's words before its cue.** Say what they are trying to achieve ("the car must not roll back") before the proxy cue ("lift until it shakes"), or the cue is a rule to memorise.

## Shape picks {#shapes}

A film that must show many screens at once uses `showcase` (📖 `premium-motion.md#showcase`). A feature or launch announcement can open on a switch turning on, gather integrations in a logo cloud and close on a "Now live" pill (📖 `premium-motion.md#launch-cards`). A film that walks a multi-role system chapter by chapter, with a 3D wall opening and a per-chapter cover flow, uses 📖 `montage.md`. A room-presented film and a client walkthrough watched on a phone use full-frame `photos`, not a device beside captions: 📖 `premium-motion.md#room-presentation` and `#walkthrough` (capture widths). A site whose motion is the point (its scroll, a tap, scrubbed or pinned sections), or design options a client picks between, is recorded scrolling frame by frame: 📖 `website-scroll.md`.
