export const quadVertex = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }
`;

// 9-tap gaussian. uThreshold keeps only bright light, which feeds the bloom.
export const blurFragment = /* glsl */ `
varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uStep; uniform float uThreshold;
vec3 tap(vec2 o){ return max(texture2D(uMap, vUv + o).rgb - vec3(.22, .34, .66) * uThreshold, 0.); }
void main(){
  vec3 c = tap(vec2(0.)) * .227;
  c += (tap(uStep * 1.385) + tap(-uStep * 1.385)) * .316;
  c += (tap(uStep * 3.231) + tap(-uStep * 3.231)) * .0703;
  gl_FragColor = vec4(c, 1.);
}
`;

// Bloom, colour fringing at speed, a liquid wobble between scenes, vignette and fine grain.
export const compositeFragment = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uMap, uBloomA, uBloomB;
uniform float uBloom, uFringe, uWarp, uFade, uTime;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 uv = vUv, m = uv - .5;
  uv += uWarp * .02 * vec2(sin(uv.y * 9. + uTime * 2.) + sin(uv.y * 23. - uTime), cos(uv.x * 11. + uTime * 1.6));
  vec2 o = m * dot(m, m) * uFringe + m * uFringe * .12;
  vec3 c = vec3(texture2D(uMap, uv + o).r, texture2D(uMap, uv).g, texture2D(uMap, uv - o).b);
  c += (texture2D(uBloomA, uv).rgb * .45 + texture2D(uBloomB, uv).rgb * .7) * uBloom;
  c *= 1. - .22 * smoothstep(.25, .85, length(m));
  c += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * .018;
  gl_FragColor = vec4(mix(vec3(.008, .035, .09), c, uFade), 1.);
}
`;
