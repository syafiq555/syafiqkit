# clip-path for Animation

### The inset shape

`clip-path: inset(top right bottom left)` defines a rectangular clipping region. Each value "eats" into the element from that side.

```css
/* Fully hidden from right */
.hidden {
  clip-path: inset(0 100% 0 0);
}

/* Fully visible */
.visible {
  clip-path: inset(0 0 0 0);
}

/* Reveal from left to right */
.overlay {
  clip-path: inset(0 100% 0 0);
  transition: clip-path 200ms var(--ease-out);
}
.button:active .overlay {
  clip-path: inset(0 0 0 0);
  transition: clip-path 2s linear;
}
```

### Tabs with perfect color transitions

For a seamless color transition, which timing individual color transitions can never achieve, lay a duplicate of the tab list, styled as "active" (different background, different text color), over the original, clip it so only the active tab is visible, and animate that clip on tab change.

### Hold-to-delete pattern

The goal is a fill that builds steadily while held and snaps back on release. A colored overlay rests at `clip-path: inset(0 100% 0 0)`, goes to `inset(0 0 0 0)` over 2s with linear timing on `:active`, and returns with 200ms ease-out; `scale(0.97)` on the button gives press feedback.

### Image reveals on scroll

Start with `clip-path: inset(0 0 100% 0)` (hidden from bottom). Animate to `inset(0 0 0 0)` when the element enters the viewport. Use `IntersectionObserver` or Framer Motion's `useInView` with `{ once: true, margin: "-100px" }`.

### Comparison sliders

Overlay two images. Clip the top one with `clip-path: inset(0 50% 0 0)`. Adjust the right inset value based on drag position. No extra DOM elements needed.
