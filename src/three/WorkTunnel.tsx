import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, Mesh, PlaneGeometry, ShaderMaterial, Vector2, type Texture } from 'three';
import { projects } from '../content/site';
import { hover, placeHotspot } from '../lib/hotspots';
import { journey, readPosition } from '../lib/journey';
import { getState, useStore } from '../lib/store';
import { createGlassPanel, disposeGlass, updateGlass } from './glass';
import { SPACING, spotOf } from './layout';
import { mediaFragment, mediaVertex } from './shaders/media';
import { createLabelText } from './textures/panelText';
import { createProjectMedia } from './textures/projectMedia';
import { presence, shared } from './uniforms';

const WIDTH = 6.4;
const HEIGHT = 4;
const QUAD = new Vector2(WIDTH + 3, HEIGHT + 3);
const LABEL = { width: 1.9, height: 0.475 };
const GHOSTS = 11;
const TUNNEL = 60;

const quad = new PlaneGeometry(QUAD.x, QUAD.y, 20, 12);
const createMedia = (map: Texture, ghost: number) => {
  const mesh = new Mesh(
    quad,
    new ShaderMaterial({
      uniforms: {
        uTime: shared.uTime,
        uMap: { value: map },
        uMedia: { value: new Vector2(WIDTH, HEIGHT) },
        uQuad: { value: QUAD },
        uOpacity: { value: 0 },
        uDistance: { value: 0 },
        uGhost: { value: ghost },
        uHover: { value: 0 },
      },
      vertexShader: mediaVertex,
      fragmentShader: mediaFragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  mesh.frustumCulled = false;
  return mesh;
};
const rnd = (n: number) => MathUtils.seededRandom(n * 7919 + 13);

/** Project cards spaced along the z axis, plus faint echoes of them in the distance. */
export default function WorkTunnel() {
  const high = useStore((s) => s.quality === 'high');
  const items = useMemo(
    () =>
      projects.map((project) => {
        const media = createProjectMedia(project);
        const label = createGlassPanel({ ...LABEL, radius: 40, cut: 0.09, text: createLabelText(project.title) });
        return { media, mesh: createMedia(media.texture, 0), label, zoom: 0 };
      }),
    [],
  );
  const ghosts = useMemo(
    () =>
      Array.from({ length: GHOSTS }, (_, i) => {
        const angle = rnd(i) * Math.PI * 2;
        const reach = 7 + rnd(i + 50) * 7;
        return {
          mesh: createMedia(items[i % items.length].media.texture, 1),
          x: Math.cos(angle) * reach * 1.25,
          y: Math.sin(angle) * reach * 0.62,
          z: (i / GHOSTS) * TUNNEL,
        };
      }),
    [items],
  );
  useEffect(
    () => () => {
      items.forEach((it) => { it.media.dispose(); it.mesh.material.dispose(); disposeGlass(it.label); });
      ghosts.forEach((gh) => gh.mesh.material.dispose());
    },
    [items, ghosts],
  );

  useFrame(({ camera }, dt) => {
    const visible = presence(2, 1.6);
    const { project: current } = readPosition(journey.pos);
    const { detail } = getState();
    const pan = shared.uPan.value;
    const m = shared.uPointer.value;
    const aspect = shared.uAspect.value;
    const wide = shared.uWide.value === 1;
    const scale = wide ? Math.min(1, aspect / 1.5) : aspect * 1.32;
    const arriving = (1 - visible) * (shared.uScene.value < 2 ? 1 : -0.6);

    items.forEach((item, i) => {
      const { mesh, label, media } = item;
      const d = i - current; // 0 in focus, > 0 still ahead, < 0 flown past
      const near = Math.max(0, 1 - Math.abs(d) * 2.5);
      const id = `project-${i}`;
      const open = detail === i;
      const hovered = hover.id === id || hover.id === `${id}-label`;
      item.zoom = MathUtils.damp(item.zoom, open ? 1 : 0, 4, dt);

      const [x, y] = spotOf(i);
      const u = mesh.material.uniforms;
      u.uHover.value = MathUtils.damp(u.uHover.value, hovered ? 1 : 0, 7, dt);
      mesh.position.set(
        x - pan.x + (wide ? -1.9 * item.zoom : 0),
        y - pan.y + 0.35 + (wide ? 0 : 1.3 * item.zoom),
        0.3 - (d + arriving) * SPACING + u.uHover.value * 0.7 + item.zoom * (wide ? 0.9 : 0),
      );
      mesh.rotation.set(m.y * -0.06, m.x * 0.1 + 0.14 * item.zoom, 0);
      mesh.scale.setScalar(scale);
      u.uDistance.value = MathUtils.clamp(Math.abs(d) * 1.15 - u.uHover.value * 0.3, 0, 1);
      const behindDetail = detail !== null && !open ? 0.35 : 1;
      u.uOpacity.value = visible * behindDetail * (d >= 0 ? Math.exp(-d * 0.62) : Math.max(0, 1 + d * 1.9));
      mesh.visible = u.uOpacity.value > 0.01;
      mesh.renderOrder = near > 0 ? 3 : -Math.round(Math.abs(d));

      label.position.set(mesh.position.x, mesh.position.y - (HEIGHT / 2) * scale - 0.55, mesh.position.z + 0.2);
      updateGlass(label, visible * near * (1 - item.zoom), hovered, dt);
      label.renderOrder = 20;

      media.update(visible > 0.5 && Math.abs(d) < 0.5);
      const settled = visible > 0.9 && detail === null;
      placeHotspot(id, mesh, WIDTH, HEIGHT, camera, settled && d > -0.4 && d < 2.6, 20 - Math.round(d * 4));
      placeHotspot(`${id}-label`, label, LABEL.width, LABEL.height, camera, settled && near > 0.8, 30);
    });

    ghosts.forEach(({ mesh, x, y, z }) => {
      const depth = MathUtils.euclideanModulo(z + shared.uTravel.value * SPACING + shared.uTime.value * 0.25, TUNNEL) - TUNNEL + 4;
      mesh.position.set(x - pan.x * 0.55, y - pan.y * 0.55, depth);
      mesh.scale.setScalar(0.62);
      const u = mesh.material.uniforms;
      u.uOpacity.value = visible * 0.34 * MathUtils.smoothstep(depth, -TUNNEL + 4, -30) * (1 - MathUtils.smoothstep(depth, -4, 4));
      mesh.visible = u.uOpacity.value > 0.01;
      mesh.renderOrder = -5;
    });
  });

  return (
    <>
      {high && ghosts.map((gh, i) => <primitive key={`ghost-${i}`} object={gh.mesh} />)}
      {items.map((item, i) => (
        <group key={projects[i].title}>
          <primitive object={item.mesh} />
          <primitive object={item.label} />
        </group>
      ))}
    </>
  );
}
