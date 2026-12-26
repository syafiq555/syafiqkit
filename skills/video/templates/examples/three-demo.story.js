window.STORY = {
  duration: 15,
  frame: 'phone',
  align: 'center',
  three: true,
  colors: {
    page: '#F8FDFD', ink: '#1C3B3A', inkMuted: '#34605D', accent: '#2F7F77', accentSoft: '#DBF5F3',
    highlight: '#00B8A6', surface: '#FFFFFF', line: '#CEE3E1', bezel: '#0F151F',
  },
  fonts: {
    heading: { family: 'Manrope', weight: 800, file: 'assets/Manrope-800.ttf' },
    body: { family: 'SourceSans', weight: 600, file: 'assets/SourceSans3-600.ttf' },
  },
  logo: 'assets/autorentic-logo.png',
  shot: { w: 1170, h: 2532 },
  music: { bpm: 120, groove: [2.0, 10.5], hatsFrom: 1.0, introBell: 1.0 },

  hook: [
    { text: 'Three bills.', color: 'ink', in: 0.15, out: 2.0 },
    { text: 'One tap.', color: 'accent', in: 1.0, out: 2.05 },
  ],
  backdrops: [
    { name: 'bg_kl', from: 0, to: 2.4, depth: true, dim: 0.78, dimColor: 'page' },
    { name: 'bg_kl', from: 12.0, to: 15, depth: true, dim: 0.78, dimColor: 'page' },
  ],
  device: { enter: 2.05, leave: 11.8 },
  tilt: { enter: 0.5, x: 0.14, leave: -0.4 },
  device3d: {
    model: 'phone',
    keys: [
      { at: 2.0, rotY: -0.06, rotX: 0.02 },
      { at: 11.4, rotY: 0.06, rotX: -0.01 },
    ],
  },
  screens: [
    { name: '01_home', from: 0, status: 'page' },
    { name: '03_pay_bills', from: 6.0, via: 'push', status: 'surface' },
    { name: '05_paid', from: 9.2, via: 'fade', status: 'surface' },
  ],
  taps: [
    { show: 4.9, at: 5.55, hide: 6.1, from: [0.8, 0.62], to: [585 / 1170, 827 / 2532] },
  ],
  camera: [
    { t: 0, z: 1, x: 0.5, y: 0.5 },
    { t: 3.0, z: 1.35, x: 0.5, y: 0.26 },
    { t: 5.4, z: 1.3, x: 0.5, y: 0.3 },
    { t: 6.2, z: 1.2, x: 0.5, y: 0.4 },
    { t: 9.2, z: 1.45, x: 0.5, y: 0.17 },
  ],
  success: { at: 9.3, until: 11.7, y: 330 / 2532 },
  captions: [
    { rows: ['Everything you owe,', ['in one place.', 'accent']], in: 2.6, out: 5.7 },
    { rows: ['Pay them all', ['in one go.', 'accent']], in: 7.2, out: 9.0 },
    { rows: ['Receipts,', ['right in the app.', 'accent']], in: 9.4, out: 11.6 },
  ],
  cards: [
    { from: 5.7, to: 7.0, rows: ['One tap', ['pays all.', 'highlight']], bg: 'ink', via: 'wipe' },
    { from: 11.8, to: 13.2, rows: ['All of it,', ['sorted.', 'accentSoft']], bg: 'accent', color: 'surface', via: 'fade' },
  ],
  lockup: { at: 13.4, scale: 0.85, name: 'Autorentic', line: 'Tenant app on iOS and Android', three: true },
};
