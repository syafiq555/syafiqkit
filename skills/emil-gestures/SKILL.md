---
name: emil-gestures
description: >
  Drag, swipe and sheet interactions that track the finger 1:1 and stay interruptible: drawers,
  swipe-to-dismiss, drag-to-reorder, pull-to-refresh, hold-to-confirm. Use whenever a gesture lags, jumps on
  release, or can't be caught mid-animation, even if they never say gesture. Phrases: "doesn't follow my finger".
---

# Gesture-Driven UI

**Step 0, given a task: your reply to this skill loading, before your next tool call (even if you already read the code), is one line of text, `Goal: for [who uses it], so they [feel or do]: [the gesture]`, then start.** A few words often undersell what the person wants, and the line shows what you took them to mean. A vague ask ("make the drawer feel nicer") then gets three feels to pick from, shown as short clips of the same gesture (see `../_shared/references/design-intake.md`); the finished gesture answers to that line.

A gesture is direct manipulation: while the finger is down, the UI is the finger; the moment it lifts, physics takes over.

## First decision: build it, or use a solution that exists?

Doing a drawer gesture *right* means momentum-based dragging, overlay opacity matched to drag progress, velocity-aware dismissal, focus trapping, and Escape-to-close. That is weeks of edge cases, not an afternoon, so a bottom sheet or drawer is best taken from a library. The headless library the project already uses may cover it, so look there first: Base UI (1.9+) ships its own swipeable `Drawer`, so a project on it needs no second library. Where that library has no drawer, or the project has no such library, default to [Vaul](https://vaul.emilkowal.ski/), which exists precisely because this is hard to hand-roll. Hand-building pays off where no library covers the interaction (custom swipe cards, bespoke drag interactions). When unsure, read `../emil-design-eng/references/pick-ui-library.md`.

**A drawer library moves the panel itself while it is dragged.** Base UI's `Drawer.Popup` writes the drag offset as an inline transform. It also publishes `--drawer-swipe-movement-*` and `--drawer-swipe-progress`, and those are for *linked* values (the overlay's opacity), not for moving the panel. CSS that also translates the popup by `--drawer-swipe-movement-y` moves it twice as far as the finger. The doubled distance reads as "not smooth", while frame times look perfect. Leave the track to the library and let your CSS own the enter and exit offset and the settle transition (with `[data-swiping]` at 0ms). Eyeballing misses a doubled track, so measure it with a scripted touch swipe (CDP `Input.dispatchTouchEvent`): it passes when each finger step matches the panel's `getBoundingClientRect().top` 1:1 after the library's start threshold. **Tell: your drawer CSS reads a `--*-swipe-movement` variable on the element the library drags.**

## The two phases of every gesture

Mixing the phases up is the #1 cause of gestures that feel wrong, so split each gesture you build this way.

```
Is the pointer currently down?
├── Yes → TRACK phase: position maps 1:1 to the pointer.
│         No easing. No duration. No spring. The element IS the finger.
└── No  → RELEASE phase: physics finishes the motion.
          A spring seeded with the release velocity, or a CSS transition
          when the component is CSS-only (Vaul, hold-to-confirm). Never a keyframe.
```

### Track phase rules

- A spring or transition during tracking makes the element trail the finger and feel disconnected, so drive position from a `useMotionValue` (or direct `transform` writes).
- Put the `transform` on the dragged element itself. A CSS variable updated on a parent to move children is inherited, so every change recalculates styles for all descendants. This bug made Vaul's drag laggy past ~20 list items; setting `transform` on the element fixed it.
- A re-render every pointermove drops frames, so move through motion values or direct style writes, which bypass the render cycle, rather than React state.
- Past a boundary, rubber-band: the element moves a fraction of the distance (Motion: `dragElastic` ≈ 0.2). A hard stop feels like hitting a wall, while resistance communicates "there's nothing further" physically.

### Release phase rules

- The element leaves the finger at the speed it was moving, so finish a custom drag with a spring seeded with the gesture's velocity. A fixed-duration ease here makes every fling land identically, which reads as fake.
- Distance or velocity can each dismiss: passing a distance threshold (~40–50% of travel) does, and so does a fast flick over a short distance, since distance-only thresholds make flicks feel ignored. In Motion, both come from `onDragEnd`'s `info.offset` and `info.velocity`.
- Bounce belongs at the end of a drag. A drag applies force, like throwing a ball at a wall, so a slight bounce on release feels physical. The same element closed by a button press gets zero bounce, since no force was applied. Bounce sits at 0.1–0.3 and scales inversely with element size (smaller elements need more bounce to read the same).
- A gesture that doesn't pass the threshold springs back quickly, since a slow snap-back feels like the UI is disagreeing with the user in slow motion.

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

An element dismisses in the direction it entered. Sonner's toast slides up from the bottom, so swipe-down dismisses it: enter and exit share one axis, which is what makes the gesture feel discoverable and intuitive without instruction. A gesture that dismisses along an axis the element never moved on has to be learned; one that reverses the entrance is *felt*.

A sheet that shows a drag handle promises the gesture. Users try to drag a visible handle, so give such a sheet the swipe, or drop the handle.

## Hold gestures are asymmetric

Hold-to-delete and similar press-and-hold interactions use **`linear`** during the hold — the animation visualizes time passing, and time passes linearly; any other curve lies about how long is left. On release before completion, snap back fast with `ease-out`. The deliberate phase is slow and honest; the cancel is instant. Symmetric timing here reads as a bug.

## Touch checklist

A gesture is ready to ship when it holds up on these:

- A real phone, reaching the dev server by local IP. Trackpad simulation lies about touch, and a 60Hz desktop monitor hides opacity-transition roughness that a 120Hz phone shows.
- Hit targets ≥ 44×44px; an invisible `::before` hitbox enlarges a small visual target without growing the layout.
- `touch-action` set for the drag axis (`touch-action: pan-x` for a vertical drag, etc.), so the browser doesn't fight the gesture with native scrolling.
- Hover effects behind `@media (hover: hover) and (pointer: fine)`, since touch fires phantom hovers on tap.

## Reduced motion

Tracking is direct manipulation — the user is producing the motion — so it stays. What reduces: momentum flings, bounce, and any decorative motion around the gesture. On release under `prefers-reduced-motion`, settle with a short opacity/position change instead of a bouncy spring.

## When it still feels wrong

A "weird" spring is usually fixed by increasing `damping`. A gesture that stutters is a performance problem — check the track-phase rules above first, then use the `animation-performance` (not bundled) skill. To diagnose a feeling you can't name, record the gesture and scrub it frame by frame.
