// A bent pane of frosted glass: cut corners, thin glowing edge, blurred scene behind it.
export const glassVertex = /* glsl */ `
varying vec2 vUv; varying float vFacing;
uniform vec2 uSize; uniform float uRadius;
void main(){
  vUv = uv;
  float a = position.x * uSize.x / uRadius;
  vec3 p = vec3(sin(a) * uRadius, position.y * uSize.y, (cos(a) - 1.) * uRadius);
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  vec3 n = normalize(normalMatrix * vec3(sin(a), 0., cos(a)));
  vFacing = dot(n, normalize(-mv.xyz));
  gl_Position = projectionMatrix * mv;
}
`;

export const glassFragment = /* glsl */ `
varying vec2 vUv; varying float vFacing;
uniform sampler2D uText, uBlur;
uniform vec2 uSize, uResolution;
uniform float uOpacity, uHover, uCut, uFrost, uTime;
void main(){
  vec2 half_ = uSize * .5, p = (vUv - .5) * uSize;
  float pad = .02;
  float box = max(abs(p.x) - half_.x, abs(p.y) - half_.y) + pad;
  vec2 dir = vec2(-.7071, .7071);
  float cut = abs(dot(p, dir)) - (dot(vec2(-half_.x, half_.y), dir) - (uCut + pad) * .7071);
  float d = max(box, cut), px = fwidth(d);
  float inside = smoothstep(px, -px, d);

  vec3 behind = texture2D(uBlur, gl_FragCoord.xy / uResolution).rgb;
  vec3 tint = mix(vec3(.018, .062, .19), vec3(.035, .115, .30), vUv.y);
  vec3 c = mix(tint * 1.25, behind * .82 + tint * .62, uFrost);
  float centre = exp(-dot(p / half_, p / half_) * 1.6);
  c += vec3(.10, .32, .95) * uHover * (.18 + .62 * centre);
  c += vec3(.08, .24, .62) * exp(d * 9.) * (.22 + .5 * uHover);        // inner edge glow
  float line = 1. - smoothstep(px * .6, px * 1.9, abs(d + px));
  c += vec3(.10, .34, .72) * line * (.55 + .35 * vUv.y + .6 * uHover);  // thin border

  float text = texture2D(uText, vUv).r;
  c = mix(c, vec3(.86, .93, 1.), text * (.92 + .08 * uHover));
  float alpha = inside * uOpacity * mix(.86, .97, uFrost) * smoothstep(-.05, .45, vFacing);
  gl_FragColor = vec4(c, alpha);
}
`;
