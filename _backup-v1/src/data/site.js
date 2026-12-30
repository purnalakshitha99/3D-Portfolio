// All text on the site lives here. Change this file first.

export const site = {
  brand: '', // small name in the header
  heroName: 'PURNA', // big glowing letters (4 to 9 letters look best)
  tagline: 'Interactive design and creative development',
  heroButton: 'Dive in',
  heroNote: 'Demo site with sample content', // set to '' to hide
  email: 'hello@example.com',
  footer: '© 2026 Lumen, a fictional studio',
};

export const about = {
  title: 'I make websites that move like living things',
  text: 'Lumen is a one-person studio working between design and code. Every project starts as a drawing and ends as something you can push, pull and explore.',
  facts: [
    { label: 'Design', value: 'Interfaces, art direction, motion' },
    { label: 'Build', value: 'Three.js, shaders, React, Node' },
    { label: 'Based in', value: 'Your city, working remotely' },
  ],
};

// Add or remove projects freely; the 3D scene adapts to the number of items.
// image: '/projects/my-photo.jpg'  -> your own picture from public/projects
// art:   'waves' | 'lanterns' | 'flowers' | 'planets' | 'city'  -> built-in drawing
// link:  optional, shows a "Visit project" button
export const projects = [
  { title: 'Tidewatch', kind: 'Interactive data story', text: 'A year of ocean tides you can scrub with one finger, drawn as moving contour lines.', art: 'waves' },
  { title: 'Night Market', kind: 'Festival website', text: 'Food stalls appear as lanterns. Tap one to see the menu, the queue and the way there.', art: 'lanterns' },
  { title: 'Signal Garden', kind: 'Sound installation', text: 'Each visitor plants a flower that opens in time with the notes they play.', art: 'flowers' },
  { title: 'Paper Orbit', kind: 'Learning game', text: 'Children fold planets, throw them into orbit and see what gravity does next.', art: 'planets' },
  { title: 'Low City', kind: 'Property explorer', text: 'A walkable night skyline where every lit window is a home for rent.', art: 'city' },
];

export const contact = {
  title: 'Have an idea worth lighting up?',
  text: "Send a few lines about it: what it is, who it's for, and when you need it.",
  social: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com' },
    { label: 'Instagram', url: 'https://www.instagram.com' },
    { label: 'GitHub', url: 'https://github.com' },
  ],
};
