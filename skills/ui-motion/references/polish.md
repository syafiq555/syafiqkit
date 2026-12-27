# Design Engineering

## Core Philosophy

Taste is the differentiator when everyone's software is good enough. The three notes (taste is trained, unseen details compound, beauty is leverage) are in [philosophy.md](philosophy.md); read it when the user asks why the craft bar sits where it does.

A button's loading, error, disabled and other states, a form's fields and an avatar's marks have their rules in 📖 `../../uiux/references/component-rules.md`; this file covers how they feel.

## Review Format (Required)

A UI code review comes out as one markdown table, one row per issue found, with Before / After / Why columns, so each change sits beside its replacement and the reasoning (the Why column), which "Before:" and "After:" lines in a list lose. The table looks like this:

| Before | After | Why |
| --- | --- | --- |
| `transition: all 300ms` | `transition: transform 200ms var(--ease-out)` | Specify exact properties; avoid `all` |
| `transform: scale(0)` | `transform: scale(0.95); opacity: 0` | Nothing in the real world appears from nothing |
| `ease-in` on dropdown | `ease-out` with custom curve | `ease-in` feels sluggish; `ease-out` gives instant feedback |
| No `:active` state on button | `transform: scale(0.97)` on `:active` | Buttons must feel responsive to press |
| `transform-origin: center` on popover | `transform-origin: var(--transform-origin)` | Popovers should scale from their trigger (not modals — modals stay centered) |

That list is written out as a counter-example in [review-format.md](review-format.md), for when a reviewer needs to see the output to avoid.

## The Animation Decision Framework

Before writing animation code, settle whether it should animate, why, on what curve and how fast (SKILL.md § Should it animate and § Shared values), in that order, because a "no" early on spares the later questions. Speed shapes how fast the app itself feels.

Where the right look of an effect is a matter of feel, one option (one creator's practice, untested here) is a throwaway copy with sliders for its values: tune it by eye, then put the chosen numbers in the production code.

### Perceived performance

Speed in animation is not just about feeling snappy; it directly affects how users perceive your app's performance. The worked cases (spinner, select duration, instant tooltips) are in [perceived-speed.md](perceived-speed.md); read it when tuning loading or tooltip timing.

## Spring Animations

Springs suit drag, momentum, interruptible gestures and decorative mouse tracking, because they simulate physics and keep their velocity when interrupted. For the spring configuration values, the mouse-tracking code and the interruptibility detail, read [spring-animations.md](spring-animations.md) before writing a spring-based animation.

## Component Building Principles

Before adding or choosing a library (toasts, drawers, command menus, charts, drag and drop, state), read [pick-ui-library.md](pick-ui-library.md), a curated list with one pick per task.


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

Combine blur with scale-on-press (`scale(0.97)`) for a polished button state transition. The button CSS is in [component-recipes.md](component-recipes.md); read it before wiring a blurred crossfade.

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

The legacy `useEffect` fallback code is in [component-recipes.md](component-recipes.md); it matters when browser support forces the fallback.

## CSS Transform Mastery

Percentages in `translate()` are relative to the element's own size, and `scale()` scales an element's children along with it. For the percentage-translate examples, the 3D orbit keyframes and the transform-origin detail, read [css-transform-mastery.md](css-transform-mastery.md) before writing a transform-based animation.

## clip-path for Animation

`clip-path` animates reveals, tab color changes, hold-to-delete and comparison sliders without extra DOM. For the inset shape values, the tab, hold-to-delete, scroll-reveal and slider recipes, read [clip-path.md](clip-path.md) before writing a clip-path animation.

## Gesture and Drag Interactions

A quick flick should dismiss, so drag thresholds are paired with a velocity check. Damping, pointer capture, multi-touch protection and friction cover the rest of drag. For the velocity formula, boundary damping and the multi-touch guard, read [gestures-and-drag.md](gestures-and-drag.md) before writing drag or swipe code.

## Performance Rules

Animations stick to transform and opacity, which skip layout and paint and run on the compositor; every other property triggers all three rendering steps. For CSS variable inheritance, the Motion hardware acceleration caveat, compositor-versus-JS timing and WAAPI, read [performance-rules.md](performance-rules.md) before writing a programmatic or Motion animation.

## Accessibility

The reduced-motion and hover-gating rules are in SKILL.md § Rules for every edit. For the reduced-motion CSS and hook, and the hover media query example, read [accessibility.md](accessibility.md) before adding any motion for reduced-motion users or any hover effect.

## The Sonner Principles (Building Loved Components)

These principles come from building Sonner and apply to any component. Two more of the original principles (naming, the documentation site) and a note on reviewing the next day are in [philosophy.md](philosophy.md); read it when reviewing a finished animation with fresh eyes.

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

The stagger CSS (per-child delays and the fade keyframes) is in [component-recipes.md](component-recipes.md); read it when writing the cascade.

Stagger delays run short (30-80ms between items), since long delays make the interface feel slow. Stagger is decorative, so interaction stays live while it plays. Group entrances belong to [choreograph.md](choreograph.md) (one entrance per container, non-uniform delays).

## Debugging Animations

Review animations at reduced speed, frame by frame, and on real hardware for touch, because timing faults are invisible at full speed. For the slow-motion checklist, DevTools steps and device setup, read [debugging-animations.md](debugging-animations.md) before reviewing an animation's timing.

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
| Elements all appear at once                | Add stagger delay (30-80ms between items, non-uniform; see [choreograph.md](choreograph.md)) |
