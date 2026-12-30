import { Vector3, type Camera, type Object3D } from 'three';

/**
 * Real links and buttons that sit, invisibly, on top of their 3D counterparts.
 * That keeps mouse, touch, keyboard and screen readers working like on any web page.
 */
const elements = new Map<string, HTMLElement>();
export const hover = { id: null as string | null };

export const hotspotRef = (id: string) => (el: HTMLElement | null) => {
  if (el) elements.set(id, el);
  else elements.delete(id);
};
export const hoverProps = (id: string) => {
  const on = () => { hover.id = id; };
  const off = () => { if (hover.id === id) hover.id = null; };
  return { onPointerEnter: on, onPointerLeave: off, onFocus: on, onBlur: off };
};

const a = new Vector3();
const b = new Vector3();

/** Moves the element over a w x h rectangle centred on the object. */
export function placeHotspot(id: string, object: Object3D, w: number, h: number, camera: Camera, visible: boolean, z = 0) {
  const el = elements.get(id);
  if (!el) return;
  el.style.visibility = visible ? 'visible' : 'hidden';
  if (!visible) return;
  object.updateWorldMatrix(true, false);
  a.set(-w / 2, h / 2, 0).applyMatrix4(object.matrixWorld).project(camera);
  b.set(w / 2, -h / 2, 0).applyMatrix4(object.matrixWorld).project(camera);
  const W = window.innerWidth / 2;
  const H = window.innerHeight / 2;
  el.style.transform = `translate(${(a.x + 1) * W}px, ${(1 - a.y) * H}px)`;
  el.style.width = `${Math.max(0, (b.x - a.x) * W)}px`;
  el.style.height = `${Math.max(0, (a.y - b.y) * H)}px`;
  el.style.zIndex = String(z);
}
