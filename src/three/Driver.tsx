import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils } from 'three';
import { capabilities, projects } from '../content/site';
import { journey, readPosition, reducedMotion, stepJourney } from '../lib/journey';
import { getState, setState } from '../lib/store';
import { panAt } from './layout';
import { shared } from './uniforms';

export const CARD_ANGLE = Math.min(0.9, (Math.PI * 2) / capabilities.length);
const bell = (x: number) => Math.sin(MathUtils.clamp(x, 0, 1) * Math.PI);

/** Runs first each frame: advances the journey, updates shared uniforms and flies the camera. */
export default function Driver() {
  const { camera, size, gl } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const timing = useRef({ frames: 0, total: 0, warmup: 60 });

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: 1 - (e.clientY / window.innerHeight) * 2 };
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const calm = reducedMotion.matches;
    stepJourney(dt);
    const { scene, card, project } = readPosition(journey.pos);

    if (!calm) shared.uTime.value += dt;
    shared.uScene.value = scene;
    shared.uTravel.value = Math.max(0, scene - 1) + project;
    shared.uOrbit.value = -card * CARD_ANGLE - Math.max(0, 1 - scene) * 1.1;
    const pan = panAt(project, projects.length);
    shared.uPan.value.set(pan[0], pan[1]);
    shared.uAspect.value = size.width / size.height;
    shared.uHeight.value = size.height * gl.getPixelRatio();
    shared.uWide.value = size.width >= 760 ? 1 : 0;

    const p = shared.uPointer.value;
    const ease = 1 - Math.exp(-dt * 4);
    p.x += ((calm ? 0 : pointer.current.x) - p.x) * ease;
    p.y += ((calm ? 0 : pointer.current.y) - p.y) * ease;

    // Dive in and out between scenes; look up at the beam from below on the contact page.
    const contact = MathUtils.smoothstep(scene, 2, 3);
    const dive = bell(scene % 1) * (scene < 1 ? 3.2 : 2.4);
    camera.position.set(p.x * 0.65, p.y * 0.4 - contact * 0.9, 10 - dive);
    camera.lookAt(p.x * 0.12, contact * 0.35, -4);
    camera.rotateZ(calm ? 0 : MathUtils.clamp(journey.velocity * -0.012, -0.05, 0.05));
    camera.updateMatrixWorld();

    // Lower the quality once if this device cannot keep up, unless the visitor chose it.
    const t = timing.current;
    if (delta < 0.25 && getState().autoQuality && getState().quality === 'high') {
      if (t.warmup > 0) t.warmup--;
      else {
        t.frames++;
        t.total += delta;
        if (t.frames === 120) {
          if (t.total / t.frames > 1 / 34) setState({ quality: 'low' });
          t.frames = t.total = 0;
        }
      }
    }
  }, -1);
  return null;
}
