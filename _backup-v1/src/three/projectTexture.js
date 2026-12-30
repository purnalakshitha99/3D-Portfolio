import { CanvasTexture, LinearFilter } from 'three';
import { drawArt } from './projectArt.js';

// Shows the built-in drawing, then swaps in project.image (cropped to fit) once it has loaded.
export function createProjectTexture(project) {
  const canvas = drawArt(project.art ?? 'waves');
  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;

  if (project.image) {
    const img = new Image();
    img.onload = () => {
      const { width: w, height: h } = canvas;
      const k = Math.max(w / img.width, h / img.height);
      const g = canvas.getContext('2d');
      g.drawImage(img, (w - img.width * k) / 2, (h - img.height * k) / 2, img.width * k, img.height * k);
      texture.needsUpdate = true;
    };
    img.onerror = () => console.warn(`Project image not found: ${project.image}`);
    img.src = project.image;
  }
  return texture;
}
