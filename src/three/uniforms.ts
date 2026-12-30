import { Vector2 } from 'three';

/** Values shared by every shader, updated once per frame in Driver.tsx. */
export const shared = {
  uTime: { value: 12 },
  uScene: { value: 0 }, // 0 home, 1 about, 2 work, 3 contact
  uTravel: { value: 0 }, // distance flown through the work tunnel
  uOrbit: { value: 0 }, // rotation of the about scene, radians
  uPan: { value: new Vector2() }, // sideways drift in the work tunnel
  uPointer: { value: new Vector2() }, // -1..1
  uAspect: { value: 1 },
  uHeight: { value: 1 }, // device pixels
  uWide: { value: 1 }, // 1 desktop, 0 phone
};

/** 1 while the given scene is on screen, falling to 0 as the journey leaves it. */
export const presence = (scene: number, falloff = 1.8) =>
  Math.max(0, 1 - Math.abs(shared.uScene.value - scene) * falloff);
