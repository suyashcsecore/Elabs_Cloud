// Shaders from the supplied ASCII Fluid Field reference.
export const vertex = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const fragmentHeader = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 o;
`;

export const copy = `${fragmentHeader}
uniform sampler2D uTexture;
void main() { o = texture(uTexture, vUv); }`;

export const blur = `${fragmentHeader}
uniform sampler2D uTexture;
uniform vec2 uDelta;
void main() {
  vec4 c = texture(uTexture, vUv) * 0.1633;
  vec2 d = uDelta;
  c += (texture(uTexture, vUv - d) + texture(uTexture, vUv + d)) * 0.1531; d += uDelta;
  c += (texture(uTexture, vUv - d) + texture(uTexture, vUv + d)) * 0.12245; d += uDelta;
  c += (texture(uTexture, vUv - d) + texture(uTexture, vUv + d)) * 0.0918; d += uDelta;
  c += (texture(uTexture, vUv - d) + texture(uTexture, vUv + d)) * 0.051;
  o = c;
}`;

export const paint = `${fragmentHeader}
uniform sampler2D uLow, uPrev;
uniform vec2 uTexel;
uniform vec4 uFrom, uTo; // xy: pixels, z: radius, w: weight
uniform float uPush;
uniform vec3 uFade; // velocity, weight 1, weight 2
uniform vec2 uVel;
vec2 segment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return vec2(length(pa - ba * h), h);
}
void main() {
  vec2 s = segment(gl_FragCoord.xy, uFrom.xy, uTo.xy);
  vec2 rw = mix(uFrom.zw, uTo.zw, s.y);
  float d = (1.0 - smoothstep(-0.01, max(rw.x, 1e-4), s.x)) * step(1e-4, rw.x);
  vec2 push = (0.5 - texture(uLow, vUv).xy) * uPush;
  vec4 data = texture(uPrev, vUv + push * uTexel);
  data.xy -= 0.5;
  vec4 delta = (uFade.xxyz - 1.0) * data;
  delta += vec4(uVel * d, rw.yy * d);
  delta.zw = sign(delta.zw) * max(vec2(0.004), abs(delta.zw));
  data += delta;
  data.xy += 0.5;
  o = clamp(data, 0.0, 1.0);
}`;

export const text = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform vec2 uCell;
uniform float uTime;
uniform sampler2D uPaint;
uniform sampler2D uLow;
uniform sampler2D uAtlas;
uniform float uCount;
uniform vec3 uC0;
uniform vec3 uC1;
uniform vec3 uC2;
out vec4 outColor;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
  return v;
}

void main() {
  // The grid starts at the top left, like text.
  vec2 fc = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 cell = floor(fc / uCell);
  vec2 local = fract(fc / uCell);
  vec2 centre = (cell + 0.5) * uCell / uRes;
  vec2 uv = vec2(centre.x, 1.0 - centre.y);

  // How much trail is here, from the sharp paint; its flow, from the blurred copy so it reads as soft bands.
  vec4 paint = texture(uPaint, uv);
  float weight = (paint.z + paint.w) * 0.5;
  float reveal = smoothstep(0.003, 0.05, weight);
  if (reveal < 0.02) discard;
  vec4 low = texture(uLow, uv);
  vec2 flow = (0.5 - low.xy) * 2.0 * (low.z + low.w) * 0.5;
  float age = clamp(low.z - low.w, 0.0, 1.0);

  vec2 q = (centre - flow * vec2(0.08, -0.08)) * vec2(uRes.x / uRes.y, 1.0) * 2.6;
  float light = fbm(q + vec2(uTime * 0.04, -uTime * 0.03) + age * 0.8 + fbm(q * 1.4 - uTime * 0.02));
  light = smoothstep(0.2, 0.85, light);

  float tick = floor(uTime * 1.5 + hash(cell) * 7.0);
  float jitter = hash(cell + tick * 17.31) - 0.5;
  float blank = step(hash(cell * 1.7 + tick * 3.13), 0.22);
  float level = clamp(light * 0.8 + reveal * 0.35 + jitter * 0.3, 0.0, 0.999);
  float glyph = texture(uAtlas, vec2((floor(level * uCount) + local.x) / uCount, local.y)).a;

  // The faint colour in the dim cells, the middle one next, the dense one where it's brightest.
  vec3 ink = mix(uC0, uC1, smoothstep(0.2, 0.6, level));
  ink = mix(ink, uC2, smoothstep(0.65, 0.95, level));
  float a = glyph * (1.0 - blank) * reveal * (0.25 + 0.55 * light);
  outColor = vec4(ink * a, a);
}
`;
