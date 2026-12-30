import { Mesh, PlaneGeometry, ShaderMaterial, Vector2, type Texture } from 'three';
import { glassFragment, glassVertex } from './shaders/glass';
import { shared } from './uniforms';

/** Panels render on their own layer, after the scene behind them has been blurred. */
export const GLASS_LAYER = 1;

/** Filled in by Pipeline.tsx. */
export const frost = {
  uBlur: { value: null as Texture | null },
  uResolution: { value: new Vector2(1, 1) },
  uFrost: { value: 1 },
};

const geometry = new PlaneGeometry(1, 1, 28, 1);

interface GlassOptions {
  width: number;
  height: number;
  /** Bend radius. Large values are nearly flat. */
  radius: number;
  text: Texture;
  cut?: number;
}

export type GlassPanel = Mesh<PlaneGeometry, ShaderMaterial>;

export function createGlassPanel({ width, height, radius, text, cut = 0.13 }: GlassOptions): GlassPanel {
  const material = new ShaderMaterial({
    uniforms: {
      ...frost,
      uTime: shared.uTime,
      uText: { value: text },
      uSize: { value: new Vector2(width, height) },
      uRadius: { value: radius },
      uCut: { value: cut },
      uOpacity: { value: 0 },
      uHover: { value: 0 },
    },
    vertexShader: glassVertex,
    fragmentShader: glassFragment,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new Mesh(geometry, material);
  mesh.layers.set(GLASS_LAYER);
  mesh.frustumCulled = false;
  return mesh;
}

export function updateGlass(panel: GlassPanel, opacity: number, hovered: boolean, dt: number) {
  const { uOpacity, uHover } = panel.material.uniforms;
  uOpacity.value = opacity;
  uHover.value += ((hovered ? 1 : 0) - uHover.value) * (1 - Math.exp(-dt * 9));
  panel.visible = opacity > 0.01;
}

export function disposeGlass(panel: GlassPanel) {
  panel.material.uniforms.uText.value.dispose();
  panel.material.dispose();
}
