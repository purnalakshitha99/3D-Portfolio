// Midnight-blue space, drifting teal light, and light rays pouring through the wordmark.
export const backdropVertex = /* glsl */ `
varying vec2 vPos;
void main(){ vPos = position.xy; gl_Position = vec4(position.xy, 0., 1.); }
`;

export const backdropFragment = /* glsl */ `
varying vec2 vPos;
uniform float uTime, uScene, uAspect, uWide, uOrbit;
uniform vec2 uPointer;
uniform sampler2D uWordmark;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + 1.), f.x), f.y);
}
float ink(vec2 p){
  vec2 q = p * vec2(.5, 2.) + .5;
  if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return 0.;
  return textureLod(uWordmark, q, 0.).r;
}
void main(){
  vec2 p = vPos; p.x *= uAspect;
  float home = 1. - smoothstep(.3, .95, uScene);
  float about = 1. - min(1., abs(uScene - 1.));

  // #071d42 in the centre to #020917 at the edges, lifted slightly behind the light
  float d = length((p - vec2(0., .18)) * vec2(.72, 1.));
  vec3 c = mix(vec3(.045, .142, .375), vec3(.013, .056, .158), smoothstep(.05, 1.55, d));
  // darker floor below the horizon
  float floorLine = smoothstep(.12, -.75, vPos.y);
  c *= 1. - floorLine * mix(.36, .58, home);
  // cyan glow that wanders around the figure
  vec2 g = vec2(sin(uOrbit + uTime*.06) * 1.1 * uAspect, -.15 + .2*sin(uTime*.11));
  float teal = exp(-1.1 * dot(p - g, p - g)) * (.55 + .45*noise(p*1.4 + uTime*.05));
  c += vec3(.0, .085, .088) * teal * (.45 + 1.1*about);

  if (home > .001) {
    float grow = 1. + uScene * uScene * 4.;
    float w = mix(.95, .60, uWide) * uAspect * grow;
    vec2 q = (p - vec2(0., .1)) / w;
    float pulse = .92 + .08 * sin(uTime * .9);
    vec2 L = vec2(sin(uTime*.3)*.28 + uPointer.x*.42, -.02 + uPointer.y*.1);
    float sum = 0., decay = 1., jitter = hash(gl_FragCoord.xy + fract(uTime)) * .9;
    for (int i = 0; i < 32; i++) {
      float k = (float(i) + jitter) / 32.;
      vec2 s = mix(q, L, k * .58);
      float shade = noise(s * vec2(5., 7.) + vec2(uTime*.2, -uTime*.14));
      sum += ink(s) * (.4 + 1.3*shade*shade) * decay;
      decay *= .94;
    }
    sum /= 15.2;
    float near = exp(-1.7 * length(q - L));
    c += vec3(.13, .24, .72) * sum * (.42 + 1.25*near) * home * pulse;
    float core = ink(q) * (.4 + .8*noise(q*6. + uTime*.22));
    c += vec3(.18, .34, .86) * core * (.26 + .6*near) * home * pulse;
    // wide haze around the letters
    c += vec3(.05, .13, .42) * exp(-3.2 * dot(q*vec2(.9, 2.6), q*vec2(.9, 2.6))) * home * pulse * .8;
  }
  gl_FragColor = vec4(c, 1.);
}
`;
