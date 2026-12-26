window.STORY = {
  duration: 12,
  frame: 'phone',
  align: 'center',
  colors: { page: '#F2F5EE', ink: '#101418', inkMuted: '#555555', accent: '#2FBF71', accentSoft: '#DCEFE2', highlight: '#3D6BFF', surface: '#FFFFFF' },
  fonts: {
    heading: { family: 'Helvetica Neue', weight: 800 },
    body: { family: 'Helvetica Neue', weight: 600 },
  },
  shot: { w: 1170, h: 2532 },
  logo: 'placeholder/logo.png',

  cards: [
    { kind: 'switch', from: 0, to: 2.4, at: 1.2, rows: ['Auto reminders'], icon: 'placeholder/logo.png' },
    { kind: 'cloud', from: 2.4, to: 5.2, rows: ['One place', 'for all of it.'], items: ['Orders', 'Invoices', 'Stock', 'Payments', 'Bookings', 'Reports', 'Staff', 'Chat'] },
    { kind: 'pill', from: 8.4, to: 10.2, rows: ['Now live'] },
  ],

  captions: [{ in: 5.5, out: 8.2, y: 0.17, rows: ['Every screen', ['in one place.', 'accent']] }],

  // Give an orbit four or more different screens; these two placeholders repeat to fill the ring.
  showcase: {
    from: 5.2,
    to: 8.4,
    kind: 'orbit',
    files: ['placeholder/screen-1.png', 'placeholder/screen-2.png'],
  },

  lockup: { at: 10.05, name: 'Product name', line: 'One line call to action' },
};
