# Building Animations

A construction task: turn a request for motion into an implementation that passes [review.md](review.md) the first time. Step 0, the should-it-animate gate, easing, duration and the rules for every edit are in [../SKILL.md](../SKILL.md).

Two failure modes, and the first is worse:

1. **Animating something that shouldn't animate.** The gate below exists to produce zero lines of code sometimes. That's a success, not a dodge.
2. **Animating the right thing with the wrong ingredients** — `ease-in` on an entrance, `scale(0)`, keyframes on a toast, a duration that makes a dropdown feel sluggish.

## The Build Sequence

The steps run in order: steps 1 and 2 gate everything, so a curve waits until it's settled whether the thing animates at all.

### 1 and 2. Gate and purpose

Run the frequency and purpose gate in SKILL.md § Should it animate. A request that fails it gets a plain statement of that and the non-motion alternative (instant state change, a static affordance) in place of code. That zero-lines outcome is a success, and animating what shouldn't move is the worst failure here.

### 3. Pick the tool — cheapest that works

The table runs cheapest first, so the first row that fits is the pick; a motion library installed for a fade is weight for no gain.

| Need | Tool |
| --- | --- |
| Hover, press, color, a state toggle you control with a class or attribute | **CSS transition** |
| Entry animation on mount, no JS state | **CSS `@starting-style`** |
| Predetermined motion that must stay smooth while the page is busy loading | **CSS animation** (`transform`/`opacity` run on the compositor) |
| Programmatic control with CSS performance, no library | **WAAPI** (`element.animate()`) |
| Springs, layout animations, exit animations, gesture-driven values | **Motion** (`motion.dev`) |

CSS animations beat JS under load: on `transform`/`opacity` they run on the compositor, while `requestAnimationFrame`-based animation drops frames while the browser loads, scripts, or paints. That puts predetermined motion in CSS and dynamic, interruptible motion in JS.

If the task needs a *component* rather than an animation (a toast, a drawer, a command menu, a dropdown), the next step is [pick-ui-library.md](pick-ui-library.md).

### 4. Pick the properties

- **Animate `transform` and `opacity`.** They skip layout and paint and run on the GPU. `width`/`height`/`margin`/`padding`/`top`/`left` trigger all three. (`clip-path` is the sanctioned fourth, see build-recipes.md. `height` is tolerated only for accordions, where there's no transform equivalent; `interpolate-size: allow-keywords` animates to `auto` in Chromium browsers (Chrome and Edge 129+); Firefox and Safari need the JS fallback, see [build-recipes.md](build-recipes.md) § Accordion / collapse.)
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

Take curve and duration from SKILL.md § Shared values, or the codebase's tokens; a `cubic-bezier(0.4, 0, 0.2, 1)` that merely looks familiar is an approximation. A 180ms dropdown feels more responsive than a 400ms one.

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

For ready-to-build implementations of the common cases (button press, dropdown, tooltip, modal, drawer, toast, accordion, stagger, hold-to-confirm, tab indicator, scroll reveal, drag-to-dismiss, shake on a refused submit, light/dark theme switch), see [build-recipes.md](build-recipes.md). It's the place to start whenever the request matches one of those components, since a recipe beats a blank file.

## Never Ship

Each of these is an automatic block in [review.md](review.md), so this table is the self-check before finishing:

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
| A refusal shown only by a shake, or a shake on every invalid keystroke | One short shake per refused submit beside the text error (build-recipes.md) |
| A light/dark switch that lets every colour transition fire at once | Transitions off for the switch frame (build-recipes.md) |

## Output

The reply is the code, followed by at most a few lines:

- **The gate result** — frequency tier and the named purpose. If something in the request was rejected, say which and why.
- **The ingredients** — tool, properties, curve, duration or spring config, in one line each.
- **What to feel-check**: the check named in SKILL.md § Rules for every edit, for whatever code can't show.

The code is the deliverable, so these notes stay short rather than growing into a report. When the honest answer is "this shouldn't animate," give it.
