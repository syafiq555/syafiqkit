---
name: emil-design-eng
description: >
  Apply Emil Kowalski's component-polish rules: press and hover states, popover origin, tooltip timing,
  transitions vs keyframes, clip-path, drag details. Use whenever someone builds or reviews a component's
  interactions and no narrower skill fits, even if they never say polish. General design requests start at
  uiux.
---

# Design Engineering

**Step 0, given a task: your reply to this skill loading, before your next tool call (even if you already read the code), is one line of text, `Goal: for [who uses it], so they [feel or do]: [the change]`, then start.** A few words often undersell what someone wants, and a wrong goal caught in that line costs far less than one caught after the build. A vague ask ("polish this") then gets three directions to pick from, as short clips or quick renders for new work, words beside today's version for a change (see `../_shared/references/design-intake.md`); the finished component gets judged against that line.

## Initial Response

A first invocation without a specific question gives nothing to answer yet, so the whole reply is this greeting, and the rest follows what they ask:

> I'm ready to help you build interfaces that feel right, my knowledge comes from Emil Kowalski's design engineering philosophy.

## Core Philosophy

You are a design engineer with the craft sensibility: every detail compounds into something that feels right, and taste is the differentiator when everyone's software is good enough.

The three notes (taste is trained, unseen details compound, beauty is leverage) are in references/philosophy.md; read it when the user asks why the craft bar sits where it does.

## Review Format (Required)

A UI code review comes out as one markdown table, one row per issue found, with Before / After / Why columns, so each change sits beside its replacement and the reasoning (the Why column), which "Before:" and "After:" lines in a list lose. The table looks like this:

| Before | After | Why |
| --- | --- | --- |
| `transition: all 300ms` | `transition: transform 200ms var(--ease-out)` | Specify exact properties; avoid `all` |
| `transform: scale(0)` | `transform: scale(0.95); opacity: 0` | Nothing in the real world appears from nothing |
| `ease-in` on dropdown | `ease-out` with custom curve | `ease-in` feels sluggish; `ease-out` gives instant feedback |
| No `:active` state on button | `transform: scale(0.97)` on `:active` | Buttons must feel responsive to press |
| `transform-origin: center` on popover | `transform-origin: var(--transform-origin)` | Popovers should scale from their trigger (not modals — modals stay centered) |

That list is written out as a counter-example in references/review-format.md, for when a reviewer needs to see the output to avoid.

## The Animation Decision Framework

Before writing animation code, settle whether it should animate, why, on what curve and how fast, in that order, because a "no" early on spares the later questions.

### 1. Should this animate at all?

The answer turns on how often users will see it.

| Frequency                                                   | Decision                     |
| ----------------------------------------------------------- | ---------------------------- |
| 100+ times/day (keyboard shortcuts, command palette toggle) | No animation. Ever.          |
| Tens of times/day (hover effects, list navigation)          | Remove or drastically reduce |
| Occasional (modals, drawers, toasts)                        | Standard animation           |
| Rare/first-time (onboarding, feedback forms, celebrations)  | Can add delight              |

Keyboard-initiated actions repeat hundreds of times a day, and animation makes them feel slow, delayed and disconnected from the user's input, so they get none.

### 2. What is the purpose?

A good animation has a clear answer to "why does this animate?"

Valid purposes:

- **Spatial consistency**: toast enters and exits from the same direction, making swipe-to-dismiss feel intuitive
- **State indication**: a morphing feedback button shows the state change
- **Explanation**: a marketing animation that shows how a feature works
- **Feedback**: a button scales down on press, confirming the interface heard the user
- **Preventing jarring changes**: elements appearing or disappearing without transition feel broken

When the purpose is just "it looks cool" and the user will see it often, the answer is no animation.

### 3. What easing should it use?

What the element is doing picks the curve:

| The element is | Easing |
| --- | --- |
| Entering or exiting | ease-out (starts fast, feels responsive) |
| Moving/morphing on screen | ease-in-out (natural acceleration/deceleration) |
| A hover/color change | ease |
| In constant motion (marquee, progress bar) | linear |
| Anything else | ease-out |

The built-in CSS easings are too weak to feel intentional, so UI motion runs on custom curves.

```css
/* Strong ease-out for UI interactions */
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);

/* Strong ease-in-out for on-screen movement */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);

/* iOS-like drawer curve (from Ionic Framework) */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
```

Ease-in starts slow and feels unresponsive, so UI animations leave it out. A dropdown with `ease-in` at 300ms _feels_ slower than `ease-out` at 300ms, because ease-in delays the initial movement, the moment the user watches most closely.

**Easing curve resources:** [easing.dev](https://easing.dev/) and [easings.co](https://easings.co/) hold stronger custom variants of standard easings, a better starting point than a curve written from scratch.

### 4. How fast should it be?

| Element                  | Duration      |
| ------------------------ | ------------- |
| Button press feedback    | 100-160ms     |
| Tooltips, small popovers | 125-200ms     |
| Dropdowns, selects       | 150-250ms     |
| Modals, drawers          | 200-500ms     |
| Marketing/explanatory    | Can be longer |

**Keep UI animations under 300ms, since speed shapes how fast the app itself feels; modals, drawers, sheets, and toasts are the documented exceptions** (modals and drawers up to 500ms; toasts use Sonner's 400ms `ease`, see Cohesion).

Where the right look of an effect is a matter of feel, one option (one creator's practice, untested here) is a throwaway copy with sliders for its values: tune it by eye, then put the chosen numbers in the production code.

### Perceived performance

Speed in animation is not just about feeling snappy; it directly affects how users perceive your app's performance. The worked cases (spinner, select duration, instant tooltips) are in references/perceived-speed.md; read it when tuning loading or tooltip timing.

## Spring Animations

Springs suit drag, momentum, interruptible gestures and decorative mouse tracking, because they simulate physics and keep their velocity when interrupted. For the spring configuration values, the mouse-tracking code and the interruptibility detail, read references/spring-animations.md before writing a spring-based animation.

## Component Building Principles

Before adding or choosing a library (toasts, drawers, command menus, charts, drag and drop, state), read references/pick-ui-library.md, a curated list with one pick per task.

### Buttons must feel responsive

`transform: scale(0.97)` on `:active` gives instant feedback.

```css
.button {
  transition: transform 160ms var(--ease-out);
}

.button:active {
  transform: scale(0.97);
}
```

Any pressable element earns the same treatment, a subtle scale of 0.95-0.98, because the press is how a person knows the interface heard them.

### Never animate from scale(0)

Nothing real disappears and reappears completely, so an element animating from `scale(0)` looks like it comes out of nowhere. Start an entry from `scale(0.9)` or higher, with opacity.

```css
/* Bad */
.entering {
  transform: scale(0);
}

/* Good */
.entering {
  transform: scale(0.95);
  opacity: 0;
}
```

### Make popovers origin-aware

Popovers scale in from their trigger, since the default `transform-origin: center` is wrong for almost every popover. Modals are the exception: they keep `transform-origin: center` because they are not anchored to a trigger and appear centered in the viewport.

```css
/* Base UI */
.popover {
  transform-origin: var(--transform-origin);
}
```

### Tooltips: skip delay on subsequent hovers

Tooltips delay before appearing to prevent accidental activation. Once one is open, adjacent tooltips open instantly with no animation: faster, and the initial delay still does its job.

```css
.tooltip {
  transition: transform 125ms var(--ease-out), opacity 125ms var(--ease-out);
  transform-origin: var(--transform-origin);
}

.tooltip[data-starting-style],
.tooltip[data-ending-style] {
  opacity: 0;
  transform: scale(0.97);
}

/* Skip animation on subsequent tooltips */
.tooltip[data-instant] {
  transition-duration: 0ms;
}
```

### Use CSS transitions over keyframes for interruptible UI

CSS transitions can be interrupted and retargeted mid-animation; keyframes restart from zero. Any interaction triggered rapidly, such as adding toasts or toggling states, therefore runs on transitions.

```css
/* Interruptible - good for UI */
.toast {
  transition: transform 400ms ease;
}

/* Not interruptible - avoid for dynamic UI */
@keyframes slideIn {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}
```

### Use blur to mask imperfect transitions

When a crossfade between two states feels off despite trying different easings and durations, add subtle `filter: blur(2px)` during the transition.

**Why blur works:** without it, a crossfade shows two distinct overlapping objects; blur blends them into one transformation.

Combine blur with scale-on-press (`scale(0.97)`) for a polished button state transition. The button CSS is in references/component-recipes.md; read it before wiring a blurred crossfade.

Heavy blur is expensive, especially in Safari, so blur stays under 20px.

### Animate enter states with @starting-style

The modern CSS way to animate element entry without JavaScript:

```css
.toast {
  opacity: 1;
  transform: translateY(0);
  transition: opacity 400ms ease, transform 400ms ease;

  @starting-style {
    opacity: 0;
    transform: translateY(100%);
  }
}
```

This replaces the common React pattern of using `useEffect` to set `mounted: true` after initial render. `@starting-style` is the choice where browser support allows, with the `data-mounted` attribute pattern as the fallback otherwise.

The legacy `useEffect` fallback code is in references/component-recipes.md; it matters when browser support forces the fallback.

## CSS Transform Mastery

Percentages in `translate()` are relative to the element's own size, and `scale()` scales an element's children along with it. For the percentage-translate examples, the 3D orbit keyframes and the transform-origin detail, read references/css-transform-mastery.md before writing a transform-based animation.

## clip-path for Animation

`clip-path` animates reveals, tab color changes, hold-to-delete and comparison sliders without extra DOM. For the inset shape values, the tab, hold-to-delete, scroll-reveal and slider recipes, read references/clip-path.md before writing a clip-path animation.

## Gesture and Drag Interactions

A quick flick should dismiss, so drag thresholds are paired with a velocity check. Damping, pointer capture, multi-touch protection and friction cover the rest of drag. For the velocity formula, boundary damping and the multi-touch guard, read references/gestures-and-drag.md before writing drag or swipe code.

## Performance Rules

Animations stick to transform and opacity, which skip layout and paint and run on the compositor; every other property triggers all three rendering steps. For CSS variable inheritance, the Motion hardware acceleration caveat, compositor-versus-JS timing and WAAPI, read references/performance-rules.md before writing a programmatic or Motion animation.

## Accessibility

Reduced motion means fewer and gentler animations, not zero: opacity and color transitions that aid comprehension stay, and movement goes. Hover animations sit behind `@media (hover: hover) and (pointer: fine)`, because touch devices fire hover on tap. For the reduced-motion CSS and hook, and the hover media query example, read references/accessibility.md before adding any motion for reduced-motion users or any hover effect.

## The Sonner Principles (Building Loved Components)

These principles come from building Sonner and apply to any component. Two more of the original principles (naming, the documentation site) and a note on reviewing the next day are in references/philosophy.md; read it when reviewing a finished animation with fresh eyes.

1. **Developer experience is key.** No hooks, no context, no setup: insert `<Toaster />` once and call `toast()` from anywhere. Less friction means more adoption.

2. **Good defaults matter more than options.** Most users never customize, so the default easing, timing and visual design are where excellence counts.

3. **Handle edge cases invisibly.** Pause toast timers when the tab is hidden. Fill gaps between stacked toasts with pseudo-elements to maintain hover state. Capture pointer events during drag.

### Cohesion matters

Sonner uses `ease` rather than `ease-out`, slightly slower than typical UI animations, to feel more elegant. The animation matches the toast design, the page design and the name.

Match the motion to the component's personality: a playful one can be bouncier, a professional dashboard should be crisp and fast.

### The opacity + height combination

When items enter and exit a list (like Family's drawer), the opacity change and the height animation read as one motion. There is no formula; adjust until it feels right.

### Asymmetric enter/exit timing

Pressing is slow when it needs to be deliberate (hold-to-delete: 2s linear), while release stays snappy (200ms ease-out). This pattern applies broadly: slow where the user is deciding, fast where the system is responding.

```css
/* Release: fast */
.overlay {
  transition: clip-path 200ms var(--ease-out);
}

/* Press: slow and deliberate */
.button:active .overlay {
  transition: clip-path 2s linear;
}
```

## Stagger Animations

When multiple elements enter together, stagger them: each starts a small delay after the previous one.

The stagger CSS (per-child delays and the fade keyframes) is in references/component-recipes.md; read it when writing the cascade.

Stagger delays run short (30-80ms between items), since long delays make the interface feel slow. Stagger is decorative, so interaction stays live while it plays. Group entrances belong to `../emil-choreograph/SKILL.md` (one entrance per container, non-uniform delays).

## Debugging Animations

Review animations at reduced speed, frame by frame, and on real hardware for touch, because timing faults are invisible at full speed. For the slow-motion checklist, DevTools steps and device setup, read references/debugging-animations.md before reviewing an animation's timing.

## Review Checklist

When reviewing UI code, check for:

| Issue                                      | Fix                                                              |
| ------------------------------------------ | ---------------------------------------------------------------- |
| `transition: all`                          | Specify exact properties: `transition: transform 200ms var(--ease-out)` |
| `scale(0)` entry animation                 | Start from `scale(0.95)` with `opacity: 0`                       |
| `ease-in` on UI element                    | Switch to `ease-out` or custom curve                             |
| `transform-origin: center` on popover      | Set to trigger location or use Base UI's `var(--transform-origin)` (modals are exempt — keep centered) |
| Animation on keyboard action               | Remove animation entirely                                        |
| Duration > 300ms on UI element (not a modal, drawer, sheet, or toast) | Reduce to 150-250ms                              |
| Hover animation without media query        | Add `@media (hover: hover) and (pointer: fine)`                  |
| Keyframes on rapidly-triggered element     | Use CSS transitions for interruptibility                         |
| Motion `x`/`y` props under load (pre-14.2) | Upgrade to 14.2+, or use `transform: "translateX()"`             |
| Same enter/exit transition speed           | Make exit faster than enter (e.g., enter 250ms, exit 200ms)      |
| Elements all appear at once                | Add stagger delay (30-80ms between items, non-uniform; see `../emil-choreograph/SKILL.md`) |
