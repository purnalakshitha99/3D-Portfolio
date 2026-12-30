// Scroll position counted in sections: 0 = home, 1 = about, 2... = projects, last = contact.
export function getProgress() {
  const sections = document.querySelectorAll('main section');
  const y = window.scrollY;
  for (let i = sections.length - 1; i >= 0; i--) {
    const s = sections[i];
    if (y >= s.offsetTop - 1) {
      return Math.min(sections.length - 1, i + (y - s.offsetTop) / s.offsetHeight);
    }
  }
  return 0;
}
