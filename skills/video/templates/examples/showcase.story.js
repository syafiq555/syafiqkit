window.STORY = {
  duration: 11,
  frame: 'phone',
  align: 'center',
  colors: { page: '#F4F1EA', ink: '#1B1B1B', inkMuted: '#555555', accent: '#2F7A4A', accentSoft: '#DCEFE2', highlight: '#2F7A4A', surface: '#FFFFFF' },
  fonts: {
    heading: { family: 'Helvetica Neue', weight: 800 },
    body: { family: 'Helvetica Neue', weight: 600 },
  },
  shot: { w: 1170, h: 2532 },
  logo: 'placeholder/logo.png',

  hook: [
    { text: 'Every screen', color: 'ink', in: -1, out: 1.6 },
    { text: 'your shop needs.', color: 'accent', in: -1, out: 1.6 },
  ],
  device: { enter: 12, leave: 12.5 },
  screens: [{ name: 'screen-1', file: 'placeholder/screen-1.png', from: 0 }],

  showcase: {
    from: 1.6,
    to: 8.6,
    kind: 'grid',
    focus: 4,
    files: [
      'placeholder/screen-1.png', 'placeholder/screen-2.png', 'placeholder/screen-1.png',
      'placeholder/screen-2.png', 'placeholder/screen-1.png', 'placeholder/screen-2.png',
    ],
  },
  // kind: 'flow' steps a cover flow through the files in order; kind: 'deck' peels them one by one.
  // Both take every: seconds per card (0.7 at least).

  lockup: { at: 9.0, name: 'Product name', line: 'One line call to action' },
};
