export const DISPLAY = '"Big Shoulders Display", Impact, "Arial Narrow", sans-serif';
export const BODY = 'Montserrat, "Segoe UI", system-ui, sans-serif';

/** Draws now with whatever font is there, and again when the web fonts have arrived. */
export function drawWithFonts(draw: () => void) {
  draw();
  if (!document.fonts) return;
  Promise.all(['900 100px "Big Shoulders Display"', '700 40px "Big Shoulders Display"', '500 30px Montserrat'].map((f) => document.fonts.load(f)))
    .then(draw)
    .catch(() => {}); // offline: the fallback font stays
}
