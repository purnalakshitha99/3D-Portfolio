import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { capabilities } from '../content/site';
import { FIRST_STOP } from '../lib/journey';
import { hover, placeHotspot } from '../lib/hotspots';
import { CARD_ANGLE } from './Driver';
import { panelOpen } from '../lib/store';
import { createGlassPanel, disposeGlass, updateGlass } from './glass';
import { createCardText } from './textures/panelText';
import { presence, shared } from './uniforms';

const RADIUS = 3.7;
const WIDTH = 2.75;
const HEIGHT = 1.89;

/** Capability cards on a ring around the figure. */
export default function AboutCards() {
  const group = useRef<Group>(null);
  const cards = useMemo(
    () => capabilities.map((c) => createGlassPanel({ width: WIDTH, height: HEIGHT, radius: RADIUS, text: createCardText(c.title, c.text, !!c.details) })),
    [],
  );
  useEffect(() => () => cards.forEach(disposeGlass), [cards]);

  useFrame(({ camera }, dt) => {
    const visible = presence(1, 2.4);
    const m = shared.uPointer.value;
    const time = shared.uTime.value;
    const enter = 1 - visible;
    group.current!.rotation.set(m.y * -0.05, m.x * 0.09, 0);
    cards.forEach((card, i) => {
      const angle = i * CARD_ANGLE + shared.uOrbit.value;
      const radius = RADIUS + enter * 0.5;
      const id = `card-${i}`;
      const float = 0.05 * Math.sin(time * 0.8 + i * 1.9);
      card.position.set(Math.sin(angle) * radius, -0.55 + float + m.y * 0.06 * (1 + i * 0.3), Math.cos(angle) * radius);
      card.rotation.y = angle;
      card.renderOrder = 10 + Math.round(Math.cos(angle) * 5);
      const facing = Math.cos(angle);
      updateGlass(card, visible * Math.min(1, Math.max(0, (facing + 0.25) * 2)), hover.id === id, dt);
      placeHotspot(id, card, WIDTH, HEIGHT, camera, visible > 0.9 && facing > 0.35 && !panelOpen(), Math.round(facing * 5));
    });
  });

  return <group ref={group}>{cards.map((card, i) => <primitive key={FIRST_STOP.about + i} object={card} />)}</group>;
}
