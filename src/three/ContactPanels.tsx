import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { contact } from '../content/site';
import { hover, placeHotspot } from '../lib/hotspots';
import { createGlassPanel, disposeGlass, updateGlass } from './glass';
import { createIconFace, createStripText } from './textures/panelText';
import { presence, shared } from './uniforms';

const RADIUS = 2.9;
const ICON = 0.78;
const ICON_ANGLE = Math.min(0.38, 1.75 / contact.social.length);

/** The curved message and the row of icon buttons wrapped around the beam. */
export default function ContactPanels() {
  const group = useRef<Group>(null);
  const strip = useMemo(
    () => createGlassPanel({ width: 4.9, height: 0.957, radius: RADIUS, cut: 0.12, text: createStripText(contact.lines) }),
    [],
  );
  const icons = useMemo(
    () => contact.social.map((s) => createGlassPanel({ width: ICON, height: ICON, radius: RADIUS, cut: 0.1, text: createIconFace(s.icon) })),
    [],
  );
  useEffect(() => () => [strip, ...icons].forEach(disposeGlass), [strip, icons]);

  useFrame(({ camera }, dt) => {
    const visible = presence(3);
    const m = shared.uPointer.value;
    const time = shared.uTime.value;
    const fit = Math.min(1, shared.uAspect.value / 0.6);
    const g = group.current!;
    g.position.set(0, 0.1 + (1 - visible) * -0.8, -1.5);
    g.rotation.set(m.y * -0.05, m.x * 0.12, 0);
    g.scale.setScalar(fit);

    strip.position.set(0, 0.55 + 0.03 * Math.sin(time * 0.9), RADIUS);
    strip.renderOrder = 10;
    updateGlass(strip, visible, false, dt);

    icons.forEach((icon, i) => {
      const id = `social-${i}`;
      const angle = (i - (icons.length - 1) / 2) * ICON_ANGLE;
      const { uHover } = icon.material.uniforms;
      const r = RADIUS + uHover.value * 0.22;
      icon.position.set(Math.sin(angle) * r, -0.62 + 0.03 * Math.sin(time * 0.9 + i * 0.7), Math.cos(angle) * r);
      icon.rotation.y = angle;
      icon.renderOrder = 11;
      updateGlass(icon, visible, hover.id === id, dt);
      placeHotspot(id, icon, ICON, ICON, camera, visible > 0.8, 10);
    });
  });

  return (
    <group ref={group}>
      <primitive object={strip} />
      {icons.map((icon, i) => <primitive key={contact.social[i].label} object={icon} />)}
    </group>
  );
}
