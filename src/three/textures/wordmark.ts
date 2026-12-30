import { CanvasTexture, LinearFilter } from 'three';
import { DISPLAY, drawWithFonts } from './fonts';

const GAP = 44;

/** The name in white on black. The backdrop shader uses it as a mask for the light rays. */
export function createWordmark(name: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;

  drawWithFonts(() => {
    const g = canvas.getContext('2d')!;
    const chars = [...name];
    const gaps = (chars.length - 1) * GAP;
    let size = 430;
    const setFont = () => { g.font = `900 ${size}px ${DISPLAY}`; };
    const measure = () => chars.map((c) => g.measureText(c).width);
    const sum = (list: number[]) => list.reduce((x, y) => x + y, 0);

    g.fillStyle = '#000';
    g.fillRect(0, 0, 2048, 512);
    g.fillStyle = '#fff';
    g.textBaseline = 'middle';
    setFont();
    const width = sum(measure());
    if (width + gaps > 1850) {
      size *= Math.max(0.2, (1850 - gaps) / width);
      setFont();
    }
    const widths = measure();
    let x = 1024 - (sum(widths) + gaps) / 2;
    chars.forEach((c, i) => {
      g.fillText(c, x, 270);
      x += widths[i] + GAP;
    });
    texture.needsUpdate = true;
  });
  return texture;
}
