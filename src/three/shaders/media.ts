// Project picture floating in the dark: sharp in the middle, melting into light at the edges.
export const mediaVertex = /* glsl */ `
varying vec2 vUv; uniform float uTime;
void main(){
  vUv = uv; vec3 p = position;
  p.z += .10 * sin(p.x * .8 + uTime * .7) + .06 * sin(p.y * 1.4 - uTime * .9);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}
`;

export const mediaFragment = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uMap; uniform vec2 uMedia, uQuad;
uniform float uOpacity, uDistance, uGhost, uHover;
vec3 soft(vec2 q, float lod){
  vec2 o = exp2(lod) / vec2(1024., 640.) * .75;
  vec3 c = textureLod(uMap, q, lod).rgb * 2.;
  c += textureLod(uMap, q + o, lod).rgb + textureLod(uMap, q - o, lod).rgb;
  c += textureLod(uMap, q + o * vec2(1., -1.), lod).rgb + textureLod(uMap, q + o * vec2(-1., 1.), lod).rgb;
  return c / 6.;
}
void main(){
  vec2 p = (vUv - .5) * uQuad;                 // world units
  vec2 over = max(abs(p) - uMedia * .5, 0.);   // how far outside the picture
  float d = length(over);
  float rim = min(uMedia.x * .5 - abs(p.x), uMedia.y * .5 - abs(p.y));
  float lod = clamp(uDistance * 3.2 + uGhost * 2.2 + smoothstep(.22, -.02, rim) * 3. + min(d * 3., 2.), 0., 6.);
  vec3 c = soft(clamp(p / uMedia + .5, .012, .988), lod);
  float reach = min((uQuad.x - uMedia.x), (uQuad.y - uMedia.y)) * .5;
  float halo = pow(1. - smoothstep(0., reach, d), 2.) * .55;
  float a = mix(halo, 1., smoothstep(-.03, .14, rim));
  a *= mix(1., smoothstep(0., .9, rim), max(uGhost, min(1., uDistance)));
  float grey = dot(c, vec3(.3, .55, .15));
  c = mix(c, vec3(.13, .27, .72) * (.25 + grey * 1.25), clamp(uDistance * .75 + uGhost * .8, 0., .85));
  c *= 1. + uHover * .16;
  gl_FragColor = vec4(c, a * uOpacity);
}
`;
