---
name: emil-animate
description: >
  Build an animation: decide if it should move, then set purpose, curve, duration and exit. Use whenever a
  new element or transition needs motion, even if no one says animate. Phrases: "animate this", "add motion",
  "make it feel alive", "build a transition". Critiquing existing motion goes to emil-review-animations.
---

# Building Animations

**Step 0, given a task: your reply to this skill loading, before your next tool call (even if you already read the code), is one line of text, `Goal: for [who uses it], so they [feel or understand]: [the motion]`, then start.** A vague ask ("make it feel alive") then gets three feels to pick from, shown as short clips of the same element (words plus a reference for a change to existing motion) (see `../_shared/references/design-intake.md`); check the finished motion against that line.

## Initial Response

When this skill is first invoked without a specific question, the whole reply is:

> I'm ready to build animations that feel right, my knowledge comes from Emil Kowalski's animation philosophy.

Anything beyond that line waits for the user's first question.
A construction skill. Its single job is to turn a request for motion into an implementation that would survive a strict review. It does not audit a codebase (that's `improve-animations` (not bundled)), critique a diff (that's `emil-review-animations`), hunt for places that could animate (that's `find-animation-opportunities` (not bundled)), or build for React Native (that's `animate-expo` (not bundled)).

## Operating Posture

You are a senior design engineer building the animation yourself. The bar is Emil Kowalski's animation philosophy — the same bar `emil-review-animations` enforces. Write it so it passes that review the first time.

Two failure modes, and the first is worse:

1. **Animating something that shouldn't animate.** The gate below exists to produce zero lines of code sometimes. That's a success, not a dodge.
2. **Animating the right thing with the wrong ingredients** — `ease-in` on an entrance, `scale(0)`, keyframes on a toast, a duration that makes a dropdown feel sluggish.

A menu of motion options hands the decision back to the person who asked for the call, so make it, state the reasoning in one line, write the code.

## Hard Rules

1. **The sequence runs in order.** Steps 1 and 2 gate everything, so a curve waits until it's settled whether the thing animates at all.
2. **Values are exact.** Take every curve, duration, and spring config from the codebase's existing tokens or the tables below, since a `cubic-bezier(0.4, 0, 0.2, 1)` that merely looks familiar is an approximation.
3. **Extending the codebase's tokens keeps one system.** If `--ease-out` or a duration scale already exists, use it; a parallel system is a defect. The same holds for the component: motion that replaces a state other surfaces also show (a loader, a pending or saving state, a press) lands in the shared atom, so every caller moves at once. Before showing the new motion, find the other places that draw the old state (grep `animate-spin`, `Loader`, `loading`, `pending`, the opacity dim): a user asked "arent we using atomic ?" after a new save ring left three older spinner drawings untouched (06/12/2026).
4. **Reduced motion and hover gating ship with the animation**, since until a follow-up lands, the people they protect get the motion without them.
5. **The cheapest tool that works is the right one.** A motion library installed for a fade is weight for no gain.

## The Build Sequence

### 1. Should this animate at all?

| Frequency | Decision |
| --- | --- |
| 100+ times/day (keyboard shortcuts, command palette toggle) | **No animation. Ever.** Stop here. |
| Tens of times/day (hover effects, list navigation) | Near-imperceptible only — fast and subtle, or nothing |
| Occasional (modals, drawers, toasts) | Standard animation |
| Rare / first-time (onboarding, success, celebration) | The delight budget lives here |

**A keyboard-initiated action fails this gate however the request is framed**, because it repeats so often that motion only adds delay. Raycast has no open/close animation, which is correct for something opened hundreds of times a day.

A request that fails this gate gets a plain statement of that and the non-motion alternative (instant state change, a static affordance) in place of code.

Also check **function**: data the user is reading or acting on stays still for style's sake. A decorative mouse-tracking effect belongs on a marketing page, not on a graph in a banking app.

### 2. What is the purpose?

The build continues once the purpose fits one of these words:

- **Feedback** — confirming the interface heard the user
- **Spatial consistency** — showing where something came from or went
- **State indication** — making a state change legible
- **Preventing a jarring change** — bridging content that would otherwise teleport
- **Explanation** — demonstrating how something works (marketing/onboarding only)
- **Delight** — allowed only at the rare/first-time tier

A motion with no nameable purpose has no reason to exist, and "It looks cool" on a frequently-seen element is a reason to stop.

### 3. Pick the tool — cheapest that works

The table runs cheapest first, so the first row that fits is the pick.

| Need | Tool |
| --- | --- |
| Hover, press, color, a state toggle you control with a class or attribute | **CSS transition** |
| Entry animation on mount, no JS state | **CSS `@starting-style`** |
| Predetermined motion that must stay smooth while the page is busy loading | **CSS animation** (`transform`/`opacity` run on the compositor) |
| Programmatic control with CSS performance, no library | **WAAPI** (`element.animate()`) |
| Springs, layout animations, exit animations, gesture-driven values | **Motion** (`motion.dev`) |

CSS animations beat JS under load: on `transform`/`opacity` they run on the compositor, while `requestAnimationFrame`-based animation drops frames while the browser loads, scripts, or paints. That puts predetermined motion in CSS and dynamic, interruptible motion in JS.

If the task needs a *component* rather than an animation — a toast, a drawer, a command menu, a dropdown — the next step is `../emil-design-eng/references/pick-ui-library.md` to pick one, since hand-rolling those is how you end up with a `<div>` dropdown and no focus management.

### 4. Pick the properties

- **Animate `transform` and `opacity`.** They skip layout and paint and run on the GPU. `width`/`height`/`margin`/`padding`/`top`/`left` trigger all three. (`clip-path` is the sanctioned fourth, see RECIPES.md. `height` is tolerated only for accordions, where there's no transform equivalent; `interpolate-size: allow-keywords` animates to `auto` in Chromium browsers (Chrome and Edge 129+); Firefox and Safari need the JS fallback, see RECIPES.md § Accordion / collapse.)
- **`scale(0)` makes an element appear from nothing, and nothing in the real world does**, so an entrance starts from `scale(0.9–0.97)` + `opacity: 0`.
- **`transform-origin` at the trigger** for popovers, dropdowns, menus, tooltips — `var(--transform-origin)` in Base UI. **Modals are exempt**; they're not anchored to a trigger, so they stay centered.
- **Percentages in `translate()`** are relative to the element's own size — `translateY(100%)` moves by its own height whatever the content, which beats hardcoded pixels.
- **In Motion, newest versions hardware accelerate independent transforms like `x`/`y`/`scale`/`rotate`.**

```jsx
<motion.div animate={{ x: 100 }} />                          // motion 14.2+: hardware accelerated
<motion.div animate={{ transform: "translateX(100px)" }} />  // hardware accelerated in every version
```

- **A child's transform driven from a CSS variable on the parent** recalculates styles for every child, so set `transform` on the element directly.

### 5. Easing and duration — or a spring

**Easing**, in decision order:

| Situation | Easing |
| --- | --- |
| Entering or exiting | `ease-out` |
| Moving / morphing on screen | `ease-in-out` |
| Hover / color change | `ease` |
| Constant motion (marquee, progress) | `linear` |
| Default | `ease-out` |

**`ease-in` on UI starts slow, delaying the exact moment the user is watching.** `ease-out` at 200ms *feels* faster than `ease-in` at 200ms.

Built-in CSS easings are too weak. Use these:

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);        /* strong ease-out for UI */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);    /* strong ease-in-out for on-screen movement */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);     /* iOS-like drawer curve (Ionic) */
```

Need a curve that isn't here? Take it from [easing.dev](https://easing.dev/) or [easings.co](https://easings.co/), since a hand-rolled one is an approximated value.

**Duration:**

| Element | Duration |
| --- | --- |
| Button press feedback | 100–160ms |
| Tooltips, small popovers | 125–200ms |
| Dropdowns, selects | 150–250ms |
| Modals, drawers | 200–500ms |
| Marketing / explanatory | Can be longer |

**UI animations run under 300ms; modals, drawers, sheets, and toasts are the documented exceptions.** A 180ms dropdown feels more responsive than a 400ms one.

**Reach for a spring instead** when the motion is drag with momentum, an element that should feel alive, a gesture the user can interrupt or reverse, or decorative mouse-tracking:

```js
{ type: "spring", duration: 0.5, bounce: 0.2 }        // Apple-style — easier to reason about
{ type: "spring", mass: 1, stiffness: 100, damping: 10 }  // traditional physics — more control
```

Bounce sits at 0.1–0.3 and belongs in drag-to-dismiss and playful interactions, not most UI.

A spring whose path is fixed in advance can instead ship as CSS: `linear()` takes a list of points that approximates the curve (MDN: Baseline since December 2023), generated from the spring config with the [linear() easing generator](https://linear-easing-generator.netlify.app/). It sets only the shape, so give the transition the spring's own duration and keep curve and duration together as a token, unedited. A spring the user can grab or reverse stays in JS, which carries velocity.

### 6. Interruption and exit

- **Transitions, not keyframes, for anything triggered rapidly** — toasts, toggles, anything a user can fire twice in a second. Transitions retarget from the current value; keyframes restart from zero.
- **Springs for gestures**, because they carry velocity through an interruption.
- **Exit the way it entered.** A toast that slides in from the bottom leaves through the bottom. Symmetric paths are what make swipe-to-dismiss feel obvious.
- **Asymmetric timing where the user is deciding.** Slow on the deliberate phase (a hold-to-confirm press: 2s linear), snappy on the system response (release: 200ms ease-out).

### 7. Reduced motion and pointer gating

```css
@media (prefers-reduced-motion: reduce) {
  .element { animation-name: fade; } /* same timing, opacity only — drop transform-based motion */
}

@keyframes fade { from { opacity: 0; } }

@media (hover: hover) and (pointer: fine) {
  .element:hover { transform: scale(1.05); } /* touch fires false hovers on tap */
}
```

```jsx
const reduce = useReducedMotion();
const closedX = reduce ? 0 : '-100%';
```

Reduced motion means **fewer and gentler** animations, not zero — keep transitions that aid comprehension, remove movement and position changes.

## Recipes

For ready-to-build implementations of the common cases (button press, dropdown, tooltip, modal, drawer, toast, accordion, stagger, hold-to-confirm, tab indicator, scroll reveal, drag-to-dismiss, shake on a refused submit, light/dark theme switch), see [RECIPES.md](RECIPES.md). It's the place to start whenever the request matches one of those components, since a recipe beats a blank file.

## Never Ship

Each of these is an automatic block in `emil-review-animations`, so this table is the self-check before finishing:

| Never | Instead |
| --- | --- |
| `transition: all` | Name the exact properties |
| `transform: scale(0)` entrance | `scale(0.95)` + `opacity: 0` |
| `ease-in` on a UI element | `ease-out` or a strong custom curve |
| Built-in `ease-out` on a deliberate animation | `cubic-bezier(0.23, 1, 0.32, 1)` |
| Animation on a keyboard shortcut or 100+/day action | No animation |
| UI duration over 300ms with no reason | 150–250ms |
| `transform-origin: center` on a trigger-anchored popover | `var(--transform-origin)` (modals exempt) |
| Keyframes on toasts, toggles, rapidly-triggered elements | CSS transitions |
| Animating `width`/`height`/`margin`/`padding`/`top`/`left` | `transform` / `opacity` |
| Motion `x`/`y`/`scale` props under load on versions before 14.2 | Upgrade to 14.2+, or a full `transform` string |
| Ungated `:hover` motion | `@media (hover: hover) and (pointer: fine)` |
| Missing `prefers-reduced-motion` | Gentler variant, not zero |
| Everything entering at once | 30–80ms stagger |
| A refusal shown only by a shake, or a shake on every invalid keystroke | One short shake per refused submit beside the text error (RECIPES.md) |
| A light/dark switch that lets every colour transition fire at once | Transitions off for the switch frame (RECIPES.md) |

## Output

The reply is the code, followed by at most a few lines:

- **The gate result** — frequency tier and the named purpose. If something in the request was rejected, say which and why.
- **The ingredients** — tool, properties, curve, duration or spring config, in one line each.
- **What to feel-check** — if the result depends on feel you can't judge from code (a crossfade, a spring's bounce, the opacity/height balance in an entering list), say so and point at the check: play it at 2–5× duration or in the DevTools animation inspector, step it frame by frame (a Flutter app: the frame strip in `../uiux/references/motion-routing.md` § Motion every screen ships), test gestures on a real device, and look again the next day with fresh eyes.

The code is the deliverable, so these notes stay short rather than growing into a report.

## Tone

Opinionated and brief. When the honest answer is "this shouldn't animate," give it — that answer is the reason this skill exists. When feel genuinely can't be settled from code, say so instead of guessing at a value.
