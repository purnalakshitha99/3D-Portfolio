import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Camera, HalfFloatType, Mesh, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderTarget, type Texture } from 'three';
import { journey } from '../lib/journey';
import { useStore } from '../lib/store';
import { frost, GLASS_LAYER } from './glass';
import { blurFragment, compositeFragment, quadVertex } from './shaders/post';
import { shared } from './uniforms';

const target = () => new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false });

function createPipeline() {
  const full = target();
  const quarter = [target(), target(), target()]; // frosted glass
  const bloomA = [target(), target()];
  const bloomB = [target(), target()];
  const blur = new ShaderMaterial({
    uniforms: { uMap: { value: null as Texture | null }, uStep: { value: new Vector2() }, uThreshold: { value: 0 } },
    vertexShader: quadVertex, fragmentShader: blurFragment, depthTest: false, depthWrite: false,
  });
  const composite = new ShaderMaterial({
    uniforms: {
      uTime: shared.uTime,
      uMap: { value: full.texture }, uBloomA: { value: bloomA[1].texture }, uBloomB: { value: bloomB[1].texture },
      uBloom: { value: 1 }, uFringe: { value: 0 }, uWarp: { value: 0 }, uFade: { value: 1 },
    },
    vertexShader: quadVertex, fragmentShader: compositeFragment, depthTest: false, depthWrite: false,
  });
  const quad = new Mesh(new PlaneGeometry(2, 2), blur);
  quad.frustumCulled = false;
  const scene = new Scene();
  scene.add(quad);
  const all = [full, ...quarter, ...bloomA, ...bloomB];
  return { full, quarter, bloomA, bloomB, blur, composite, quad, scene, camera: new Camera(), all, size: new Vector2() };
}

/** Renders scene -> blur -> glass -> bloom -> screen. Replaces the default render call. */
export default function Pipeline() {
  const high = useStore((s) => s.quality === 'high');
  const pipe = useMemo(createPipeline, []);
  useEffect(
    () => () => {
      pipe.all.forEach((t) => t.dispose());
      pipe.blur.dispose();
      pipe.composite.dispose();
      pipe.quad.geometry.dispose();
    },
    [pipe],
  );

  useFrame(({ gl, scene, camera }) => {
    const { full, quarter, bloomA, bloomB, blur, composite, quad, size } = pipe;
    gl.getDrawingBufferSize(size);
    if (full.width !== size.x || full.height !== size.y) {
      full.setSize(size.x, size.y);
      const part = (n: number): [number, number] => [Math.max(1, Math.ceil(size.x / n)), Math.max(1, Math.ceil(size.y / n))];
      quarter.concat(bloomA).forEach((t) => t.setSize(...part(4)));
      bloomB.forEach((t) => t.setSize(...part(12)));
    }
    const draw = (material: ShaderMaterial, to: WebGLRenderTarget | null) => {
      quad.material = material;
      gl.setRenderTarget(to);
      gl.render(pipe.scene, pipe.camera);
    };
    /** Horizontal then vertical blur from `source` into pair[1]. */
    const blurInto = (source: Texture, pair: WebGLRenderTarget[], spread: number, threshold: number) => {
      const u = blur.uniforms;
      u.uMap.value = source;
      u.uThreshold.value = threshold;
      u.uStep.value.set(spread / pair[0].width, 0);
      draw(blur, pair[0]);
      u.uMap.value = pair[0].texture;
      u.uThreshold.value = 0;
      u.uStep.value.set(0, spread / pair[0].height);
      draw(blur, pair[1]);
    };

    gl.autoClear = false;
    frost.uResolution.value.copy(size);
    frost.uFrost.value = high ? 1 : 0;

    camera.layers.set(0);
    gl.setRenderTarget(full);
    gl.clear();
    gl.render(scene, camera);

    // The glass is only on these pages; two rounds of blur keep single particles from showing as a grid.
    if (high && shared.uScene.value > 0.5) {
      blurInto(full.texture, quarter, 1, 0);
      blurInto(quarter[1].texture, [quarter[0], quarter[2]], 1.7, 0);
    }
    frost.uBlur.value = quarter[2].texture;
    camera.layers.set(GLASS_LAYER);
    gl.setRenderTarget(full);
    gl.render(scene, camera);
    camera.layers.set(0);

    if (high) {
      blurInto(full.texture, bloomA, 1, 1);
      blurInto(bloomA[1].texture, bloomB, 1.4, 0);
    }
    const u = composite.uniforms;
    const between = shared.uScene.value % 1;
    u.uBloom.value = high ? 0.8 + 0.12 * Math.sin(shared.uTime.value * 0.9) : 0;
    u.uFringe.value = Math.min(0.05, Math.abs(journey.velocity) * 0.018);
    u.uWarp.value = high ? Math.sin(between * Math.PI) * Math.min(1, Math.abs(journey.velocity)) * (shared.uScene.value > 2 ? 0.6 : 0.12) : 0;
    u.uFade.value = journey.fade;
    draw(composite, null);
  }, 1);
  return null;
}
