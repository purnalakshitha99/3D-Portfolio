import { useEffect, useRef } from 'react';
import { createScene } from '../three/createScene.js';
import { getProgress } from '../hooks/scrollProgress.js';
import { projects, site } from '../data/site.js';
import '../styles/scene.css';

export default function SceneCanvas({ onError }) {
  const holder = useRef(null);
  const errorRef = useRef(onError);
  errorRef.current = onError;

  useEffect(() => {
    // A fresh canvas per mount keeps StrictMode and hot reload safe.
    const canvas = document.createElement('canvas');
    holder.current.appendChild(canvas);
    let dispose;
    try {
      dispose = createScene({ canvas, name: site.heroName, projects, getProgress });
    } catch (err) {
      console.warn('WebGL is not available, showing the plain version.', err);
      errorRef.current?.();
    }
    return () => {
      dispose?.();
      canvas.remove();
    };
  }, []);

  return <div className="scene" ref={holder} aria-hidden="true" />;
}
