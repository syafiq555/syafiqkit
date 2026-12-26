window.STORY = {
  duration: 30,
  frame: 'none',
  align: 'center',
  safeZone: 'tiktok',
  colors: { page: '#F7F6F2', ink: '#17324d', inkMuted: '#3d7f99', accent: '#3d7f99', accentSoft: '#DDEBF0', highlight: '#3d7f99', surface: '#FFFFFF', line: '#CEDCE3', bezel: '#0F151F' },
  fonts: {
    heading: { family: 'Helvetica Neue', weight: 800 },
    body: { family: 'Helvetica Neue', weight: 600 },
  },
  extraFonts: [
    { family: 'PermanentMarker', weight: 400, file: 'assets/PermanentMarker-Regular.ttf' },
    { family: 'PatrickHand', weight: 400, file: 'assets/PatrickHand-Regular.ttf' },
  ],
  scripts: ['whiteboard/board.js'],
  shot: { w: 1080, h: 1920 },
  music: { bpm: 92, mood: 'calm', groove: [4.0, 26.0], hatsFrom: 4.0 },
  whiteboard: {
    title: 'GETTING PAID IN 3 STEPS',
    steps: [
      { at: 2, label: 'INVOICE', sub: ['sent by email', 'in one tap'], icons: ['receipt', 'arrow', 'envelope', 'tick'] },
      { at: 8, label: 'PAY', sub: ['any bank,', 'card or wallet'], icons: ['person', 'arrow', 'phone', 'arrow', 'bank'] },
      { at: 15, label: 'RECEIPT', sub: ['arrives at once'], icons: ['banknote', 'arrow', 'wallet', 'cross'] },
    ],
    pullback: { at: 21, to: 22.6, icons: ['person', 'arrow', 'banknote', 'arrow', 'tick'], fade: [28, 29] },
  },
};
