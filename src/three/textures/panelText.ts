import { CanvasTexture } from 'three';
import { BODY, DISPLAY, drawWithFonts } from './fonts';
import { drawIcon, type IconName } from './icons';

/** White-on-black canvas used as the text mask of a glass panel. */
function createPanel(width: number, height: number, paint: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const texture = new CanvasTexture(canvas);
  texture.anisotropy = 8;
  drawWithFonts(() => {
    const g = canvas.getContext('2d')!;
    g.fillStyle = '#000';
    g.fillRect(0, 0, width, height);
    g.fillStyle = g.strokeStyle = '#fff';
    paint(g);
    texture.needsUpdate = true;
  });
  return texture;
}

function wrap(g: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return line ? [...lines, line] : lines;
}

export const createCardText = (title: string, text: string, more: boolean) =>
  createPanel(1024, 704, (g) => {
    g.textBaseline = 'alphabetic';
    g.font = `700 74px ${DISPLAY}`;
    g.letterSpacing = '2px';
    g.fillText(title.toUpperCase(), 84, 142, 860);
    g.letterSpacing = '0px';
    // Shrink long texts until they fit the card.
    let size = 50;
    let lines: string[];
    do {
      g.font = `500 ${size}px ${BODY}`;
      lines = wrap(g, text, 856);
      size -= 2;
    } while (lines.length * size * 1.55 > (more ? 350 : 430) && size > 24);
    lines.forEach((l, i) => g.fillText(l, 84, 232 + i * (size + 2) * 1.55));
    if (more) {
      g.font = `700 46px ${DISPLAY}`;
      g.letterSpacing = '3px';
      g.fillText('VIEW DETAILS  +', 84, 632);
      g.letterSpacing = '0px';
    }
  });

export const createStripText = (lines: string[]) =>
  createPanel(2048, 400, (g) => {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `500 74px ${BODY}`;
    lines.forEach((l, i) => g.fillText(l, 1024, 200 + (i - (lines.length - 1) / 2) * 116, 1900));
  });

export const createLabelText = (text: string) =>
  createPanel(768, 192, (g) => {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.letterSpacing = '4px';
    g.font = `700 76px ${DISPLAY}`;
    g.fillText(text.toUpperCase(), 384, 102, 680);
  });

export const createIconFace = (icon: IconName) =>
  createPanel(256, 256, (g) => drawIcon(g, icon, 128, 128, 92));
