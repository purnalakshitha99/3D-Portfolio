import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, Scene, ShaderMaterial } from 'three';
import { useStore } from '../lib/store';
import { sampleBust } from './figure';
import { particleFragment, particleVertex } from './shaders/particles';
import { shared } from './uniforms';

const COUNT = window.innerWidth < 760 ? 40000 : 80000;
const LOW = window.innerWidth < 760 ? 16000 : 32000;
const FIGURE_POINTS = 26000;

function createGeometry() {
  const seed = new Float32Array(COUNT * 4);
  for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
  const { points, normals } = sampleBust(FIGURE_POINTS);
  const figure = new Float32Array(COUNT * 3);
  const figureN = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const j = (i % FIGURE_POINTS) * 3;
    for (let k = 0; k < 3; k++) {
      figure[i * 3 + k] = points[j + k] + (Math.random() - 0.5) * 0.02; // reused points must not overlap
      figureN[i * 3 + k] = normals[j + k];
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(figure, 3));
  geometry.setAttribute('figure', new BufferAttribute(figure, 3));
  geometry.setAttribute('figureN', new BufferAttribute(figureN, 3));
  geometry.setAttribute('seed', new BufferAttribute(seed, 4));
  return geometry;
}

// One small shader per scene and per transition. Resting on a page never pays for the others.
const SCENES = ['stars', 'about', 'tunnel', 'beam'];
const createMaterial = (from: string, to?: string) =>
  new ShaderMaterial({
    defines: { FROM: from, ...(to && { TO: to }) },
    uniforms: shared,
    vertexShader: particleVertex,
    fragmentShader: particleFragment,
    blending: AdditiveBlending,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });

export default function Particles() {
  const quality = useStore((s) => s.quality);
  const { gl, camera } = useThree();
  const geometry = useMemo(createGeometry, []);
  const materials = useMemo(
    () => ({
      still: SCENES.map((s) => createMaterial(s)),
      morph: SCENES.slice(1).map((s, i) => createMaterial(SCENES[i], s)),
    }),
    [],
  );
  const points = useMemo(() => {
    const p = new Points(geometry, materials.still[0]);
    p.frustumCulled = false;
    p.renderOrder = 2;
    return p;
  }, [geometry, materials]);

  useEffect(() => {
    // Compile everything up front so the first transition does not stutter.
    const all = [...materials.still, ...materials.morph];
    const warmup = new Scene();
    all.forEach((m) => warmup.add(new Points(geometry, m)));
    gl.compile(warmup, camera);
    return () => {
      geometry.dispose();
      all.forEach((m) => m.dispose());
    };
  }, [gl, camera, geometry, materials]);
  useEffect(() => geometry.setDrawRange(0, quality === 'high' ? COUNT : LOW), [geometry, quality]);

  useFrame(() => {
    const scene = shared.uScene.value;
    const near = Math.round(scene);
    points.material = Math.abs(scene - near) < 0.002 ? materials.still[near] : materials.morph[Math.floor(scene)];
  });

  return <primitive object={points} />;
}
