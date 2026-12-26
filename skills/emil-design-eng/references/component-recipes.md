# Component Recipes

## Blur crossfade on a button

The button press and the content crossfade, with blur masking the swap.

```css
.button {
  transition: transform 160ms var(--ease-out);
}

.button:active {
  transform: scale(0.97);
}

.button-content {
  transition: filter 200ms ease, opacity 200ms ease;
}

.button-content.transitioning {
  filter: blur(2px);
  opacity: 0.7;
}
```

## Legacy mount flag for enter states

This is the fallback for where `@starting-style` is unavailable. The mount flag is set after the first render, so the enter transition has a starting state to run from.

```jsx
// Legacy pattern (still works everywhere)
useEffect(() => {
  setMounted(true);
}, []);
// <div data-mounted={mounted}>
```

## Stagger cascade

Per-child delays and the fade keyframes for a list entering together.

```css
.item {
  opacity: 0;
  transform: translateY(8px);
  animation: fadeIn 300ms var(--ease-out) forwards;
}

.item:nth-child(1) {
  animation-delay: 0ms;
}
.item:nth-child(2) {
  animation-delay: 50ms;
}
.item:nth-child(3) {
  animation-delay: 90ms;
}
.item:nth-child(4) {
  animation-delay: 120ms;
}

@keyframes fadeIn {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```
