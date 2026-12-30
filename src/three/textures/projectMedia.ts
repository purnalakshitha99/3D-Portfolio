import { CanvasTexture } from 'three';
import type { Project } from '../../content/site';
import { drawArt } from './projectArt';

export interface ProjectMedia {
  texture: CanvasTexture;
  /** Call each frame; a video plays only while its card is in focus. */
  update(focused: boolean): void;
  dispose(): void;
}

/** Shows the built-in drawing first, then the project's own image or video, cropped to fit. */
export function createProjectMedia(project: Project): ProjectMedia {
  const canvas = drawArt(project.art ?? 'waves');
  const g = canvas.getContext('2d')!;
  const texture = new CanvasTexture(canvas); // mipmaps are needed: the shader blurs with them
  texture.anisotropy = 4;

  const paint = (source: CanvasImageSource, w: number, h: number) => {
    const k = Math.max(canvas.width / w, canvas.height / h);
    g.drawImage(source, (canvas.width - w * k) / 2, (canvas.height - h * k) / 2, w * k, h * k);
    texture.needsUpdate = true;
  };

  if (project.image) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => paint(img, img.naturalWidth, img.naturalHeight);
    img.onerror = () => console.warn(`Project image not found: ${project.image}`);
    img.src = project.image;
  }

  let video: HTMLVideoElement | null = null;
  let lastTime = -1;
  if (project.video) {
    video = document.createElement('video');
    Object.assign(video, { crossOrigin: 'anonymous', muted: true, loop: true, playsInline: true, preload: 'metadata' });
    video.onerror = () => console.warn(`Project video not found: ${project.video}`);
    video.src = project.video;
  }

  return {
    texture,
    update(focused) {
      if (!video) return;
      if (focused && video.paused) video.play().catch(() => {});
      else if (!focused && !video.paused) video.pause();
      if (video.readyState >= 2 && video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        paint(video, video.videoWidth, video.videoHeight);
      }
    },
    dispose() {
      video?.pause();
      texture.dispose();
    },
  };
}
