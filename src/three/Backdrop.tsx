import { useEffect, useMemo } from 'react';
import { ShaderMaterial } from 'three';
import { site } from '../content/site';
import { backdropFragment, backdropVertex } from './shaders/backdrop';
import { createWordmark } from './textures/wordmark';
import { shared } from './uniforms';

export default function Backdrop() {
  // Built by hand: a <shaderMaterial uniforms> prop would copy the shared uniforms and freeze them.
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: { ...shared, uWordmark: { value: createWordmark(site.wordmark) } },
        vertexShader: backdropVertex,
        fragmentShader: backdropFragment,
        depthTest: false,
        depthWrite: false,
      }),
    [],
  );
  useEffect(
    () => () => {
      material.uniforms.uWordmark.value.dispose();
      material.dispose();
    },
    [material],
  );
  return (
    <mesh frustumCulled={false} renderOrder={-10} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}
