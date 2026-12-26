window.STORY = {
  duration: 18,
  frame: 'phone',
  align: 'center',
  colors: { page: '#F7F7F5', ink: '#1B1B1B', inkMuted: '#555555', accent: '#2F6FEB', accentSoft: '#DCE7FC', highlight: '#8FB4FF', surface: '#FFFFFF' },
  fonts: {
    heading: { family: 'Helvetica Neue', weight: 800 },
    body: { family: 'Helvetica Neue', weight: 600 },
  },
  logo: 'placeholder/logo.png',
  shot: { w: 1170, h: 2532 },
  music: { bpm: 120, groove: [1.9, 13.0], hatsFrom: 1.0 },
  subtitles: false,

  photos: [
    { file: 'placeholder/screen-1.png', from: 1.9, to: 6.2, focus: [0.5, 0.22], zoom: [1.0, 1.18] },
    { file: 'placeholder/screen-2.png', from: 7.8, to: 12.0, focus: [0.5, 0.8], zoom: [1.0, 1.18] },
  ],
  cards: [
    { from: -1, to: 1.9, rows: ['Your hook,', ['in five words.', 'highlight']], bg: 'ink', via: 'cut', size: 1.5 },
    { from: 6.0, to: 7.8, rows: ['One thing,', ['done well.', 'highlight']], bg: 'ink', via: 'wipe', size: 1.5 },
    { from: 11.8, to: 13.6, rows: ['Try it', ['today.', 'accentSoft']], bg: 'accent', color: 'surface', via: 'fade', size: 1.5 },
  ],
  lockup: { at: 13.6, name: 'Product name', line: 'One line call to action' },
  cover: { words: ['Your hook', 'here.'] },
};
