// One GPU particle system. Each scene is a function that returns a position; the vertex
// shader blends between two of them, so changing route morphs the same particles.
export const particleVertex = /* glsl */ `
attribute vec4 seed;    // four random numbers
attribute vec3 figure;  // point on the bust
attribute vec3 figureN; // its surface normal
uniform float uTime, uScene, uTravel, uOrbit, uAspect, uHeight, uWide;
uniform vec2 uPointer, uPan;
varying vec3 vColor; varying float vAlpha;

float size = 1., lit = 0.;
float rnd(float x){ return fract(sin(x * 91.17) * 4373.13); }
float softplus(float x){ return log(1. + exp(x * 1.5)) / 1.5; }
mat2 rot(float a){ float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }

// HOME: starfield
vec3 stars(){
  vec3 p = (seed.xyz - .5) * vec3(36., 19., 22.);
  p += .5 * sin(uTime * .22 + seed.yzx * 20.);
  float w = rnd(seed.w * 57. + seed.x);
  bool big = w > .992;
  size = big ? 2.6 : .7; lit = big ? .75 : (w > .78 ? .42 : .10);
  return p;
}

// ABOUT: a figure drawn by rim light, on a curved horizon of waves
vec3 about(){
  if (seed.w < .5) {
    float breathe = 1. + .006 * sin(uTime * 1.1);
    vec3 p = figure * breathe, n = figureN;
    p += n * (.012 * sin(uTime * .9 + seed.x * 40.) + (seed.y > .96 ? seed.z * .22 : 0.));
    p.xz = rot(uOrbit) * p.xz; n.xz = rot(uOrbit) * n.xz;
    p = p * 1.92 + vec3(0., 1.72, 0.);
    vec3 v = normalize(vec3(cameraPosition.x, cameraPosition.y, cameraPosition.z) - p);
    float facing = dot(n, v);
    float rim = pow(1. - clamp(facing, 0., 1.), 3.2);
    // the key light follows the camera slowly, so edges light up one after another
    vec3 key = normalize(vec3(sin(uTime * .16 + 1.2) * .9 + uPointer.x * .5, .55, .25));
    float diffuse = max(0., dot(n, key));
    float front = .5 + .5 * cos(uOrbit); // the face is lit, the back is only an outline
    lit = .025 + rim * (.36 + 1.15 * diffuse) + diffuse * diffuse * .46 * front;
    lit *= smoothstep(-.12, .08, facing) * smoothstep(-3.5, -2.5, figure.y);
    size = .72 + .3 * lit;
    return p;
  }
  if (seed.w < .95) {
    float r = 2.6 + 21. * pow(seed.x, .8), a = seed.y * 6.2832;
    vec2 q = vec2(cos(a), sin(a)) * r;
    float drift = uTime * .22;
    float h = .62 * sin(q.x * .32 + drift) + .5 * sin(q.y * .44 - drift * .8 + q.x * .2) + .22 * sin(q.x * .9 + q.y * .7 + drift * 1.6);
    float crest = smoothstep(.15, 1.15, h);
    vec3 p = vec3(q.x, -3.35 + h * (.55 + r * .028) - r * r * .0022, q.y);
    p.y += (seed.z - .5) * .16;
    p.xz = rot(uOrbit) * p.xz;
    float glint = step(.93, rnd(seed.x + seed.z));
    lit = (.13 + .72 * crest * crest + glint * (.25 + crest * .6)) * smoothstep(-32., -10., p.z);
    size = .8 + glint * .5;
    return p;
  }
  return stars();
}

// WORK: a grid tunnel that streams towards the camera
vec3 tunnel(){
  float z = seed.x * 72.; vec3 p;
  float X = (floor(seed.y * 6.) - 2.5) * 5.2, Y = (floor(seed.z * 5.) - 2.) * 4.2;
  float slab = floor(seed.x * 9.) * 8.;
  if (seed.w < .36) p = vec3(X, Y, z);
  else if (seed.w < .5) p = vec3((seed.y - .5) * 32., Y, slab);
  else if (seed.w < .74) p = vec3(X, (seed.z - .5) * 20., slab);
  else p = vec3((seed.y - .5) * 34., (seed.z - .5) * 20., z);
  p.xy -= uPan * .55;
  p.z = mod(p.z + uTravel * 9. + uTime * .3, 72.) - 62.;
  float e = rnd(seed.x + seed.y);
  lit = (e > .9 ? .8 : .17) * smoothstep(-62., -18., p.z);
  size = e > .988 ? 2.2 : .75;
  return p;
}

// CONTACT: threads of light that flow along the floor and rise as a beam
vec3 beam(){
  if (seed.z > .97) return stars();
  float id = floor(seed.x * 110.), r = rnd(id), a = rnd(id + 7.) * 6.2832;
  float q = mix(-13., 17., fract(seed.y - uTime * (.012 + .022 * rnd(id + 3.))));
  float R = .16 + r * 1.05 + softplus(q) * (1.1 + .25 * r), up = softplus(-q);
  a += .05 * up + .05 * sin(uTime * .3 + r * 9.);
  vec3 p = vec3(cos(a) * R, -3.0 + up + .03 * sin(R * 1.3 - uTime * .6) * smoothstep(2., 7., R), sin(a) * R - 1.5);
  p.xz += (seed.zw - .5) * .008 * R;
  float spark = step(.86, fract(seed.w * 7. + uTime * .16));
  float pulse = pow(.5 + .5 * sin(q * .7 + uTime * 1.1 + r * 4.), 4.);
  lit = .40 + .5 * spark + .34 * pulse;
  lit *= 1. - smoothstep(9., 17., q);
  size = .72 + .45 * spark;
  return p;
}

void main(){
  // FROM and TO are set per material in Particles.tsx, so only the visible scenes are computed.
  vec3 p = FROM();
#ifdef TO
  float f = fract(uScene), s0 = size, l0 = lit;
  vec3 q = TO();
  float m = smoothstep(seed.z * .35, .65 + seed.z * .35, f), arc = sin(m * 3.1416);
  p = mix(p, q, m) + arc * 1.5 * vec3(sin(seed.x * 40. + p.y), cos(seed.y * 40. + p.x), sin(seed.w * 40.));
  size = mix(s0, size, m); lit = mix(l0, lit, m) * (1. - .35 * arc);
#endif
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  // the pointer gently parts the particles
  vec2 nd = gl_Position.xy / gl_Position.w - uPointer; nd.x *= uAspect;
  vec2 dir = normalize(nd + 1e-4); dir.x /= uAspect;
  gl_Position.xy += dir * exp(-dot(nd, nd) * 26.) * .035 * uWide * gl_Position.w;

  gl_PointSize = clamp(uHeight * .0288 * size / max(.6, -mv.z), 1.2, uHeight * .016);
  lit *= .78 + .22 * sin(uTime * 1.8 + seed.x * 90.);
  vColor = mix(vec3(.07, .22, .92), vec3(.52, .86, 1.), smoothstep(.2, 1., lit));
  vAlpha = lit * smoothstep(.4, 3., -mv.z);
}
`;

export const particleFragment = /* glsl */ `
varying vec3 vColor; varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - .5);
  gl_FragColor = vec4(vColor, vAlpha * smoothstep(.5, .12, d));
}
`;
