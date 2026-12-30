// WebGL renderer and shaders extracted from the supplied Black Hole Hero Section bundle.
// The standalone demo, its React runtime, and preview messaging are omitted.
import { createFrameBudget, hasLimitedGraphicsBudget, renderPixelRatio } from '../lib/render-budget';
const f = (callback) => callback;
const fv=`
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const iv=`
precision highp float;

#define MAX_STEPS 460

/**
 * Seconds before the wound-up gas pattern hands over to a fresh copy. What
 * matters is how far the gas winds in one of these, which is this times the
 * spin — so a slow disc can afford a long cycle, and a long cycle is what you
 * want: every handover costs a little contrast while the two copies overlap.
 */
#define WIND_CYCLE 46.0

varying vec2 vUv;

uniform vec2  uRes;
uniform float uTime;
uniform vec3  uCamPos;
uniform vec3  uRight;
uniform vec3  uUp;
uniform vec3  uFwd;
uniform float uTanHalf;
uniform vec2  uFocus;
uniform float uSteps;
uniform float uSkyR;
uniform float uDiskIn;
uniform float uDiskOut;
uniform float uThick;
uniform float uDensity;
uniform float uSpin;
uniform float uGrain;
uniform float uBright;
uniform float uDoppler;
uniform vec3  uHot;
uniform vec3  uMid;
uniform vec3  uCool;
uniform float uStars;
uniform float uEncode;
uniform vec2  uJitter;
uniform float uSeed;

/* --- noise ---------------------------------------------------------------- */

float hash13(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float vnoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  float n000 = hash13(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash13(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash13(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash13(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash13(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash13(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash13(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash13(i + vec3(1.0, 1.0, 1.0));
  return mix(
    mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
    mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
    f.z
  );
}

/** lod fades the finest octave out, for rays whose steps are too long to see it. */
float fbm(vec3 p, float lod) {
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    s += (i == 3 ? a * lod : a) * vnoise(p);
    p = p * 2.03 + vec3(11.3, 7.1, 3.7);
    a *= 0.5;
  }
  return s;
}

/* --- the gas -------------------------------------------------------------- */

/**
 * Density and colour of the disc at a point.
 *
 * The gas runs on Kepler orbits, so the inner rim laps the outer edge many
 * times over. Reading the turbulence in a frame that turns with the gas, at
 * each radius its own rate, is what shears the clouds into the trailing
 * spirals — nothing draws a spiral.
 */
void gasAt(vec3 p, float rd, float dt, out float dens, out vec3 tint, out float heat) {
  float rn = clamp((rd - uDiskIn) / max(0.001, uDiskOut - uDiskIn), 0.0, 1.0);

  // A thin sheet at the rim, flaring outward.
  float tk = uThick * (0.35 + 1.25 * rn);
  float v = p.y / tk;
  float sheet = exp(-v * v);

  // Detail the ray cannot resolve is detail it should not be asking for. A ray
  // running the length of the disc steps about a tenth of a unit at a time,
  // and the finest octave is finer than that — sampled once each, those cells
  // do not average out, they beat, and the arms come out combed with dashes.
  // So the last octave fades out as the step grows.
  float lod = clamp(1.0 - dt * uGrain * 14.0, 0.0, 1.0);

  float phi = atan(p.z, p.x);
  // Kepler: omega goes as r^-3/2, so every radius turns at its own rate and
  // the clouds are read in a frame that turns with them. That shear is what
  // draws the trailing spirals — nothing here draws a spiral.
  float omega = uSpin * pow(uDiskIn / rd, 1.5);
  // A third axis, so two radii turning at their own rates do not read the same
  // cloud, plus a slow creep inward so the gas falls as well as turns.
  float lr = log(rd) * 1.1 + uSpin * uTime * 0.05;

  // Left alone, that shear never stops winding: the pattern at one radius
  // slides past its neighbour for as long as the page is open, so the spiral
  // tightens without limit and within a minute it is finer than a pixel and
  // tears into moire. Real gas is spared this because turbulence keeps
  // rebuilding it. Here two copies of the disc run the same wind on clocks
  // half a cycle apart, and the picture crossfades from one to the other, each
  // handing over while the other is still young. Nothing ever winds past one
  // cycle's worth, and the crossfade lands where its layer is weightless.
  float u = uTime / WIND_CYCLE;
  float fA = fract(u);
  float fB = fract(u + 0.5);
  float w = abs(2.0 * fA - 1.0);

  float cloudsA = fbm(vec3(vec2(cos(phi + omega * fA * WIND_CYCLE),
                                sin(phi + omega * fA * WIND_CYCLE)) * (rd * uGrain), lr), lod);
  float cloudsB = fbm(vec3(vec2(cos(phi + omega * fB * WIND_CYCLE),
                                sin(phi + omega * fB * WIND_CYCLE)) * (rd * uGrain), lr + 40.0), lod);
  float clouds = mix(cloudsA, cloudsB, w);

  // Squared for the density only, so the gaps between the filaments go
  // properly dark instead of filling in as haze. The temperature below keeps
  // reading the smooth version: heat should not have hard edges.
  float filaments = clouds * clouds * 1.75;

  // Bright at the rim, gone by the outer edge, gone again just inside it.
  float inner = smoothstep(0.0, 0.07, rn);
  float outer = 1.0 - smoothstep(0.45, 1.0, rn);
  float prof = inner * outer * pow(uDiskIn / rd, 2.0);

  dens = max(0.0, filaments * 1.5 - 0.30) * sheet * prof * uDensity * 4.6;

  // Shakura–Sunyaev: T falls as r^-3/4. The colour ramp rides it.
  heat = pow(uDiskIn / rd, 0.8) * (0.72 + 0.55 * clouds);
  tint = mix(uCool, uMid, smoothstep(0.10, 0.52, heat));
  tint = mix(tint, uHot, smoothstep(0.52, 1.05, heat));
}

/* --- stars ---------------------------------------------------------------- */

/**
 * Stars are laid out on the six faces of a cube and read through whichever
 * face the ray leaves by. A grid in space would work too, until you notice
 * that a cube of space cut by the sphere of directions is a long thin sliver,
 * and every star comes out as a scratch.
 *
 * They are drawn small on purpose. The ray arrives here already bent, so this
 * sky is a lensed sky, and lensing stretches whatever it magnifies sideways.
 * A real star has no width to stretch and stays a point that merely brightens;
 * a fat blob drawn here would smear into a long arc halfway across the frame.
 * Keeping the blob near a pixel wide holds the smear to the ring around the
 * shadow, which is the one place it belongs.
 */
vec3 starField(vec3 d) {
  vec3 a = abs(d);
  vec2 uv;
  float face;
  if (a.x >= a.y && a.x >= a.z)      { uv = d.yz / a.x; face = d.x > 0.0 ? 0.0 : 1.0; }
  else if (a.y >= a.z)               { uv = d.xz / a.y; face = d.y > 0.0 ? 2.0 : 3.0; }
  else                               { uv = d.xy / a.z; face = d.z > 0.0 ? 4.0 : 5.0; }

  vec3 col = vec3(0.0);
  for (int k = 0; k < 3; k++) {
    float sc = 90.0 * pow(2.2, float(k));
    vec2 p = uv * sc;
    vec2 id = floor(p);
    vec2 f = fract(p) - 0.5;
    float h = hash13(vec3(id, face * 19.0));
    if (h > 0.965) {
      vec2 off = vec2(hash13(vec3(id, face + 11.0)), hash13(vec3(id, face + 23.0)));
      float dd = length(f - (off - 0.5) * 0.7);
      float s = smoothstep(0.055, 0.0, dd);
      float warm = hash13(vec3(id, face + 51.0));
      col += s * (0.6 + 4.5 * fract(h * 97.0))
           * mix(vec3(0.72, 0.82, 1.0), vec3(1.0, 0.88, 0.72), warm)
           / pow(2.2, float(k));
    }
  }
  // A breath of dust, so the sky is not flat black between the points.
  col += vec3(0.013, 0.017, 0.030) * fbm(d * 2.6, 1.0);
  return col;
}

/* --- march ---------------------------------------------------------------- */

void main() {
  // The ray leaves from somewhere else inside its pixel every frame, and the
  // frames are averaged. One ray per pixel cannot resolve what happens at the
  // shadow's rim: rays that skim the photon sphere land on wildly different
  // parts of the disc for a hair's difference in aim, so a single sample there
  // is a coin toss and the rim breaks into loose pixels. Ten-odd tosses per
  // pixel, gathered over time, is what settles it.
  vec2 uv = (gl_FragCoord.xy + uJitter - uFocus * uRes) / uRes.y;
  vec3 dir = normalize(uFwd + (uv.x * uRight + uv.y * uUp) * 2.0 * uTanHalf);

  vec3 pos = uCamPos;
  vec3 vel = dir;

  // Angular momentum. Conserved, so it is read once and carried.
  vec3 hv = cross(pos, vel);
  float h2 = dot(hv, hv);
  float h = sqrt(h2);
  /** Angle swept around the hole so far. dphi/ds = h/r², and h is constant. */
  float swept = 0.0;

  vec3 col = vec3(0.0);
  float transmit = 1.0;
  bool captured = false;

  // Where inside its step each ray reads the gas. Always reading the middle
  // beats the step pattern against the disc into rings — worst in the halo,
  // where lensing packs a hundred radii into a few pixels. So each pixel
  // starts somewhere else, and then walks the read on by the golden ratio at
  // every step: one fixed offset per pixel is not enough, because the steps
  // themselves shorten in a smooth pattern as the ray nears the disc and a
  // fixed offset rides that pattern instead of breaking it up.
  float jitter = fract(sin(dot(gl_FragCoord.xy + uSeed, vec2(12.9898, 78.233))) * 43758.5453);

  for (int i = 0; i < MAX_STEPS; i++) {
    if (float(i) >= uSteps) break;

    float r2 = dot(pos, pos);
    float r = sqrt(r2);

    if (r < 1.0) { captured = true; break; }          // through the horizon
    if (r > uSkyR && dot(pos, vel) > 0.0) break;      // gone, and not coming back
    if (transmit < 0.004) break;                      // nothing behind this is visible

    float dt = clamp(0.14 * (r - 1.0), 0.025, 1.1);

    // Never step more than half the way to the disc plane while the disc is
    // still in radial reach, or a grazing ray tunnels clean through it.
    if (r < uDiskOut * 1.25) {
      float rn = clamp((r - uDiskIn) / max(0.001, uDiskOut - uDiskIn), 0.0, 1.0);
      float tk = uThick * (0.35 + 1.25 * rn);
      dt = min(dt, max(tk * 0.38, abs(pos.y) * 0.5));
    }

    swept += h * dt / r2;

    // How much the deeper images are worth. A ray that skims the photon sphere
    // wraps the hole again and again, and each wrap paints another, tighter
    // copy of the disc against the shadow. Those copies are real, and they are
    // faint: every extra turn costs a factor of about e^2pi. Given full
    // brightness they instead pile into a hairline ring which no single ray
    // per pixel can resolve — past the photon sphere the arrival angle swings
    // wildly between neighbouring pixels, so the ring comes out as a broken
    // string of sparks that crawl as the gas turns. Charging each turn its
    // proper cost puts it back in its place: a soft rim, not a dotted circle.
    // Half a turn is free, which leaves the halo — that one only bends.
    float deep = exp(-1.3 * max(0.0, swept - 4.6));

    jitter = fract(jitter + 0.6180339887);
    vec3 mid = pos + vel * (dt * jitter);
    float rd = length(mid.xz);

    if (rd > uDiskIn && rd < uDiskOut && abs(mid.y) < uThick * 5.0) {
      float dens;
      float heat;
      vec3 tint;
      gasAt(mid, rd, dt, dens, tint, heat);

      if (dens > 0.001) {
        // Beaming. The gas orbits at sqrt(M/r) with M = 1/2, so 0.41c at the
        // rim. g folds in the boost and the climb out of the well; flux goes
        // as g³, and uDoppler dials that exponent down to nothing.
        vec3 tang = normalize(cross(vec3(0.0, 1.0, 0.0), vec3(mid.x, 0.0, mid.z)));
        float beta = min(0.85, sqrt(0.5 / max(rd, 1.5)));
        float gam = inversesqrt(max(1e-4, 1.0 - beta * beta));
        vec3 toObs = -normalize(vel);
        float g = 1.0 / (gam * (1.0 - beta * dot(tang, toObs)));
        g *= sqrt(max(0.05, 1.0 - 1.0 / rd));
        float boost = pow(max(g, 0.02), 3.0 * uDoppler);

        // Coming at you it also runs blue, going away it runs red.
        vec3 shift = mix(
          vec3(1.0),
          g > 1.0 ? vec3(0.86, 0.94, 1.14) : vec3(1.15, 0.82, 0.62),
          clamp(abs(g - 1.0) * 1.6, 0.0, 1.0) * uDoppler
        );

        float emit = uBright * (0.26 + 2.0 * heat * heat);
        col += tint * shift * (emit * boost * dens * transmit * dt * deep);
        transmit *= exp(-dens * 0.30 * dt);
      }
    }

    // u'' + u = 3M u², in Cartesian form.
    vec3 acc = -1.5 * h2 * pos / (r2 * r2 * r);
    vel += acc * dt;
    pos += vel * dt;
  }

  if (!captured && uStars > 0.001) {
    // Lensing stretches an image sideways, and a star's flux does not grow to
    // fill it: a magnified point stays as bright, it does not become a bright
    // streak. The stretch is the ratio of the angle the ray left at to the
    // angle it ended up travelling at, both measured off the line to the hole,
    // and dividing the light by it puts the flux back where it belongs. Long
    // arcs then fade as they lengthen instead of scratching across the frame.
    vec3 toHole = normalize(-uCamPos);
    float sI = length(cross(normalize(dir), toHole));
    float sS = length(cross(normalize(vel), toHole));
    float stretch = clamp(sI / max(1e-3, sS), 1.0, 40.0);
    col += starField(normalize(vel)) * uStars * transmit / stretch;
  }

  if (uEncode > 0.5) col = col / (1.0 + col);
  gl_FragColor = vec4(col, 1.0);
}
`;

const cv=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uCur;
uniform sampler2D uPrev;
uniform float uAlpha;

void main() {
  vec3 c = texture2D(uCur, vUv).rgb;
  vec3 p = texture2D(uPrev, vUv).rgb;
  gl_FragColor = vec4(mix(p, c, uAlpha), 1.0);
}
`;

const sv=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform float uDecode;
uniform float uPack;
uniform float uThreshold;

void main() {
  vec3 s = texture2D(uTex, vUv + uTexel * vec2(-1.0, -1.0)).rgb
         + texture2D(uTex, vUv + uTexel * vec2( 1.0, -1.0)).rgb
         + texture2D(uTex, vUv + uTexel * vec2(-1.0,  1.0)).rgb
         + texture2D(uTex, vUv + uTexel * vec2( 1.0,  1.0)).rgb;
  s *= 0.25;
  if (uDecode > 0.5) s = s / max(vec3(0.002), 1.0 - s);
  float l = max(s.r, max(s.g, s.b));
  s *= max(0.0, l - uThreshold) / max(0.0001, l);
  gl_FragColor = vec4(s * uPack, 1.0);
}
`;

const ov=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uStep;

void main() {
  vec3 s = texture2D(uTex, vUv).rgb * 0.2270270;
  s += (texture2D(uTex, vUv + uStep * 1.3846154).rgb
      + texture2D(uTex, vUv - uStep * 1.3846154).rgb) * 0.3162162;
  s += (texture2D(uTex, vUv + uStep * 3.2307692).rgb
      + texture2D(uTex, vUv - uStep * 3.2307692).rgb) * 0.0702702;
  gl_FragColor = vec4(s, 1.0);
}
`;

const rv=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform vec2  uRes;
uniform float uDecode;
uniform float uPack;
uniform float uGlow;
uniform float uExposure;
uniform float uVignette;
uniform float uScrimDir;
uniform float uScrimAmt;
uniform float uSeed;

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec3 scene = texture2D(uScene, vUv).rgb;
  if (uDecode > 0.5) scene = scene / max(vec3(0.002), 1.0 - scene);
  vec3 bloom = texture2D(uBloom, vUv).rgb / uPack;

  vec3 c = scene + bloom * uGlow;
  c = aces(c * uExposure);
  c = pow(max(c, 0.0), vec3(0.4545));

  // Corners down.
  vec2 d = vUv - 0.5;
  c *= 1.0 - uVignette * dot(d, d) * 1.9;

  // The edge the copy sits on: heavy at the edge, off quickly, so the middle
  // of the frame keeps its contrast instead of going grey.
  if (uScrimDir > 0.5) {
    float x = uScrimDir < 1.5 ? vUv.x
            : uScrimDir < 2.5 ? 1.0 - vUv.x
            : uScrimDir < 3.5 ? 1.0 - vUv.y
            : vUv.y;
    c *= 1.0 - uScrimAmt * pow(1.0 - clamp(x, 0.0, 1.0), 2.4);
  }

  // A grain of dither. Without it these long dark ramps band into rings.
  float n = fract(sin(dot(gl_FragCoord.xy + uSeed, vec2(12.9898, 78.233))) * 43758.5453);
  c += (n - 0.5) / 255.0;

  gl_FragColor = vec4(c, 1.0);
}
`;

const bn=Math.PI/180;function Qc(M){const U=M.trim().replace("#",""),L=U.length===3?U[0]+U[0]+U[1]+U[1]+U[2]+U[2]:U.slice(0,6),v=parseInt(L,16);return[(v>>16&255)/255,(v>>8&255)/255,(v&255)/255].map(B=>B<=.04045?B/12.92:Math.pow((B+.055)/1.055,2.4))}f(Qc,"hexToLinear");
export function mountBlackHole(Y, V, options) {
  const limited = hasLimitedGraphicsBudget();
  const shouldDraw = createFrameBudget(limited ? 30 : 60);
  const D = { get current() { return options(); } };
const r=typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,_={alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance",preserveDrawingBuffer:!1},o=V.getContext("webgl2",_)||V.getContext("webgl",_);
  function z(X){Y.dataset.webgl=X,V.style.display="none"}if(f(z,"giveUp"),!o){z("unsupported");return}const G=o.getExtension("WEBGL_debug_renderer_info"),P=G?String(o.getParameter(G.UNMASKED_RENDERER_WEBGL)||""):"",Q=/swiftshader|llvmpipe|softpipe|software|microsoft basic/i.test(P),$t=typeof WebGL2RenderingContext<"u"&&o instanceof WebGL2RenderingContext;
  function ot(X,R){const dt=o.createShader(X);
  return dt?(o.shaderSource(dt,R),o.compileShader(dt),o.getShaderParameter(dt,o.COMPILE_STATUS)?dt:(console.error("blackhole: shader failed —",o.getShaderInfoLog(dt)||"no log (context lost?)"),o.deleteShader(dt),null)):null}f(ot,"compile");
  function cl(X){const R=ot(o.VERTEX_SHADER,fv),dt=ot(o.FRAGMENT_SHADER,X);if(!R||!dt)return null;
  const vt=o.createProgram();if(!vt)return null;if(o.attachShader(vt,R),o.attachShader(vt,dt),o.bindAttribLocation(vt,0,"aPos"),o.linkProgram(vt),o.deleteShader(R),o.deleteShader(dt),!o.getProgramParameter(vt,o.LINK_STATUS))return console.error(o.getProgramInfoLog(vt)),null;
  const Xt={},el=o.getProgramParameter(vt,o.ACTIVE_UNIFORMS);for(let al=0;al<el;al++){const Dt=o.getActiveUniform(vt,al);Dt&&(Xt[Dt.name]=o.getUniformLocation(vt,Dt.name))}return{program:vt,u:Xt}}f(cl,"link");
  let xl=!0,ie=o.UNSIGNED_BYTE,Ie=o.RGBA;if($t){const X=o;X.getExtension("EXT_color_buffer_half_float")||X.getExtension("EXT_color_buffer_float")?(ie=X.HALF_FLOAT,Ie=X.RGBA16F):xl=!1}else{const X=o.getExtension("OES_texture_half_float"),R=o.getExtension("EXT_color_buffer_half_float");X&&R?ie=X.HALF_FLOAT_OES:xl=!1}xl||(ie=o.UNSIGNED_BYTE,Ie=o.RGBA);
  const Ma=$t||!!o.getExtension("OES_texture_half_float_linear")||!xl?o.LINEAR:o.NEAREST,En=xl?1:.12;
  function ta(X,R){const dt=o.createTexture(),vt=o.createFramebuffer();if(!dt||!vt)return null;o.bindTexture(o.TEXTURE_2D,dt),o.texImage2D(o.TEXTURE_2D,0,Ie,X,R,0,o.RGBA,ie,null),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,Ma),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,Ma),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.bindFramebuffer(o.FRAMEBUFFER,vt),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,dt,0);
  const Xt=o.checkFramebufferStatus(o.FRAMEBUFFER);
  return o.bindFramebuffer(o.FRAMEBUFFER,null),Xt!==o.FRAMEBUFFER_COMPLETE?(o.deleteTexture(dt),o.deleteFramebuffer(vt),null):{fb:vt,tex:dt,w:X,h:R}}f(ta,"makeTarget");
  let Lt=null,Fl=null,gl=null,$l=null,At=null,Da=null,Cl=null,ce=null,Pl=null,Pt=null,bt=null,sl=0,Ut=0,la=0,du=0,vu=0;
  function ea(){return Lt=cl(iv),Fl=cl(cv),gl=cl(sv),$l=cl(ov),At=cl(rv),!Lt||!Fl||!gl||!$l||!At?!1:(Da=o.createBuffer(),o.bindBuffer(o.ARRAY_BUFFER,Da),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),o.STATIC_DRAW),o.enableVertexAttribArray(0),o.vertexAttribPointer(0,2,o.FLOAT,!1,0,0),o.disable(o.DEPTH_TEST),o.disable(o.BLEND),!0)}f(ea,"build");
  function aa(){for(const X of[Cl,ce,Pl,Pt,bt])X&&(o.deleteTexture(X.tex),o.deleteFramebuffer(X.fb));Cl=null,ce=null,Pl=null,Pt=null,bt=null,sl=0}f(aa,"dropTargets");
  function jl(){const X=Y.getBoundingClientRect(),R=renderPixelRatio(X.width,X.height,Q||limited?1:Math.min(1.5,D.current.maxDpr),Q||limited?480000:1250000),dt=Math.max(1,Math.round(X.width)),vt=Math.max(1,Math.round(X.height)),Xt=Q?.34:Math.min(1,Math.max(.4,D.current.resolution)),el=Math.max(2,Math.round(dt*R)),al=Math.max(2,Math.round(vt*R)),Dt=Math.max(2,Math.round(el*Xt)),It=Math.max(2,Math.round(al*Xt));if(el===Ut&&al===la&&Dt===du&&It===vu)return;Ut=el,la=al,du=Dt,vu=It,V.width=el,V.height=al,V.style.width=dt+"px",V.style.height=vt+"px",aa(),Cl=ta(Dt,It),ce=ta(Dt,It),Pl=ta(Dt,It);
  const Sl=Math.max(2,Dt>>2),bl=Math.max(2,It>>2);Pt=ta(Sl,bl),bt=ta(Sl,bl)}f(jl,"resize");
  let De=r?6:0,Ul=0,za=!0,Ra=!0,ze=0;
  function se(X,R){o.useProgram(X.program),o.bindFramebuffer(o.FRAMEBUFFER,R?R.fb:null),o.viewport(0,0,R?R.w:Ut,R?R.h:la)}f(se,"pass");
  function Ql(){o.drawArrays(o.TRIANGLES,0,3)}f(Ql,"draw");
  function Re(X,R){o.activeTexture(o.TEXTURE0+R),o.bindTexture(o.TEXTURE_2D,X)}f(Re,"bind");
  const mu=[[.5,.333],[.25,.667],[.75,.111],[.125,.444],[.625,.778],[.375,.222],[.875,.556],[.0625,.889]];
  function yu(X){if(!Lt||!Fl||!gl||!$l||!At||!Cl||!ce||!Pl||!Pt||!bt)return;
  const R=D.current,dt=(R.azimuth+R.orbitSpeed*X)*bn,vt=Math.max(-88,Math.min(88,R.elevation))*bn,Xt=Math.max(2.2,R.distance),el=Math.cos(vt),al=Xt*el*Math.cos(dt),Dt=Xt*Math.sin(vt),It=Xt*el*Math.sin(dt),Sl=-al/Xt,bl=-Dt/Xt,gt=-It/Xt;
  let oe=gt,re=0,ol=-Sl;
  const Il=Math.hypot(oe,re,ol)||1;oe/=Il,re/=Il,ol/=Il;
  let pn=re*gt-ol*bl,Su=ol*Sl-oe*gt,bu=oe*bl-re*Sl;
  const Oe=Math.cos(R.roll*bn),Ll=Math.sin(R.roll*bn),Oa=oe*Oe+pn*Ll,Vl=re*Oe+Su*Ll,Tu=ol*Oe+bu*Ll,_n=-oe*Ll+pn*Oe,xe=-re*Ll+Su*Oe,Eu=-ol*Ll+bu*Oe,fa=Qc(R.hotColor),Au=Qc(R.midColor),xa=Qc(R.coolColor),ul=Math.max(R.diskInner+.5,R.diskOuter);se(Lt,Cl);
  const ft=Lt.u;o.uniform2f(ft.uRes,Cl.w,Cl.h),o.uniform1f(ft.uTime,X),o.uniform3f(ft.uCamPos,al,Dt,It),o.uniform3f(ft.uRight,Oa,Vl,Tu),o.uniform3f(ft.uUp,_n,xe,Eu),o.uniform3f(ft.uFwd,Sl,bl,gt),o.uniform1f(ft.uTanHalf,Math.tan(Math.max(8,Math.min(110,R.fov))*.5*bn)),o.uniform2f(ft.uFocus,R.focus[0],1-R.focus[1]),o.uniform1f(ft.uSteps,Q?130:Math.max(60,Math.min(460,Math.round(R.steps)))),o.uniform1f(ft.uSkyR,Math.max(Xt*1.35,ul*2.4)),o.uniform1f(ft.uDiskIn,Math.max(1.05,R.diskInner)),o.uniform1f(ft.uDiskOut,ul),o.uniform1f(ft.uThick,Math.max(.02,R.diskThickness)),o.uniform1f(ft.uDensity,Math.max(0,R.diskDensity)),o.uniform1f(ft.uSpin,R.spinSpeed*6.2831853),o.uniform1f(ft.uGrain,Math.max(.02,R.grain)),o.uniform1f(ft.uBright,Math.max(0,R.brightness)),o.uniform1f(ft.uDoppler,Math.max(0,Math.min(1,R.doppler))),o.uniform3f(ft.uHot,fa[0],fa[1],fa[2]),o.uniform3f(ft.uMid,Au[0],Au[1],Au[2]),o.uniform3f(ft.uCool,xa[0],xa[1],xa[2]),o.uniform1f(ft.uStars,Math.max(0,R.starBrightness)),o.uniform1f(ft.uEncode,xl?0:1);
  const Mn=mu[sl%mu.length];o.uniform2f(ft.uJitter,Mn[0]-.5,Mn[1]-.5),o.uniform1f(ft.uSeed,sl%64*17.13),Ql();
  const Ua=sl===0?1:.14;se(Fl,Pl),Re(Cl.tex,0),Re(ce.tex,1),o.uniform1i(Fl.u.uCur,0),o.uniform1i(Fl.u.uPrev,1),o.uniform1f(Fl.u.uAlpha,Ua),Ql();
  const ia=Pl,Na=ce;ce=Pl,Pl=Na,sl++,se(gl,Pt),Re(ia.tex,0),o.uniform1i(gl.u.uTex,0),o.uniform2f(gl.u.uTexel,1/ia.w,1/ia.h),o.uniform1f(gl.u.uDecode,xl?0:1),o.uniform1f(gl.u.uPack,En),o.uniform1f(gl.u.uThreshold,.85),Ql();
  const Ha=f((rl,ca,Dn,pu)=>{se($l,ca),Re(rl.tex,0),o.uniform1i($l.u.uTex,0),o.uniform2f($l.u.uStep,Dn/ca.w,pu/ca.h),Ql()},"blurStep");Ha(Pt,bt,1,0),Ha(bt,Pt,0,1),Ha(Pt,bt,2.6,0),Ha(bt,Pt,0,2.6),se(At,null),Re(ia.tex,0),Re(Pt.tex,1),o.uniform1i(At.u.uScene,0),o.uniform1i(At.u.uBloom,1),o.uniform2f(At.u.uRes,Ut,la),o.uniform1f(At.u.uDecode,xl?0:1),o.uniform1f(At.u.uPack,En),o.uniform1f(At.u.uGlow,Math.max(0,R.glow)*.26),o.uniform1f(At.u.uExposure,Math.max(.05,R.exposure)),o.uniform1f(At.u.uVignette,Math.max(0,Math.min(1,R.vignette))),o.uniform1f(At.u.uScrimDir,R.scrim==="left"?1:R.scrim==="right"?2:R.scrim==="top"?3:R.scrim==="bottom"?4:0),o.uniform1f(At.u.uScrimAmt,Math.max(0,Math.min(1,R.scrimStrength))),o.uniform1f(At.u.uSeed,X*60%1e3),Ql()}f(yu,"render");
  function ua(X){for(let R=0;R<X;R++)yu(De)}f(ua,"settle");
  function na(X){if(!za)return;if(ze=requestAnimationFrame(na),!Ra||document.hidden){Ul=0;return}if(!shouldDraw(X))return;const R=Ul?Math.min(.05,(X-Ul)/1e3):0;Ul=X,!D.current.paused&&!r&&(De+=R),yu(De)}if(f(na,"tick"),!ea()){z("build-failed");return}jl(),ua(r?16:1),r||(ze=requestAnimationFrame(na));
  const gu=new ResizeObserver(()=>{jl(),(r||D.current.paused)&&ua(16)});gu.observe(Y);
  const An=new IntersectionObserver(X=>{var R;Ra=((R=X[0])==null?void 0:R.isIntersecting)??!0},{threshold:0});An.observe(Y);
  const Zl=f(()=>{Ul=0},"onVisibility"),Nt=f(X=>{X.preventDefault(),za=!1,cancelAnimationFrame(ze),V.style.display="none"},"onLost"),Vt=f(()=>{if(Ut=la=du=vu=0,!ea()){z("lost");return}V.style.display="",Y.dataset.webgl="",jl(),za=!0,Ul=0,ua(r?16:1),r||(ze=requestAnimationFrame(na))},"onRestored");
  return document.addEventListener("visibilitychange",Zl),V.addEventListener("webglcontextlost",Nt),V.addEventListener("webglcontextrestored",Vt),()=>{za=!1,cancelAnimationFrame(ze),gu.disconnect(),An.disconnect(),document.removeEventListener("visibilitychange",Zl),V.removeEventListener("webglcontextlost",Nt),V.removeEventListener("webglcontextrestored",Vt),aa(),Da&&o.deleteBuffer(Da);for(const X of[Lt,Fl,gl,$l,At])X&&o.deleteProgram(X.program)}
}
