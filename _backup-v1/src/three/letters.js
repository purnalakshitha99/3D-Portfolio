import { CanvasTexture, LinearFilter } from 'three';

const FONT = '"Big Shoulders Display"';
const GAP = 56;

// Draws the name in white on black. The sky shader uses it as a mask for the light rays.
export function createLettersTexture(name) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;

  const draw = () => {
    const g = canvas.getContext('2d');
    const chars = [...name];
    const gaps = (chars.length - 1) * GAP;
    let size = 430;
    const setFont = () => { g.font = `900 ${size}px ${FONT}, Impact, sans-serif`; };
    const measure = () => chars.map((c) => g.measureText(c).width);
    const sum = (list) => list.reduce((a, b) => a + b, 0);

    g.fillStyle = '#000';
    g.fillRect(0, 0, 2048, 512);
    g.fillStyle = '#fff';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    setFont();
    const width = sum(measure());
    if (width + gaps > 1800) {
      size *= Math.max(0.2, (1800 - gaps) / width);
      setFont();
    }
    const widths = measure();
    let x = 1024 - (sum(widths) + gaps) / 2;
    chars.forEach((c, i) => {
      g.fillText(c, x, 270);
      x += widths[i] + GAP;
    });
    texture.needsUpdate = true;
  };

  draw();
  document.fonts?.load(`900 100px ${FONT}`).then(draw).catch(() => {});
  return texture;
}
