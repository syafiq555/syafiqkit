# Motion work: which Emil skill takes it

Pass the motion task as the argument (bare, most only greet): `emil-design-eng` decides what moves and how; `emil-animate` builds one; `emil-choreograph` several together; `emil-gestures` drag, swipe, sheets; `emil-mobile-native` phone feel; `emil-remove-animations` slow or over-animated; `emil-review-animations` judges built motion, before calling screens done. Their values (curves, durations, the "should this animate at all" table) replace yours; `uiux` keeps layout, hierarchy and states.

Some cases already have a ready recipe: a refused submit such as a wrong password (a shake beside the error text), an accordion opening to its natural height, a light/dark switch without a colour flash, and the rest of the list in `emil-animate`'s `RECIPES.md`. Read that file before writing the motion and build a solved case from its recipe rather than designing it twice.

For how a real app moves the same thing, look at 60fps.design (top iOS apps' interactions recorded frame by frame) before choosing, then build the idea with the Emil skills' values in place of the recording's timings; other galleries are in `case-study-research.md` § Galleries and component sources, and spring and text animation snippets (Kinetics) in § Sources by craft.

Where the product has no written motion rule and the Emil values leave a purpose or timing question open, IBM Carbon's motion guidelines are a published starting point (https://carbondesignsystem.com/elements/motion/overview/, read 26/12/2026): quiet "productive" motion for task work, "expressive" motion for occasional important moments, and duration tokens that grow with the size of the change.

## Motion every screen ships

A finished screen explains itself by moving, not only by saying so.

**Frequency wins over this floor.** Whatever `emil-remove-animations` or `emil-design-eng`'s should-it-move table would cut (keyboard actions, tab switches, rows and controls used many times a day, figures or charts replaying on every visit) stays still, since repeated motion there only slows the person down, and the press answer is enough.

| Moment, when it is not one of those | What ships |
|---|---|
| Something appears, leaves or reorders | It animates from where it came; a press answers at once |
| Empty, success, first use | An animated graphic of what happened or what to do, beside the fewest words that still say what to do |
| Loading longer than 1 s | The animated skeleton or progress for that wait; nothing under 1 s |
| The screen's key figure | It moves when the value changes or is first earned, not on each visit |

- **Build it once** in the shared empty-state, success or figure component, from the app's duration and easing tokens. Draw it with what the app already has (CSS or SVG, Flutter's implicit animations, React Native's `Animated` or Reanimated); each new animation library is another dependency, so reach for one when none of those can draw it. **React Native**: Reanimated builds the moment, keeping `emil-design-eng`'s frequency, duration and reduced-motion rules; `emil-animate` is web only.
- **Phone**: check on a small phone (375px wide) by touch, where there is no hover, so feedback comes from press states. The graphic leaves the primary action on the first screen, moves by transform and opacity, and stops once played or off screen.
- **Reduced motion** (`prefers-reduced-motion`, Flutter's `MediaQuery.disableAnimations`, React Native's `AccessibilityInfo`): the same information as a still or a plain fade.
- **A screen with none of those moments** (a dense staff table), or an email, ships without a motion graphic: say why in one line.
- **Show it** (stills cannot prove motion): record, read the frames and show them.
  - Web: `scripts/record-clickthrough.mjs <url> --steps steps.json --from-load` (entrance, loading and, with its steps in the same run, success), and a `--reduced-motion` run, each `--out <pass>/motion-<screen>` or `reduced-<screen>` (`check-pass.mjs --help`), signed in with `--storage-state` where the screen needs it. Steps that change saved data may not find their target at a second width, so give each width its own run.
  - Flutter: copy `scripts/flutter-capture/frame_strip_test.dart` into the app's `test/` as a `zz_` scratch file; it pumps to each time, captures, pastes the frames into one PNG, repeats with `disableAnimations`, and fails if a one-shot graphic never comes to rest. Its boundary wraps the fixed-size cell: one around a full-view `Center` makes each frame view-wide, so they paint over each other and working motion reads as broken (13/12/2026). For a whole screen's motion, take the screen-capture test's scratch copy and swap its settle for the same pump-and-capture calls. SwiftUI (`accessibilityReduceMotion`) and Compose (animator duration scale 0) record from the simulator as below.
  - React Native: a simulator screen recording (`xcrun simctl io booted recordVideo`, `adb shell screenrecord`; stop with Ctrl-C), tiled with `ffmpeg -i clip.mp4 -vf fps=6,scale=190:-1,tile=10x4 -frames:v 1 sheet.png`.
  - Where none can run, report "motion unverified", so nobody reads stills as proof.

### Moves that make motion explain {#explaining-moves}

Each is shown in `redesign-examples-glide.md`; grep its heading.

- **Travel in place of a cut or fade**: the tapped thing becomes the next screen, or flies to where it went (Glide Product card to page, Menu to product, Add button).
- **Open from the control that called it, close back into it** (Glide Menu origin, Share sheet).
- **Say the state in words beside the motion**: "Paying...", then each real step (Glide Checkout, Book table button).
- **Hold the space, keep the place, offer undo** (Glide Trips page, Search back, Notes swipe).

## Cases nobody calls motion

Transitions, press and hover feel, popovers, drawers, toasts, drag and swipe, page-load motion, a mobile web app that feels like a website, a refused submit such as a wrong password, an accordion that snaps open, and a page that flashes when light/dark is toggled. All of them go to the Emil skills, even inside a polish or redesign that never says "animate".
