---
name: emil-gestures
description: >
  Drag, swipe and sheet interactions that track the finger 1:1 and stay interruptible: drawers,
  swipe-to-dismiss, drag-to-reorder, pull-to-refresh, hold-to-confirm. Use whenever a gesture lags, jumps on
  release, or can't be caught mid-animation, even if they never say gesture. Phrases: "doesn't follow my finger".
---

# Gesture-Driven UI

**Step 0, given a task: your reply to this skill loading, before your next tool call (even if you already read the code), is one line of text, `Goal: for [who uses it], so they [feel or do]: [the gesture]`, then start.** A vague ask ("make the drawer feel nicer") then gets three feels to pick from, shown as short clips of the same gesture (see `../_shared/references/design-intake.md`); the finished gesture answers to that line.

A gesture is direct manipulation: while the finger is down, the UI is the finger; the moment it lifts, physics takes over.

## First decision: build it, or use a solution that exists?

Doing a drawer gesture *right* means momentum-based dragging, overlay opacity matched to drag progress, velocity-aware dismissal, focus trapping, and Escape-to-close. That is weeks of edge cases, not an afternoon. **For a bottom sheet / drawer, default to [Vaul](https://vaul.emilkowal.ski/)** — it exists precisely because this is hard to hand-roll. Hand-build the gesture only when no library covers the interaction (custom swipe cards, bespoke drag interactions). When unsure, read `../emil-design-eng/references/pick-ui-library.md`. **The headless library the project already uses may cover the drawer, so look there before adding Vaul**: Base UI (1.9+) ships its own swipeable `Drawer`, so a project on it needs no second library.

**A drawer library moves the panel itself while it is dragged.** Base UI's `Drawer.Popup` writes the drag offset as an inline transform. It also publishes `--drawer-swipe-movement-*` and `--drawer-swipe-progress`, and those are for *linked* values (the overlay's opacity), not for moving the panel. CSS that also translates the popup by `--drawer-swipe-movement-y` moves it twice as far as the finger. The doubled distance reads as "not smooth", while frame times look perfect. Your CSS owns the enter and exit offset and the settle transition (with `[data-swiping]` at 0ms), and leaves the track to the library. **Eyeballing misses a doubled track, so measure the track phase**: send a scripted touch swipe (CDP `Input.dispatchTouchEvent`) and compare each finger step with the panel's `getBoundingClientRect().top`. 1:1 after the library's start threshold is the pass. **Tell: your drawer CSS reads a `--*-swipe-movement` variable on the element the library drags.**

A sheet that shows a drag handle promises the gesture. Users try to drag a visible handle, so a sheet with one gets the swipe, or loses the handle.

## The two phases of every gesture

Mixing the phases up is the #1 cause of gestures that feel wrong, so each gesture you build gets walked through this split.

```
Is the pointer currently down?
├── Yes → TRACK phase: position maps 1:1 to the pointer.
│         No easing. No duration. No spring. The element IS the finger.
└── No  → RELEASE phase: physics finishes the motion.
          A spring seeded with the release velocity, or a CSS transition
          when the component is CSS-only (Vaul, hold-to-confirm). Never a keyframe.
```

### Track phase rules

- **1:1 means 1:1.** Drive position from a `useMotionValue` (or direct `transform` writes): a spring or transition during tracking makes the element trail the finger and feel disconnected, like dragging something through syrup.
- **Write `transform` directly on the dragged element.** A CSS variable updated on a parent to move children is inherited, so every change recalculates styles for all descendants. This bug made Vaul's drag laggy past ~20 list items; setting `transform` on the element fixed it.
- **Keep React state out of the move event.** A re-render every pointermove drops frames, while motion values and direct style writes bypass the render cycle.
- **Rubber-band at the edges.** Dragging past a boundary should move the element a fraction of the distance (Motion: `dragElastic` ≈ 0.2), not stop dead — hard stops feel like hitting a wall; resistance communicates "there's nothing further" physically.

### Release phase rules

- **Custom drags finish with a spring, seeded with the gesture's velocity.** The element should leave the finger at the speed it was moving. A fixed-duration ease here makes every fling land identically, which reads as fake.
- **Dismiss on distance OR velocity.** Passing a distance threshold (~40–50% of travel) dismisses, but so does a fast flick over a short distance. In Motion, read both from `onDragEnd`'s `info.offset` and `info.velocity`. Distance-only thresholds make flicks feel ignored.
- **Bounce belongs at the end of a drag.** A drag applies force — like throwing a ball at a wall — so a slight bounce on release feels physical. The same element closed by a button press gets **zero** bounce: no force was applied. Keep bounce at 0.1–0.3, and remember bounce scales inversely with element size (smaller elements need more bounce to read the same).
- **Snap-back is fast.** If the gesture doesn't pass the threshold, return quickly with the spring — a slow snap-back feels like the UI is disagreeing with the user in slow motion.

## Interruptibility is non-negotiable

The user can catch a sheet mid-close and drag it back. Springs allow this: when retargeted mid-flight they keep their current velocity, so the redirect is seamless. CSS `@keyframes` restart from zero and cannot be caught — this is why Sonner's early CSS enter animation made toasts jump when a second toast arrived. **Anything a gesture can touch therefore moves with CSS transitions and springs, since a keyframe on it breaks the catch.**

## Linked values

The dragged element is rarely alone — an overlay fades, the page behind scales. Deriving them from drag progress beats animating them separately:

```jsx
const y = useMotionValue(0);
const overlayOpacity = useTransform(y, [0, drawerHeight], [1, 0]);
```

One source of truth means the overlay is always exactly as faded as the drawer is dismissed — including mid-gesture, including when the user reverses. Two separate animations drift apart the moment a gesture is interrupted.

## Motion drag props

```jsx
const y = useMotionValue(0);

<motion.div
  drag="y"
  style={{ y }}
  dragConstraints={{ top: 0 }}
  dragElastic={0.2}
  dragMomentum={false}
  onDragEnd={(e, info) => {
    if (info.offset.y > threshold || info.velocity.y > 500) dismiss();
    else animate(y, 0, { type: 'spring', duration: 0.5, bounce: 0.2, velocity: info.velocity.y });
  }}
/>
```

`dragMomentum` is on by default — right for a flung card, wrong for a simple reposition; disable it when the element should stop where the finger stops. The example above disables it because `onDragEnd` hands the release to its own spring. `dragConstraints` takes a ref or bounds object.

## Sheets without springs: the Vaul curve

Vaul mimics the iOS sheet with pure CSS to stay small: `cubic-bezier(0.32, 0.72, 0, 1)` over **500ms**. The curve is extremely steep at the start — that's what lets a 500ms duration still feel snappy while landing with a spring-like gentle settle.

- A **small floating drawer** (not touching the screen edge) reads right at ~200ms, so it overrides the default — the 500ms iOS timing only reads right on a full-width edge-attached sheet:
  ```css
  [data-vaul-drawer]  { transition: transform 0.2s cubic-bezier(0.165, 0.84, 0.44, 1); }
  [data-vaul-overlay] { transition: opacity  0.2s cubic-bezier(0.165, 0.84, 0.44, 1); }
  ```
- **The component feels like a single entity when its parts share a timing family.** If the drawer opens in 200ms, its height changes and content crossfades stay in that family, since one slow sub-animation makes the whole thing feel broken.

Mark interactive children with `data-vaul-no-drag` so pressing a button inside the drawer doesn't start a drag.

## Spatial consistency

**An element dismisses in the direction it entered.** Sonner's toast slides up from the bottom, so swipe-down dismisses it — enter and exit share one axis, which is what makes the gesture feel discoverable and intuitive without instruction. A gesture that dismisses along an axis the element never moved on has to be learned; one that reverses the entrance is *felt*.

## Hold gestures are asymmetric

Hold-to-delete and similar press-and-hold interactions use **`linear`** during the hold — the animation visualizes time passing, and time passes linearly; any other curve lies about how long is left. On release before completion, snap back fast with `ease-out`. The deliberate phase is slow and honest; the cancel is instant. Symmetric timing here reads as a bug.

## Touch checklist

Run through this for every gesture you ship:

- **Test on a real phone** — hit the dev server by local IP. Trackpad simulation lies about touch, and a 60Hz desktop monitor hides opacity-transition roughness that a 120Hz phone shows.
- **Hit targets ≥ 44×44px.** Enlarge small visual targets with an invisible `::before` hitbox instead of growing the layout.
- **`touch-action`** on the drag axis (`touch-action: pan-x` for a vertical drag, etc.) so the browser doesn't fight the gesture with native scrolling.
- **Gate hover effects** behind `@media (hover: hover) and (pointer: fine)` — touch fires phantom hovers on tap.

## Reduced motion

Tracking is direct manipulation — the user is producing the motion — so it stays. What reduces: momentum flings, bounce, and any decorative motion around the gesture. On release under `prefers-reduced-motion`, settle with a short opacity/position change instead of a bouncy spring.

## When it still feels wrong

A "weird" spring is usually fixed by increasing `damping`. A gesture that stutters is a performance problem — check the track-phase rules above first, then use the `animation-performance` (not bundled) skill. To diagnose a feeling you can't name, record the gesture and scrub it frame by frame.
