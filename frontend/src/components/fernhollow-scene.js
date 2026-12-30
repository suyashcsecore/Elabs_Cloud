// Scene and shaders from the supplied Fernhollow project.
import {
  ACESFilmicToneMapping as pm, AdditiveBlending as Ul, BufferAttribute as rn,
  BufferGeometry as ri, CanvasTexture as of, CatmullRomCurve3 as Ab,
  Clock as Xb, Color as ie, DirectionalLight as zb, Euler as Ia,
  Float32BufferAttribute as Pi, FogExp2 as bm, HemisphereLight as Ob,
  MathUtils as Ks, Mesh as za, MeshStandardMaterial as Nb, NormalBlending as ar,
  PerspectiveCamera as Yi, Points as hp, PointsMaterial as Ox, Quaternion as As,
  Scene as db, ShaderMaterial as jn, Sprite as Mb, SpriteMaterial as Dx,
  SRGBColorSpace as Bn, Vector2 as Jt, Vector3 as J, WebGLRenderer as zw,
} from 'three';
import { createFrameBudget, hasLimitedGraphicsBudget, renderPixelRatio } from '../lib/render-budget';

import { EffectComposer as Vw } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass as Xw } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass as tM } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass as yo } from 'three/addons/postprocessing/UnrealBloomPass.js';

function ff(o,t){const i=document.createElement("canvas");i.width=o,i.height=t;const s=i.getContext("2d");if(!s)throw new Error("Could not initialize 2D canvas context");return[i,s]}

function _s(o,t,i,s,l,c,h=!1){o.save(),o.rotate(t);const d=o.createRadialGradient(0,-i*.2,2,0,-i*.55,i);d.addColorStop(0,l),d.addColorStop(.65,c),d.addColorStop(1,"rgba(255,255,255,0)"),o.fillStyle=d,o.beginPath(),o.moveTo(0,0),h?(o.bezierCurveTo(-s,-i*.35,-s*.9,-i*.9,-s*.16,-i),o.lineTo(0,-i*.88),o.lineTo(s*.16,-i),o.bezierCurveTo(s*.9,-i*.9,s,-i*.35,0,0)):(o.bezierCurveTo(-s,-i*.3,-s*.85,-i*.85,0,-i),o.bezierCurveTo(s*.85,-i*.85,s,-i*.3,0,0)),o.fill(),o.strokeStyle="rgba(255, 250, 240, 0.22)",o.lineWidth=1.2,o.beginPath(),o.moveTo(0,-4),o.lineTo(0,-i*.72),o.stroke(),o.restore()}

function Ss(o,t,i,s){const l=o.createRadialGradient(0,0,0,0,0,s*2.4);l.addColorStop(0,i),l.addColorStop(.5,"rgba(255, 224, 150, 0.35)"),l.addColorStop(1,"rgba(0, 0, 0, 0)"),o.fillStyle=l,o.beginPath(),o.arc(0,0,s*2.4,0,Math.PI*2),o.fill(),o.fillStyle=t,o.beginPath(),o.arc(0,0,s,0,Math.PI*2),o.fill(),o.strokeStyle="rgba(255, 242, 200, 0.65)",o.lineWidth=1;for(let c=0;c<10;c++){const h=c/10*Math.PI*2+.2,d=s*1.65;o.beginPath(),o.moveTo(0,0),o.lineTo(Math.cos(h)*d,Math.sin(h)*d),o.stroke(),o.fillStyle="#fff3cf",o.beginPath(),o.arc(Math.cos(h)*d,Math.sin(h)*d,1.8,0,Math.PI*2),o.fill()}}

function Ww(o=4){const[l,c]=ff(1024,512);c.clearRect(0,0,l.width,l.height),[m=>{for(let p=0;p<8;p++)_s(m,p/8*Math.PI*2,98,28,"rgba(255, 248, 232, 0.96)","rgba(236, 222, 198, 0.85)",!0);Ss(m,"#f4c76b","rgba(255, 215, 130, 0.75)",12)},m=>{for(let p=0;p<6;p++)_s(m,p/6*Math.PI*2+.1,105,22,"rgba(255, 252, 244, 0.98)","rgba(216, 226, 236, 0.82)");Ss(m,"#ffe89e","rgba(255, 238, 178, 0.8)",9)},m=>{for(let p=0;p<5;p++)_s(m,p/5*Math.PI*2,96,50,"rgba(246, 174, 166, 0.94)","rgba(202, 106, 122, 0.85)",!0);Ss(m,"#2d1522","rgba(255, 196, 165, 0.55)",14)},m=>{for(let p=0;p<12;p++)_s(m,p/12*Math.PI*2,98,15,"rgba(238, 222, 252, 0.94)","rgba(176, 152, 224, 0.82)");Ss(m,"#f2d085","rgba(235, 200, 255, 0.7)",11)},m=>{for(let p=0;p<5;p++)_s(m,p/5*Math.PI*2+.25,90,36,"rgba(225, 246, 234, 0.95)","rgba(148, 206, 188, 0.82)");Ss(m,"#f8e6b4","rgba(196, 245, 222, 0.7)",10)},m=>{for(let p=0;p<5;p++)_s(m,p/5*Math.PI*2,94,42,"rgba(255, 240, 196, 0.96)","rgba(235, 186, 106, 0.86)",!0);Ss(m,"#fff6db","rgba(255, 212, 118, 0.85)",11)},m=>{for(let p=0;p<10;p++)_s(m,p/10*Math.PI*2,102,18,"rgba(252, 247, 238, 0.96)","rgba(224, 214, 202, 0.78)");Ss(m,"#d89b52","rgba(255, 224, 168, 0.72)",12)},m=>{for(let p=0;p<5;p++){const _=p<2?84:96;_s(m,p/5*Math.PI*2+.4,_,38,"rgba(248, 225, 240, 0.92)","rgba(156, 118, 188, 0.85)")}Ss(m,"#f5d98a","rgba(236, 195, 255, 0.68)",10)}].forEach((m,p)=>{const _=p%4,v=Math.floor(p/4),g=_*256+256*.5,x=v*256+256*.5;c.save(),c.translate(g,x),m(c),c.restore()});const d=new of(l);return d.colorSpace=Bn,d.anisotropy=o,d.needsUpdate=!0,d}

function qw(o=4){const[l,c]=ff(512,512);c.clearRect(0,0,l.width,l.height),c.save(),c.translate(128,236),c.strokeStyle="rgba(72, 118, 86, 0.9)",c.lineWidth=3,c.beginPath(),c.moveTo(0,0),c.quadraticCurveTo(8,-100,0,-210),c.stroke();for(let p=0;p<13;p++){const _=p/12,v=-20-_*175,g=Math.sin(_*Math.PI*.9+.15)*62;for(const x of[-1,1]){c.save(),c.translate(_*2,v),c.rotate(x*1.12);const T=c.createLinearGradient(0,0,0,-g);T.addColorStop(0,"rgba(54, 96, 68, 0.95)"),T.addColorStop(.75,"rgba(98, 152, 112, 0.85)"),T.addColorStop(1,"rgba(130, 178, 138, 0.0)"),c.fillStyle=T,c.beginPath(),c.moveTo(0,0),c.quadraticCurveTo(-8*x,-g*.45,0,-g),c.quadraticCurveTo(8*x,-g*.45,0,0),c.fill(),c.restore()}}c.restore(),c.save(),c.translate(384,236);const h=[{angle:-.28,len:185,curve:-26,w:10},{angle:-.04,len:210,curve:14,w:12},{angle:.22,len:170,curve:32,w:9}];for(const p of h){c.save(),c.rotate(p.angle);const _=c.createLinearGradient(0,0,0,-p.len);_.addColorStop(0,"rgba(38, 74, 54, 0.96)"),_.addColorStop(.65,"rgba(84, 134, 98, 0.86)"),_.addColorStop(1,"rgba(168, 206, 156, 0.25)"),c.fillStyle=_,c.beginPath(),c.moveTo(-p.w,0),c.quadraticCurveTo(p.curve-p.w*.4,-p.len*.5,p.curve,-p.len),c.quadraticCurveTo(p.curve+p.w*.4,-p.len*.5,p.w,0),c.fill(),c.restore()}c.restore(),c.save(),c.translate(128,476);const d=c.createLinearGradient(0,0,0,-185);d.addColorStop(0,"rgba(42, 82, 62, 0.96)"),d.addColorStop(.6,"rgba(78, 128, 96, 0.88)"),d.addColorStop(1,"rgba(138, 184, 142, 0.55)"),c.fillStyle=d,c.beginPath(),c.moveTo(0,0),c.bezierCurveTo(-78,-45,-72,-138,0,-188),c.bezierCurveTo(72,-138,78,-45,0,0),c.fill(),c.strokeStyle="rgba(176, 212, 174, 0.35)",c.lineWidth=2,c.beginPath(),c.moveTo(0,0),c.lineTo(0,-172),c.stroke(),c.restore(),c.save(),c.translate(384,486),c.strokeStyle="rgba(86, 128, 98, 0.85)",c.lineWidth=2.4,c.beginPath(),c.moveTo(0,0),c.quadraticCurveTo(-14,-95,6,-190),c.stroke();for(let p=0;p<6;p++){const _=(p+1)/7,v=-14*Math.sin(_*Math.PI)+_*6,g=-_*190,x=p%2===0?-1:1,T=v+x*24,D=g-14;c.beginPath(),c.moveTo(v,g),c.lineTo(T,D),c.stroke();const M=c.createRadialGradient(T,D,1,T,D,10);M.addColorStop(0,"rgba(235, 244, 218, 0.95)"),M.addColorStop(1,"rgba(128, 178, 146, 0)"),c.fillStyle=M,c.beginPath(),c.arc(T,D,10,0,Math.PI*2),c.fill()}c.restore();const m=new of(l);return m.colorSpace=Bn,m.anisotropy=o,m.needsUpdate=!0,m}

function Yw(){const[o,t]=ff(256,512);t.clearRect(0,0,256,512);const i=t.createLinearGradient(0,0,0,512);i.addColorStop(0,"rgba(195, 212, 240, 0)"),i.addColorStop(.22,"rgba(210, 224, 245, 0.18)"),i.addColorStop(.55,"rgba(245, 236, 214, 0.11)"),i.addColorStop(1,"rgba(245, 236, 214, 0)"),t.save(),t.fillStyle=i,t.beginPath(),t.moveTo(96,0),t.lineTo(160,0),t.lineTo(246,512),t.lineTo(10,512),t.closePath(),t.fill(),t.globalCompositeOperation="destination-in";const s=t.createRadialGradient(128,256,12,128,256,130);s.addColorStop(0,"rgba(255,255,255,1)"),s.addColorStop(.65,"rgba(255,255,255,0.45)"),s.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=s,t.fillRect(0,0,256,512),t.restore();const l=new of(o);return l.colorSpace=Bn,l.needsUpdate=!0,l}

function Zw(){const[o,t]=ff(64,64),i=t.createRadialGradient(32,32,0,32,32,32);i.addColorStop(0,"rgba(255, 248, 230, 1)"),i.addColorStop(.32,"rgba(245, 235, 208, 0.65)"),i.addColorStop(.7,"rgba(190, 212, 235, 0.16)"),i.addColorStop(1,"rgba(0, 0, 0, 0)"),t.fillStyle=i,t.fillRect(0,0,64,64);const s=new of(o);return s.colorSpace=Bn,s.needsUpdate=!0,s}

const KS=`
  attribute float aScale;
  attribute float aAtlasIndex;
  attribute float aSeed;
  attribute float aRotation;
  attribute vec3 aColorTint;
  attribute vec3 aDisperseDir;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uViewport;
  uniform vec2 uMouse;
  uniform float uMouseActive;
  uniform float uHover;
  uniform float uIsLeaf;
  uniform vec2 uAtlasGrid;

  varying vec2 vTileOffset;
  varying vec2 vAtlasGrid;
  varying float vRotation;
  varying vec3 vTint;
  varying float vAlpha;
  varying float vCursorGlow;
  varying float vDepth;
  varying float vHover;

  void main() {
    vAtlasGrid = uAtlasGrid;
    vHover = uHover;

    // Tile UV lookup
    float col = mod(aAtlasIndex, uAtlasGrid.x);
    float row = floor(aAtlasIndex / uAtlasGrid.x);
    vTileOffset = vec2(col / uAtlasGrid.x, 1.0 - (row + 1.0) / uAtlasGrid.y);

    // Gentle nocturnal breeze sway
    vec3 pos = position;
    float swayPhase = uTime * (0.75 + 0.35 * aSeed) + pos.x * 0.22 + pos.z * 0.18;
    float swayAmp = mix(0.14, 0.24, uIsLeaf);
    pos.x += sin(swayPhase) * swayAmp;
    pos.y += cos(swayPhase * 0.85) * swayAmp * 0.35;

    // Hover transition: disperse outward and float upward into glowing particles
    float disperseAmt = uHover * (0.85 + 0.6 * aSeed);
    pos += aDisperseDir * (disperseAmt * 7.5);
    pos.y += uHover * (1.2 + 2.8 * aSeed + sin(uTime * 1.4 + aSeed * 12.0) * 0.35);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(0.001, -mvPosition.z);
    vDepth = dist;

    // Distance-based bloom & leaf growth:
    // Flowers bloom from small buds to full blossoms as they approach the camera.
    // Leaves grow in further back to build deep nocturnal botanical layering.
    float bloomCurve;
    if (uIsLeaf > 0.5) {
      float growIn = smoothstep(105.0, 28.0, dist);
      float closeFade = smoothstep(4.5, 14.0, dist);
      bloomCurve = mix(0.22, 1.0, growIn) * closeFade;
    } else {
      float bloomOpen = smoothstep(82.0, 13.5, dist);
      float nearFade = smoothstep(1.2, 4.2, dist);
      bloomCurve = mix(0.12, 1.0, bloomOpen) * nearFade;
    }

    float farFade = 1.0 - smoothstep(78.0, 118.0, dist);
    vAlpha = bloomCurve * farFade;

    vec4 clipPos = projectionMatrix * mvPosition;

    // Mouse screen-space repulsion & cursor proximity glow
    float aspect = max(0.5, uViewport.x / max(1.0, uViewport.y));
    vec2 ndc = clipPos.xy / max(0.0001, clipPos.w);
    vec2 diff = ndc - uMouse;
    diff.x *= aspect;
    float screenDist = length(diff);

    float repelRadius = 0.44;
    float repelFalloff = smoothstep(repelRadius, 0.0, screenDist) * uMouseActive;
    // Strongest push close by, softened slightly when in front of camera
    float nearBoost = smoothstep(45.0, 4.0, dist);
    vec2 pushDir = screenDist > 0.0001 ? normalize(diff) : vec2(0.0, 1.0);
    pushDir.x /= aspect;

    // Push in clip space proportionally to w so the screen-space displacement feels physical
    clipPos.xy += pushDir * (repelFalloff * 0.24 * (0.45 + 0.55 * nearBoost)) * clipPos.w;

    vCursorGlow = repelFalloff * (0.4 + 0.6 * nearBoost);
    vRotation = aRotation + sin(swayPhase * 0.6) * 0.14 + repelFalloff * 0.35 * (aSeed - 0.5);
    vTint = aColorTint;

    // Point size scales with perspective, bloom state, and shrinks subtly into glowing sparks on hover
    float baseSize = aScale * mix(0.32, 1.0, bloomCurve);
    float hoverParticleScale = mix(1.0, 0.28 + 0.18 * aSeed, uHover);
    float perspectiveSize = (baseSize * hoverParticleScale * uViewport.y * 0.42) / dist;
    gl_PointSize = clamp(perspectiveSize * uPixelRatio, 1.0, 210.0 * uPixelRatio);

    gl_Position = clipPos;
  }
`,QS=`
  uniform sampler2D uMap;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uIsLeaf;

  varying vec2 vTileOffset;
  varying vec2 vAtlasGrid;
  varying float vRotation;
  varying vec3 vTint;
  varying float vAlpha;
  varying float vCursorGlow;
  varying float vDepth;
  varying float vHover;

  void main() {
    if (vAlpha <= 0.01) discard;

    // Rotate gl_PointCoord around center (0.5, 0.5)
    vec2 centered = gl_PointCoord - vec2(0.5);
    float c = cos(vRotation);
    float s = sin(vRotation);
    vec2 rotUv = vec2(
      centered.x * c - centered.y * s,
      centered.x * s + centered.y * c
    ) + vec2(0.5);

    if (rotUv.x < 0.0 || rotUv.x > 1.0 || rotUv.y < 0.0 || rotUv.y > 1.0) {
      discard;
    }

    vec2 tileUv = vTileOffset + rotUv / vAtlasGrid;
    vec4 tex = texture2D(uMap, tileUv);

    // Floating glowing particle shape for hover transition
    float radialDist = length(centered) * 2.0;
    float sparkAlpha = smoothstep(1.0, 0.05, radialDist);
    sparkAlpha = pow(sparkAlpha, 1.75);

    float finalAlpha = mix(tex.a, sparkAlpha, vHover) * vAlpha;
    if (finalAlpha < 0.02) discard;

    vec3 botanicalColor = tex.rgb * vTint;

    // Nocturnal self-luminescence stronger on blossoms than leaves
    float baseGlow = uIsLeaf > 0.5 ? 0.68 : 1.08;
    botanicalColor *= baseGlow;

    // Cursor proximity glow (warm cream-gold bioluminescence)
    vec3 cursorHighlight = vec3(1.0, 0.94, 0.78);
    botanicalColor = mix(botanicalColor, botanicalColor + cursorHighlight * 0.72, vCursorGlow);

    // Hover transition morphs flowers into warm floating glowing particles
    vec3 particleColor = mix(vTint * 1.45, vec3(0.98, 0.93, 0.80), 0.55);
    vec3 col = mix(botanicalColor, particleColor, vHover);

    // Exponential squared depth fog matching the night valley sky
    float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
    col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(col, finalAlpha);
  }
`,Kw={uniforms:{tDiffuse:{value:null},uTime:{value:0},uSpeed:{value:0},uHover:{value:0},uResolution:{value:new Jt(1,1)}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uSpeed;
    uniform float uHover;
    uniform vec2 uResolution;
    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec2 center = vUv - 0.5;
      float aspect = uResolution.x / max(1.0, uResolution.y);
      vec2 aspectCenter = vec2(center.x * aspect, center.y);
      float radial = length(aspectCenter);

      // Subtle split-RGB chromatic dispersion outward + slight speed boost
      float splitAmount = (0.0018 + clamp(uSpeed, 0.0, 1.0) * 0.0032 + uHover * 0.0014) * radial;
      vec2 offset = normalize(center + vec2(0.0001)) * splitAmount;

      float r = texture2D(tDiffuse, vUv + offset).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - offset).b;
      vec3 color = vec3(r, g, b);

      // Fine animated split-RGB organic grain
      float nR = hash12(vUv * uResolution + vec2(uTime * 37.0, 13.0)) - 0.5;
      float nG = hash12(vUv * uResolution + vec2(uTime * 41.0, 29.0)) - 0.5;
      float nB = hash12(vUv * uResolution + vec2(uTime * 47.0, 53.0)) - 0.5;
      color += vec3(nR, nG, nB) * 0.028;

      // Vignette that tightens dynamically as you scroll/move faster
      float vignetteInner = mix(0.46, 0.24, clamp(uSpeed, 0.0, 1.0));
      float vignetteOuter = mix(1.08, 0.84, clamp(uSpeed, 0.0, 1.0));
      float vig = smoothstep(vignetteOuter, vignetteInner, radial);
      color *= mix(0.28, 1.0, vig);

      gl_FragColor = vec4(color, 1.0);
    }
  `};

const Fc=new J,xp=new J,JS=new J,Bc=new J(0,1,0),jS=new J,Rl=new J,$S=new As,tx=new Ia(0,0,0,"YXZ");function Jw(){var o;try{const i=document.createElement("canvas").getContext("webgl2");if(!i)return!0;const s=i.getExtension("WEBGL_debug_renderer_info"),l=s?s.UNMASKED_RENDERER_WEBGL:i.RENDERER,c=String(i.getParameter(l));return(o=i.getExtension("WEBGL_lose_context"))==null||o.loseContext(),/SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(c)}catch{return!1}}function Mp(o){let t=o%2147483647;return t<=0&&(t+=2147483646),()=>(t=t*16807%2147483647,(t-1)/2147483646)}export class FernhollowScene{constructor(t,i,s,l){var p;this.composer=null,this.bloomPass=null,this.postPass=null,this.lightRays=[],this.geometries=[],this.textures=[],this.materials=[],this.frameId=0,this.disposed=!1,this.loadedFired=!1,this.introFired=!1,this.introElapsed=0,this.scrollProgress=.04,this.scrollVelocity=0,this.targetScrollDelta=0,this.hoverTarget=0,this.hoverCurrent=0,this.mouseTarget=new Jt(0,0),this.mouseCurrent=new Jt(0,0),this.mouseActiveTarget=0,this.mouseActiveCurrent=0,this.lastTouchY=null,this.clock=new Xb,this.handleResize=()=>{if(this.disposed)return;const _=Math.max(1,this.container.clientWidth||window.innerWidth),v=Math.max(1,this.container.clientHeight||window.innerHeight),g=renderPixelRatio(_,v,this.isSoftwareGl||this.limited?1:1.5,this.limited?600000:1300000);this.camera.aspect=_/v,this.camera.updateProjectionMatrix(),this.renderer.setPixelRatio(g),this.renderer.setSize(_,v),this.flowerMaterial.uniforms.uViewport.value.set(_,v),this.flowerMaterial.uniforms.uPixelRatio.value=g,this.leafMaterial.uniforms.uViewport.value.set(_,v),this.leafMaterial.uniforms.uPixelRatio.value=g,this.composer&&(this.composer.setPixelRatio(g),this.composer.setSize(_,v)),this.bloomPass&&this.bloomPass.resolution.set(_,v),this.postPass&&this.postPass.uniforms.uResolution.value.set(_*g,v*g)},this.handlePointerMove=_=>{const v=_.clientX/Math.max(1,window.innerWidth)*2-1,g=-(_.clientY/Math.max(1,window.innerHeight))*2+1;this.mouseTarget.set(v,g),this.mouseActiveTarget=1},this.handlePointerLeave=()=>{this.mouseActiveTarget=0},this.handleWheel=_=>{if(!this.prefersReducedMotion)this.targetScrollDelta+=_.deltaY*18e-6},this.handleTouchStart=_=>{_.touches.length>0&&(this.lastTouchY=_.touches[0].clientY)},this.handleTouchMove=_=>{if(_.touches.length===0||this.lastTouchY===null)return;const v=_.touches[0].clientY,g=this.lastTouchY-v;this.lastTouchY=v;if(!this.prefersReducedMotion)this.targetScrollDelta+=g*18e-6*20},this.handleTouchEnd=()=>{this.lastTouchY=null},this.container=t,this.onLoaded=i,this.onIntroDone=s,this.isSoftwareGl=Jw(),this.limited=hasLimitedGraphicsBudget(),this.visible=true,this.prefersReducedMotion=((p=window.matchMedia)==null?void 0:p.call(window,"(prefers-reduced-motion: reduce)").matches)??!1;const c=Math.max(1,this.container.clientWidth||window.innerWidth),h=Math.max(1,this.container.clientHeight||window.innerHeight);this.scene=new db;const d=new ie(197640);this.scene.background=d;const m=.0175;if(this.scene.fog=new bm(d.getHex(),m),this.camera=new Yi(56,c/h,.25,190),this.renderer=new zw({antialias:!this.isSoftwareGl,powerPreference:"high-performance",alpha:!1}),this.renderer.outputColorSpace=Bn,this.renderer.toneMapping=pm,this.renderer.toneMappingExposure=1.12,this.renderer.setPixelRatio(renderPixelRatio(c,h,this.isSoftwareGl||this.limited?1:1.5,this.limited?600000:1300000)),this.renderer.setSize(c,h),this.renderer.domElement.addEventListener("webglcontextlost",_=>{_.preventDefault(),l==null||l(!0)}),this.renderer.domElement.addEventListener("webglcontextrestored",()=>{l==null||l(!1)}),this.container.appendChild(this.renderer.domElement),this.curve=this.buildCameraSpline(),this.setupLightingAndTerrain(),this.populateBotanicalValley(c,h,d,m),this.populateLightRays(),this.populateDustMotes(),this.isSoftwareGl)this.renderer.compile(this.scene,this.camera);else{const _=new Vw(this.renderer);_.setPixelRatio(this.renderer.getPixelRatio()),_.setSize(c,h);const v=new Xw(this.scene,this.camera);_.addPass(v);const g=new yo(new Jt(c,h),.58,.52,.26);_.addPass(g);const x=new tM(Kw);x.uniforms.uResolution.value.set(c*this.renderer.getPixelRatio(),h*this.renderer.getPixelRatio()),_.addPass(x),this.composer=_,this.bloomPass=g,this.postPass=x}this.isSoftwareGl||this.renderer.compile(this.scene,this.camera),this.bindEvents(),this.updateCameraTransform(.016,0),this.startLoop()}

  buildCameraSpline(){const t=[];for(let l=0;l<14;l++){const c=l/14*Math.PI*2,d=72+(Math.sin(c*3)*14+Math.cos(c*2)*8),m=Math.cos(c)*d,p=Math.sin(c)*d,_=3.2+Math.sin(c*2+.5)*1.45+Math.cos(c*4)*.6;t.push(new J(m,_,p))}return new Ab(t,!0,"catmullrom",.5)}

  setupLightingAndTerrain(){const t=new Ob(2635348,395275,.75);this.scene.add(t);const i=new zb(13490674,.65);i.position.set(24,48,-18),this.scene.add(i);const s=220,l=22,c=46,h=[],d=[];for(let g=0;g<=s;g++){const x=g%s/s,T=this.curve.getPointAt(x),D=this.curve.getTangentAt(x).normalize(),M=new J().crossVectors(D,Bc).normalize();for(let E=0;E<=l;E++){const N=E/l*2-1,z=N*c,U=T.x+M.x*z,I=T.z+M.z*z,O=Math.pow(Math.abs(N),1.85)*11.5,y=Math.sin(U*.14)*Math.cos(I*.14)*.9,w=T.y-2.65+O+y;h.push(U,w,I)}}const m=l+1;for(let g=0;g<s;g++)for(let x=0;x<l;x++){const T=g*m+x,D=(g+1)*m+x,M=(g+1)*m+(x+1),E=g*m+(x+1);d.push(T,D,E,D,M,E)}const p=new ri;p.setAttribute("position",new Pi(h,3)),p.setIndex(d),p.computeVertexNormals(),this.geometries.push(p);const _=new Nb({color:395531,roughness:.94,metalness:.04});this.materials.push(_);const v=new za(p,_);this.scene.add(v)}

  sampleValleyPoint(t,i,s,l){const c=this.curve.getPointAt(t),h=this.curve.getTangentAt(t).normalize(),d=new J().crossVectors(h,Bc).normalize(),m=s()<.5?-1:1,p=l+Math.pow(s(),.9)*(i-l),_=m*p,v=_/46,g=Math.pow(Math.abs(v),1.85)*11.5,x=c.x+d.x*_+(s()-.5)*2.2,T=c.z+d.z*_+(s()-.5)*2.2,D=Math.sin(x*.14)*Math.cos(T*.14)*.9,M=c.y-2.35+g+D+s()*1.15;return new J(x,M,T)}

  populateBotanicalValley(t,i,s,l){const c=Math.min(8,this.renderer.capabilities.getMaxAnisotropy()),h=Ww(c),d=qw(c);this.textures.push(h,d);const m=Mp(42071),p=[new ie(16248800),new ie(16769436),new ie(15119806),new ie(13286386),new ie(12380376),new ie(16108464)],_=[new ie(3826762),new ie(5012572),new ie(3034692),new ie(5997145)],v=14500,g=new Float32Array(v*3),x=new Float32Array(v),T=new Float32Array(v),D=new Float32Array(v),M=new Float32Array(v),E=new Float32Array(v*3),N=new Float32Array(v*3);for(let Z=0;Z<v;Z++){const q=m(),G=this.sampleValleyPoint(q,42,m,1.35);g[Z*3]=G.x,g[Z*3+1]=G.y,g[Z*3+2]=G.z,x[Z]=.72+Math.pow(m(),1.4)*1.45,T[Z]=Math.floor(m()*8),D[Z]=m(),M[Z]=(m()-.5)*Math.PI*2;const lt=p[Math.floor(m()*p.length)],$=.78+m()*.42;E[Z*3]=lt.r*$,E[Z*3+1]=lt.g*$,E[Z*3+2]=lt.b*$;const ut=m()*Math.PI*2,xt=(m()-.25)*Math.PI*.6;N[Z*3]=Math.cos(ut)*Math.cos(xt),N[Z*3+1]=Math.abs(Math.sin(xt))+.35,N[Z*3+2]=Math.sin(ut)*Math.cos(xt)}const z=new ri;z.setAttribute("position",new rn(g,3)),z.setAttribute("aScale",new rn(x,1)),z.setAttribute("aAtlasIndex",new rn(T,1)),z.setAttribute("aSeed",new rn(D,1)),z.setAttribute("aRotation",new rn(M,1)),z.setAttribute("aColorTint",new rn(E,3)),z.setAttribute("aDisperseDir",new rn(N,3)),this.geometries.push(z),this.flowerMaterial=new jn({uniforms:{uMap:{value:h},uTime:{value:0},uPixelRatio:{value:this.renderer.getPixelRatio()},uViewport:{value:new Jt(t,i)},uMouse:{value:new Jt(0,0)},uMouseActive:{value:0},uHover:{value:0},uIsLeaf:{value:0},uAtlasGrid:{value:new Jt(4,2)},uFogColor:{value:s},uFogDensity:{value:l}},vertexShader:KS,fragmentShader:QS,transparent:!0,depthWrite:!1,blending:ar}),this.materials.push(this.flowerMaterial);const U=new hp(z,this.flowerMaterial);U.frustumCulled=!1,U.renderOrder=2,this.scene.add(U);const I=10500,O=new Float32Array(I*3),y=new Float32Array(I),w=new Float32Array(I),et=new Float32Array(I),X=new Float32Array(I),W=new Float32Array(I*3),at=new Float32Array(I*3);for(let Z=0;Z<I;Z++){const q=m(),G=this.sampleValleyPoint(q,45,m,2.2);O[Z*3]=G.x,O[Z*3+1]=G.y-.35,O[Z*3+2]=G.z,y[Z]=1.25+m()*1.9,w[Z]=Math.floor(m()*4),et[Z]=m(),X[Z]=(m()-.5)*.65;const lt=_[Math.floor(m()*_.length)],$=.65+m()*.45;W[Z*3]=lt.r*$,W[Z*3+1]=lt.g*$,W[Z*3+2]=lt.b*$;const ut=m()*Math.PI*2;at[Z*3]=Math.cos(ut)*.85,at[Z*3+1]=.25+m()*.6,at[Z*3+2]=Math.sin(ut)*.85}const ft=new ri;ft.setAttribute("position",new rn(O,3)),ft.setAttribute("aScale",new rn(y,1)),ft.setAttribute("aAtlasIndex",new rn(w,1)),ft.setAttribute("aSeed",new rn(et,1)),ft.setAttribute("aRotation",new rn(X,1)),ft.setAttribute("aColorTint",new rn(W,3)),ft.setAttribute("aDisperseDir",new rn(at,3)),this.geometries.push(ft),this.leafMaterial=new jn({uniforms:{uMap:{value:d},uTime:{value:0},uPixelRatio:{value:this.renderer.getPixelRatio()},uViewport:{value:new Jt(t,i)},uMouse:{value:new Jt(0,0)},uMouseActive:{value:0},uHover:{value:0},uIsLeaf:{value:1},uAtlasGrid:{value:new Jt(2,2)},uFogColor:{value:s},uFogDensity:{value:l}},vertexShader:KS,fragmentShader:QS,transparent:!0,depthWrite:!1,blending:ar}),this.materials.push(this.leafMaterial);const V=new hp(ft,this.leafMaterial);V.frustumCulled=!1,V.renderOrder=1,this.scene.add(V)}

  populateLightRays(){const t=Yw();this.textures.push(t);const i=Mp(9913),s=26;for(let l=0;l<s;l++){const c=l/s+i()*.02,h=this.curve.getPointAt(c%1),d=this.curve.getTangentAt(c%1).normalize(),m=new J().crossVectors(d,Bc).normalize(),p=new Dx({map:t,color:l%2===0?14279925:16116950,transparent:!0,opacity:.14+i()*.1,depthWrite:!1,blending:Ul});this.materials.push(p);const _=new Mb(p),v=(i()-.5)*44,g=h.y+8.5+i()*7.5;_.position.set(h.x+m.x*v,g,h.z+m.z*v),_.scale.set(14+i()*14,28+i()*16,1),_.material.rotation=(i()-.5)*.35,this.scene.add(_),this.lightRays.push({sprite:_,baseY:g,phase:i()*Math.PI*2,baseOpacity:p.opacity})}}

  populateDustMotes(){const t=Zw();this.textures.push(t);const i=Mp(7731),s=1100,l=new Float32Array(s*3);for(let d=0;d<s;d++){const m=i(),p=this.sampleValleyPoint(m,34,i,.4);l[d*3]=p.x,l[d*3+1]=p.y+1.2+i()*7.5,l[d*3+2]=p.z}const c=new ri;c.setAttribute("position",new rn(l,3)),this.geometries.push(c),this.dustMaterial=new Ox({map:t,color:16183003,size:.24,transparent:!0,opacity:.48,depthWrite:!1,blending:Ul}),this.materials.push(this.dustMaterial);const h=new hp(c,this.dustMaterial);h.frustumCulled=!1,h.renderOrder=3,this.scene.add(h)}

  bindEvents(){window.addEventListener("resize",this.handleResize),window.addEventListener("pointermove",this.handlePointerMove,{passive:!0}),window.addEventListener("pointerleave",this.handlePointerLeave),window.addEventListener("wheel",this.handleWheel,{passive:!0}),window.addEventListener("touchstart",this.handleTouchStart,{passive:!0}),window.addEventListener("touchmove",this.handleTouchMove,{passive:!0}),window.addEventListener("touchend",this.handleTouchEnd,{passive:!0})}

  updateCameraTransform(t,i){this.hoverCurrent=Ks.damp(this.hoverCurrent,this.hoverTarget,3.2,t);const s=this.prefersReducedMotion?0:.0052,l=s*(1-this.hoverCurrent),c=this.targetScrollDelta;this.targetScrollDelta=Ks.damp(this.targetScrollDelta,0,10,t);const h=l+c*(1-this.hoverCurrent*.85)*4.5;this.scrollVelocity=Ks.damp(this.scrollVelocity,h,5.2,t),this.scrollProgress=(this.scrollProgress+this.scrollVelocity*t+10)%1;const m=(this.scrollProgress+.022)%1;this.curve.getPointAt(this.scrollProgress,Fc),this.curve.getPointAt(m,xp),this.introElapsed=Math.min(2.2,this.introElapsed+t);const p=Ks.smoothstep(this.introElapsed/1.6,0,1),_=(1-p)*6.5,v=(1-p)*2.2;!this.introFired&&this.introElapsed>=1.15&&(this.introFired=!0,this.onIntroDone()),Fc.y+=_,this.camera.position.copy(Fc),JS.subVectors(xp,Fc).normalize(),jS.crossVectors(JS,Bc).normalize(),this.mouseCurrent.x=Ks.damp(this.mouseCurrent.x,this.mouseTarget.x,4.5,t),this.mouseCurrent.y=Ks.damp(this.mouseCurrent.y,this.mouseTarget.y,4.5,t),this.mouseActiveCurrent=Ks.damp(this.mouseActiveCurrent,this.mouseActiveTarget,3.5,t),Rl.copy(xp),Rl.y-=v,Rl.addScaledVector(jS,this.mouseCurrent.x*1.15),Rl.y+=this.mouseCurrent.y*.72,this.camera.lookAt(Rl),tx.set(0,0,-this.mouseCurrent.x*.045*this.mouseActiveCurrent),$S.setFromEuler(tx),this.camera.quaternion.multiply($S);const g=Math.min(1,Math.abs(this.scrollVelocity-s)*18);this.flowerMaterial.uniforms.uTime.value=i,this.flowerMaterial.uniforms.uMouse.value.copy(this.mouseCurrent),this.flowerMaterial.uniforms.uMouseActive.value=this.mouseActiveCurrent,this.flowerMaterial.uniforms.uHover.value=this.hoverCurrent,this.leafMaterial.uniforms.uTime.value=i,this.leafMaterial.uniforms.uMouse.value.copy(this.mouseCurrent),this.leafMaterial.uniforms.uMouseActive.value=this.mouseActiveCurrent,this.leafMaterial.uniforms.uHover.value=this.hoverCurrent;for(const x of this.lightRays)x.sprite.position.y=x.baseY+Math.sin(i*.35+x.phase)*.65,x.sprite.material.opacity=x.baseOpacity*(.8+.2*Math.sin(i*.5+x.phase));return this.postPass&&(this.postPass.uniforms.uTime.value=i,this.postPass.uniforms.uSpeed.value=g,this.postPass.uniforms.uHover.value=this.hoverCurrent),g}

  afterDraw(t){const i=this.renderer.getContext();if(typeof i.fenceSync=="function"){const s=i.fenceSync(i.SYNC_GPU_COMMANDS_COMPLETE,0);i.flush();const l=()=>{if(this.disposed)return;(s&&i.getSyncParameter(s,i.SYNC_STATUS))===i.UNSIGNALED?this.frameId=window.setTimeout(l,5):(s&&i.deleteSync(s),this.frameId=window.setTimeout(t,80))};this.frameId=window.setTimeout(l,5)}else this.frameId=window.setTimeout(t,80)}

  startLoop(){const shouldDraw=createFrameBudget(this.limited?30:60);const t=(now=performance.now())=>{if(this.disposed)return;if(this.loadedFired&&(!this.visible||document.hidden||!shouldDraw(now))){this.clock.getDelta();this.frameId=requestAnimationFrame(t);return}const i=Math.min(.05,this.clock.getDelta()||.016),s=this.clock.getElapsedTime();this.updateCameraTransform(i,this.prefersReducedMotion?0:s),this.isSoftwareGl||!this.composer?this.renderer.render(this.scene,this.camera):this.composer.render(),this.loadedFired||(this.loadedFired=!0,this.onLoaded()),this.isSoftwareGl?this.afterDraw(t):this.frameId=requestAnimationFrame(t)};this.isSoftwareGl?this.frameId=window.setTimeout(t,16):this.frameId=requestAnimationFrame(t)}

  dispose(){var t;this.disposed=!0,cancelAnimationFrame(this.frameId),window.clearTimeout(this.frameId),window.removeEventListener("resize",this.handleResize),window.removeEventListener("pointermove",this.handlePointerMove),window.removeEventListener("pointerleave",this.handlePointerLeave),window.removeEventListener("wheel",this.handleWheel),window.removeEventListener("touchstart",this.handleTouchStart),window.removeEventListener("touchmove",this.handleTouchMove),window.removeEventListener("touchend",this.handleTouchEnd);for(const i of this.geometries)i.dispose();for(const i of this.materials)i.dispose();for(const i of this.textures)i.dispose();(t=this.composer)==null||t.dispose(),this.renderer.dispose(),this.renderer.domElement.parentElement===this.container&&this.container.removeChild(this.renderer.domElement)}}
