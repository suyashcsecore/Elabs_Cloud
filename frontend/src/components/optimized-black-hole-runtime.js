// WebGPU renderer and WGSL shaders from the supplied Optimized Black Hole bundle.
// Demo UI, bundled React, and preview messaging are omitted.
import { createFrameBudget, hasLimitedGraphicsBudget, renderPixelRatio } from '../lib/render-budget';
var zb=Object.defineProperty;var Cb=n=>{throw TypeError(n)};var B2=(n,i,r)=>i in n?zb(n,i,{enumerable:!0,configurable:!0,writable:!0,value:r}):n[i]=r;var u=(n,i)=>zb(n,"name",{value:i,configurable:!0});var M=(n,i,r)=>B2(n,typeof i!="symbol"?i+"":i,r),md=(n,i,r)=>i.has(n)||Cb("Cannot "+r);var y=(n,i,r)=>(md(n,i,"read from private field"),r?r.call(n):i.get(n)),V=(n,i,r)=>i.has(n)?Cb("Cannot add the same private member more than once"):i instanceof WeakSet?i.add(n):i.set(n,r),q=(n,i,r,s)=>(md(n,i,"write to private field"),s?s.call(n,r):i.set(n,r),r),B=(n,i,r)=>(md(n,i,"access private method"),r);
const dx={version:1,wgsl:`// vgsl-module: /var/folders/hs/t3pr3v_d04j2bchnvc41lql00000gn/T/vgpu-wgsl-WPTple/bake.wgsl
// One-shot geodesic bake: store two disk crossings, the lensed sky, and view directions.



struct _vgsl_8cb276f2__Bake {
  resolution: vec2f,
  yaw: f32,
  pitch: f32,
  orbitRadius: f32,
  diskOuter: f32,
  fov: f32,
  centerX: f32,
  centerY: f32,
  roll: f32,
}

@group(0) @binding(0) var<uniform> bake: _vgsl_8cb276f2__Bake;

const _vgsl_8cb276f2__FLAG_HOLE: f32 = 1.0;

const _vgsl_8cb276f2__FLAG_ESCAPED: f32 = 2.0;

struct _vgsl_8cb276f2__GBuffer {
  @location(0) hit1: vec2f,
  @location(1) hit2: vec2f,
  @location(2) sky: vec4f,
  @location(3) view: vec4f,
}

@fragment fn fs_main(@location(0) uv: vec2f) -> _vgsl_8cb276f2__GBuffer {
  let ray = _vgsl_ade9aa36__cameraRay(
    uv,
    bake.resolution,
    bake.yaw,
    bake.pitch,
    bake.orbitRadius,
    bake.fov,
    bake.centerX,
    bake.centerY,
    bake.roll,
  );
  var traced = _vgsl_ade9aa36__traceRay(ray.position, ray.velocity, bake.diskOuter, _vgsl_ade9aa36__escapeRadiusFor(bake.orbitRadius));

  if (traced.swallowed < 0.5 && traced.escaped < 0.5) {
    traced.swallowed = 1.0;
  }

  return _vgsl_8cb276f2__GBuffer(
    traced.hit1Plane,
    traced.hit2Plane,
    vec4f(traced.finalVelocity, traced.swallowed * _vgsl_8cb276f2__FLAG_HOLE + traced.escaped * _vgsl_8cb276f2__FLAG_ESCAPED),
    vec4f(traced.hit1Direction, traced.hit2Direction),
  );
}

// vgsl-module: /var/folders/hs/t3pr3v_d04j2bchnvc41lql00000gn/T/vgpu-wgsl-WPTple/geodesic.wgsl
// Shared Schwarzschild-like ray integration used by the bake and refinement passes.

const _vgsl_ade9aa36__HORIZON: f32 = 1.0;

const _vgsl_ade9aa36__ISCO: f32 = 3.0;

const _vgsl_ade9aa36__MAX_STEPS: i32 = 768;

struct _vgsl_ade9aa36__TraceResult {
  hit1Plane: vec2f,
  hit1Direction: vec2f,
  hit2Plane: vec2f,
  hit2Direction: vec2f,
  hitCount: i32,
  swallowed: f32,
  escaped: f32,

  finalVelocity: vec3f,
}

struct _vgsl_ade9aa36__CameraRay {
  position: vec3f,
  velocity: vec3f,
}

fn _vgsl_ade9aa36__escapeRadiusFor(orbitRadius: f32) -> f32 {
  return max(120.0, orbitRadius + 8.0);
}

fn _vgsl_ade9aa36__encodeDirection(direction: vec3f) -> vec2f {
  return vec2f(direction.y, atan2(direction.z, direction.x));
}

fn _vgsl_ade9aa36__geodesicAcceleration(position: vec3f, velocity: vec3f) -> vec3f {
  let r2 = max(dot(position, position), 0.0001);
  let angularMomentum = cross(position, velocity);
  let h2 = dot(angularMomentum, angularMomentum);
  return -1.5 * h2 * position / (r2 * r2 * sqrt(r2));
}

fn _vgsl_ade9aa36__cameraRay(
  uv: vec2f,
  resolution: vec2f,
  yaw: f32,
  pitch: f32,
  orbitRadius: f32,
  fov: f32,
  centerX: f32,
  centerY: f32,
  roll: f32,
) -> _vgsl_ade9aa36__CameraRay {
  let aspect = resolution.x / max(resolution.y, 1.0);
  let ndc = vec2f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);
  let screenPlane = (ndc - vec2f(centerX, centerY)) * vec2f(aspect, 1.0);
  let cosine = cos(roll);
  let sine = sin(roll);
  let screen = vec2f(
    screenPlane.x * cosine - screenPlane.y * sine,
    screenPlane.x * sine + screenPlane.y * cosine,
  );

  let clampedPitch = clamp(pitch, -1.319, 1.319);
  let cameraPosition = vec3f(
    sin(yaw) * cos(clampedPitch) * orbitRadius,
    sin(clampedPitch) * orbitRadius,
    cos(yaw) * cos(clampedPitch) * orbitRadius,
  );
  let forward = normalize(vec3f(0.0) - cameraPosition);
  let right = normalize(cross(forward, vec3f(0.0, 1.0, 0.0)));
  let up = cross(right, forward);

  var ray: _vgsl_ade9aa36__CameraRay;
  ray.position = cameraPosition;
  ray.velocity = normalize(forward * fov + right * screen.x + up * screen.y);
  return ray;
}

fn _vgsl_ade9aa36__traceRay(cameraPosition: vec3f, initialVelocity: vec3f, diskOuter: f32, escapeRadius: f32) -> _vgsl_ade9aa36__TraceResult {
  var position = cameraPosition;
  var velocity = initialVelocity;

  var result: _vgsl_ade9aa36__TraceResult;
  result.hit1Plane = vec2f(0.0);
  result.hit1Direction = vec2f(0.0);
  result.hit2Plane = vec2f(0.0);
  result.hit2Direction = vec2f(0.0);
  result.hitCount = 0;
  result.swallowed = 0.0;
  result.escaped = 0.0;

  for (var stepIndex = 0; stepIndex < _vgsl_ade9aa36__MAX_STEPS; stepIndex++) {
    let radius = length(position);
    if (radius < _vgsl_ade9aa36__HORIZON * 1.004) {
      result.swallowed = 1.0;
      break;
    }
    if (radius > escapeRadius && dot(position, velocity) > 0.0) {
      result.escaped = 1.0;
      break;
    }

    let stepSize = clamp((radius - _vgsl_ade9aa36__HORIZON) * 0.035, 0.0045, 0.075 * max(1.0, radius / 6.0));

    let previousPosition = position;
    let previousVelocity = velocity;

    let acceleration0 = _vgsl_ade9aa36__geodesicAcceleration(position, velocity);
    velocity += acceleration0 * (0.5 * stepSize);
    position += velocity * stepSize;
    let acceleration1 = _vgsl_ade9aa36__geodesicAcceleration(position, velocity);
    velocity += acceleration1 * (0.5 * stepSize);
    velocity = normalize(velocity);

    if (result.hitCount < 2) {
      let previousSide = select(-1.0, 1.0, previousPosition.y >= 0.0);
      let currentSide = select(-1.0, 1.0, position.y >= 0.0);
      if (previousSide != currentSide) {
        let t = clamp(previousPosition.y / (previousPosition.y - position.y), 0.0, 1.0);
        let crossing = mix(previousPosition, position, t);
        let planeRadius = length(crossing.xz);
        if (planeRadius >= _vgsl_ade9aa36__ISCO && planeRadius <= diskOuter) {
          let direction = _vgsl_ade9aa36__encodeDirection(normalize(mix(previousVelocity, velocity, t)));
          if (result.hitCount == 0) {
            result.hit1Plane = crossing.xz;
            result.hit1Direction = direction;
          } else {
            result.hit2Plane = crossing.xz;
            result.hit2Direction = direction;
          }
          result.hitCount += 1;
        }
      }
    }
  }

  result.finalVelocity = velocity;
  return result;
}
`},Vn={version:1,wgsl:`// HDR bloom downsample and separable Gaussian blur.

struct Bloom {
  sourceSize: vec2f,
  direction: vec2f,
  params: vec4f,
}

@group(0) @binding(0) var<uniform> bloom: Bloom;
@group(0) @binding(1) var source: texture_2d<f32>;
@group(0) @binding(2) var linearSampler: sampler;

fn softThreshold(color: vec3f) -> vec3f {
  let threshold = bloom.params.x;
  if (threshold <= 0.0) {
    return color;
  }

  let brightness = dot(color, vec3f(0.2126, 0.7152, 0.0722));
  let knee = max(min(bloom.params.y, threshold), 0.000001);
  let soft = clamp(brightness - threshold + knee, 0.0, 2.0 * knee);
  let softContribution = soft * soft / (4.0 * knee + 0.0001);
  let contribution = max(brightness - threshold, softContribution) / max(brightness, 0.0001);
  return color * contribution;
}

fn downsample(uv: vec2f) -> vec3f {
  let texel = 1.0 / bloom.sourceSize;
  let offset = texel * 0.5;
  let color = (
    textureSample(source, linearSampler, uv + vec2f(-offset.x, -offset.y)).rgb +
    textureSample(source, linearSampler, uv + vec2f( offset.x, -offset.y)).rgb +
    textureSample(source, linearSampler, uv + vec2f(-offset.x,  offset.y)).rgb +
    textureSample(source, linearSampler, uv + vec2f( offset.x,  offset.y)).rgb
  ) * 0.25;
  return softThreshold(color);
}

fn gaussianBlur(uv: vec2f) -> vec3f {
  let sigma = max(bloom.params.z, 0.5);
  let inverseTwoSigmaSquared = 0.5 / (sigma * sigma);
  let w0 = 1.0;
  let w1 = exp(-1.0 * inverseTwoSigmaSquared);
  let w2 = exp(-4.0 * inverseTwoSigmaSquared);
  let w3 = exp(-9.0 * inverseTwoSigmaSquared);
  let w4 = exp(-16.0 * inverseTwoSigmaSquared);

  let pair12 = w1 + w2;
  let pair34 = w3 + w4;
  let offset12 = (w1 + 2.0 * w2) / max(pair12, 0.000001);
  let offset34 = (3.0 * w3 + 4.0 * w4) / max(pair34, 0.000001);
  let normalization = w0 + 2.0 * (pair12 + pair34);
  let texel = bloom.direction / bloom.sourceSize;

  var color = textureSample(source, linearSampler, uv).rgb * w0;
  color += textureSample(source, linearSampler, uv + texel * offset12).rgb * pair12;
  color += textureSample(source, linearSampler, uv - texel * offset12).rgb * pair12;
  color += textureSample(source, linearSampler, uv + texel * offset34).rgb * pair34;
  color += textureSample(source, linearSampler, uv - texel * offset34).rgb * pair34;
  return color / normalization;
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  var color: vec3f;
  if (bloom.params.w > 0.5) {
    color = gaussianBlur(uv);
  } else {
    color = downsample(uv);
  }
  return vec4f(color, 1.0);
}
`},hx={version:1,wgsl:`// Combine bloom levels, tone map, vignette, and convert to display output.

struct Composite {
  params: vec4f,
}

@group(0) @binding(0) var<uniform> composite: Composite;
@group(0) @binding(1) var scene: texture_2d<f32>;
@group(0) @binding(2) var bloomNear: texture_2d<f32>;
@group(0) @binding(3) var bloomMedium: texture_2d<f32>;
@group(0) @binding(4) var bloomFar: texture_2d<f32>;
@group(0) @binding(5) var linearSampler: sampler;

const EXPOSURE: f32 = 1.15;
const SATURATION: f32 = 0.0;

fn aces(x: vec3f) -> vec3f {
  let a = 2.51;
  let b = 0.03;
  let c = 2.43;
  let d = 0.59;
  let e = 0.14;
  return clamp((x * (a * x + vec3f(b))) / (x * (c * x + vec3f(d)) + vec3f(e)), vec3f(0.0), vec3f(1.0));
}

fn tonemap(linearColor: vec3f, uv: vec2f) -> vec3f {
  var color = aces(linearColor * EXPOSURE);

  let centered = uv - vec2f(0.5);
  let vignette = 1.0 - smoothstep(0.55, 1.15, length(centered) * 1.6);
  color *= mix(0.72, 1.0, vignette);

  color = pow(color, vec3f(1.0 / 2.2));
  let luma = dot(color, vec3f(0.2126, 0.7152, 0.0722));
  return mix(vec3f(luma), color, SATURATION);
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let sceneColor = textureSample(scene, linearSampler, uv).rgb;
  let bloom =
    textureSample(bloomNear, linearSampler, uv).rgb * 0.50 +
    textureSample(bloomMedium, linearSampler, uv).rgb * 0.32 +
    textureSample(bloomFar, linearSampler, uv).rgb * 0.18;
  let hdr = sceneColor + bloom * composite.params.x;
  return vec4f(tonemap(hdr, uv), 1.0);
}
`},gy=64,mx="r8unorm",px=13,Ke=Math.fround,ho=u(n=>Ke(n-Math.floor(n)),"fract"),gx=Ke(.1031),bx=Ke(.103),vx=Ke(.0973),Sd=Ke(33.33);function yx(n,i,r){let s=ho(Ke(n*gx)),c=ho(Ke(i*bx)),d=ho(Ke(r*vx));const h=Ke(Ke(Ke(s*Ke(c+Sd))+Ke(c*Ke(d+Sd)))+Ke(d*Ke(s+Sd)));return s=Ke(s+h),c=Ke(c+h),d=Ke(d+h),ho(Ke(Ke(s+c)*d))}u(yx,"hash31");function xd(n,i){return n<i/2?n:n-i}u(xd,"latticeCoord");function _x(n,i){const r=new Uint8Array(n*n*n),s=i*1024;let c=0;for(let d=0;d<n;d++){const h=xd(d,n)+s;for(let m=0;m<n;m++){const g=xd(m,n);for(let b=0;b<n;b++)r[c++]=Math.min(255,Math.round(yx(xd(b,n),g,h)*255))}}return r}u(_x,"buildNoiseVolume");const Yb=new Map;function Sx(n,i){const r=`${n}:${i}`;let s=Yb.get(r);return s||(s=_x(n,i),Yb.set(r,s)),s}u(Sx,"noiseVolumeData");function xx(n,i=gy,r="black-hole-noise"){const s=n.device.createTexture({size:[i,i,i],dimension:"3d",format:mx,usage:["texture_binding","copy_dst"],label:r});try{return n.gpu.queue.writeTexture({texture:s.gpu},Sx(i,px),{offset:0,bytesPerRow:i,rowsPerImage:i},{width:i,height:i,depthOrArrayLayers:i}),s}catch(c){try{s.destroy()}catch{}throw c}}u(xx,"createNoiseVolume");function wx(n,i){return n.sampler(i,{addressModeU:"repeat",addressModeV:"repeat",addressModeW:"repeat",minFilter:"linear",magFilter:"linear"})}u(wx,"noiseVolumeSampler");const Ex={version:1,wgsl:`// vgsl-module: /var/folders/hs/t3pr3v_d04j2bchnvc41lql00000gn/T/vgpu-wgsl-WPTple/refine.wgsl
// One-shot photon-ring refinement: measure sub-pixel coverage and synthesize missed crossings.



struct _vgsl_8771a92e__Refine {
  resolution: vec2f,
  yaw: f32,
  pitch: f32,
  orbitRadius: f32,
  diskOuter: f32,
  fov: f32,
  centerX: f32,
  centerY: f32,
  roll: f32,
}

@group(0) @binding(0) var<uniform> refine: _vgsl_8771a92e__Refine;

@group(0) @binding(1) var gHit1: texture_2d<f32>;

@group(0) @binding(2) var gSky: texture_2d<f32>;

const _vgsl_8771a92e__SUB_STEPS: i32 = 4;

const _vgsl_8771a92e__MASK_RADIUS: i32 = 2;

const _vgsl_8771a92e__GRADIENT_LIMIT: f32 = 0.12;

const _vgsl_8771a92e__B_CRIT: f32 = 2.59807621;

const _vgsl_8771a92e__CRITICAL_BAND: f32 = 0.06;

fn _vgsl_8771a92e__isHitAt(plane: vec2f) -> bool {
  return length(plane) > _vgsl_ade9aa36__ISCO * 0.5;
}

struct _vgsl_8771a92e__RefineOut {
  @location(0) coverage: vec2f,
  @location(1) geometry: vec4f,
}

@fragment fn fs_main(@location(0) uv: vec2f) -> _vgsl_8771a92e__RefineOut {
  let dimensions = vec2i(textureDimensions(gHit1, 0));
  let texel = vec2i(clamp(uv * refine.resolution, vec2f(0.0), refine.resolution - vec2f(1.0)));
  let annulus = max(refine.diskOuter - _vgsl_ade9aa36__ISCO, 0.001);

  let centerPlane = textureLoad(gHit1, texel, 0).xy;
  let centerHit = _vgsl_8771a92e__isHitAt(centerPlane);
  let centerHole = (i32(textureLoad(gSky, texel, 0).w + 0.5) & 1) != 0;
  let centerRadiusNorm = clamp((length(centerPlane) - _vgsl_ade9aa36__ISCO) / annulus, 0.0, 1.0);

  let centerRay = _vgsl_ade9aa36__cameraRay(
    uv,
    refine.resolution,
    refine.yaw,
    refine.pitch,
    refine.orbitRadius,
    refine.fov,
    refine.centerX,
    refine.centerY,
    refine.roll,
  );
  let impactParameter = length(cross(centerRay.position, centerRay.velocity));

  var boundary = abs(impactParameter - _vgsl_8771a92e__B_CRIT) < _vgsl_8771a92e__CRITICAL_BAND * _vgsl_ade9aa36__HORIZON;
  for (var dy = -_vgsl_8771a92e__MASK_RADIUS; dy <= _vgsl_8771a92e__MASK_RADIUS; dy++) {
    for (var dx = -_vgsl_8771a92e__MASK_RADIUS; dx <= _vgsl_8771a92e__MASK_RADIUS; dx++) {
      let neighbor = clamp(texel + vec2i(dx, dy), vec2i(0), dimensions - vec2i(1));
      let plane = textureLoad(gHit1, neighbor, 0).xy;
      let hit = _vgsl_8771a92e__isHitAt(plane);
      let hole = (i32(textureLoad(gSky, neighbor, 0).w + 0.5) & 1) != 0;
      if (hit != centerHit || hole != centerHole) {
        boundary = true;
      }
      if (hit && centerHit) {
        let radiusNorm = clamp((length(plane) - _vgsl_ade9aa36__ISCO) / annulus, 0.0, 1.0);
        if (abs(radiusNorm - centerRadiusNorm) > _vgsl_8771a92e__GRADIENT_LIMIT) {
          boundary = true;
        }
      }
    }
  }

  if (!boundary) {
    return _vgsl_8771a92e__RefineOut(vec2f(select(0.0, 1.0, centerHit), 0.0), vec4f(0.0));
  }

  let escapeRadius = _vgsl_ade9aa36__escapeRadiusFor(refine.orbitRadius);
  var hits = 0.0;
  var minRadius = 1e9;
  var maxRadius = -1e9;
  var bestPlane = vec2f(0.0);
  var bestDirection = vec2f(0.0);
  var bestRadius = 0.0;
  var bestDistance = 1e9;
  for (var sy = 0; sy < _vgsl_8771a92e__SUB_STEPS; sy++) {
    for (var sx = 0; sx < _vgsl_8771a92e__SUB_STEPS; sx++) {
      let offset = (vec2f(f32(sx), f32(sy)) + vec2f(0.5)) / f32(_vgsl_8771a92e__SUB_STEPS);
      let subUv = (vec2f(texel) + offset) / refine.resolution;
      let ray = _vgsl_ade9aa36__cameraRay(
        subUv,
        refine.resolution,
        refine.yaw,
        refine.pitch,
        refine.orbitRadius,
        refine.fov,
        refine.centerX,
        refine.centerY,
        refine.roll,
      );
      let traced = _vgsl_ade9aa36__traceRay(ray.position, ray.velocity, refine.diskOuter, escapeRadius);
      if (traced.hitCount > 0) {
        let radius = length(traced.hit1Plane);
        hits += 1.0;
        minRadius = min(minRadius, radius);
        maxRadius = max(maxRadius, radius);
        let distance = length(offset - vec2f(0.5));
        if (distance < bestDistance) {
          bestDistance = distance;
          bestPlane = traced.hit1Plane;
          bestDirection = traced.hit1Direction;
          bestRadius = radius;
        }
      }
    }
  }

  let coverage = hits / f32(_vgsl_8771a92e__SUB_STEPS * _vgsl_8771a92e__SUB_STEPS);
  if (hits < 0.5) {
    return _vgsl_8771a92e__RefineOut(vec2f(0.0, 0.0), vec4f(0.0));
  }

  var r0 = length(centerPlane);
  var span = 0.0;
  var geometry = vec4f(0.0);
  if (centerHit) {
    span = 2.0 * max(abs(maxRadius - r0), abs(r0 - minRadius));
  } else {
    r0 = 0.5 * (minRadius + maxRadius);
    span = maxRadius - minRadius;
    geometry = vec4f(bestPlane * (r0 / max(bestRadius, _vgsl_ade9aa36__ISCO)), bestDirection);
  }
  return _vgsl_8771a92e__RefineOut(vec2f(coverage, clamp(span / annulus, 0.0, 1.0)), geometry);
}

// vgsl-module: /var/folders/hs/t3pr3v_d04j2bchnvc41lql00000gn/T/vgpu-wgsl-WPTple/geodesic.wgsl
// Shared Schwarzschild-like ray integration used by the bake and refinement passes.

const _vgsl_ade9aa36__HORIZON: f32 = 1.0;

const _vgsl_ade9aa36__ISCO: f32 = 3.0;

const _vgsl_ade9aa36__MAX_STEPS: i32 = 768;

struct _vgsl_ade9aa36__TraceResult {
  hit1Plane: vec2f,
  hit1Direction: vec2f,
  hit2Plane: vec2f,
  hit2Direction: vec2f,
  hitCount: i32,
  swallowed: f32,
  escaped: f32,

  finalVelocity: vec3f,
}

struct _vgsl_ade9aa36__CameraRay {
  position: vec3f,
  velocity: vec3f,
}

fn _vgsl_ade9aa36__escapeRadiusFor(orbitRadius: f32) -> f32 {
  return max(120.0, orbitRadius + 8.0);
}

fn _vgsl_ade9aa36__encodeDirection(direction: vec3f) -> vec2f {
  return vec2f(direction.y, atan2(direction.z, direction.x));
}

fn _vgsl_ade9aa36__geodesicAcceleration(position: vec3f, velocity: vec3f) -> vec3f {
  let r2 = max(dot(position, position), 0.0001);
  let angularMomentum = cross(position, velocity);
  let h2 = dot(angularMomentum, angularMomentum);
  return -1.5 * h2 * position / (r2 * r2 * sqrt(r2));
}

fn _vgsl_ade9aa36__cameraRay(
  uv: vec2f,
  resolution: vec2f,
  yaw: f32,
  pitch: f32,
  orbitRadius: f32,
  fov: f32,
  centerX: f32,
  centerY: f32,
  roll: f32,
) -> _vgsl_ade9aa36__CameraRay {
  let aspect = resolution.x / max(resolution.y, 1.0);
  let ndc = vec2f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);
  let screenPlane = (ndc - vec2f(centerX, centerY)) * vec2f(aspect, 1.0);
  let cosine = cos(roll);
  let sine = sin(roll);
  let screen = vec2f(
    screenPlane.x * cosine - screenPlane.y * sine,
    screenPlane.x * sine + screenPlane.y * cosine,
  );

  let clampedPitch = clamp(pitch, -1.319, 1.319);
  let cameraPosition = vec3f(
    sin(yaw) * cos(clampedPitch) * orbitRadius,
    sin(clampedPitch) * orbitRadius,
    cos(yaw) * cos(clampedPitch) * orbitRadius,
  );
  let forward = normalize(vec3f(0.0) - cameraPosition);
  let right = normalize(cross(forward, vec3f(0.0, 1.0, 0.0)));
  let up = cross(right, forward);

  var ray: _vgsl_ade9aa36__CameraRay;
  ray.position = cameraPosition;
  ray.velocity = normalize(forward * fov + right * screen.x + up * screen.y);
  return ray;
}

fn _vgsl_ade9aa36__traceRay(cameraPosition: vec3f, initialVelocity: vec3f, diskOuter: f32, escapeRadius: f32) -> _vgsl_ade9aa36__TraceResult {
  var position = cameraPosition;
  var velocity = initialVelocity;

  var result: _vgsl_ade9aa36__TraceResult;
  result.hit1Plane = vec2f(0.0);
  result.hit1Direction = vec2f(0.0);
  result.hit2Plane = vec2f(0.0);
  result.hit2Direction = vec2f(0.0);
  result.hitCount = 0;
  result.swallowed = 0.0;
  result.escaped = 0.0;

  for (var stepIndex = 0; stepIndex < _vgsl_ade9aa36__MAX_STEPS; stepIndex++) {
    let radius = length(position);
    if (radius < _vgsl_ade9aa36__HORIZON * 1.004) {
      result.swallowed = 1.0;
      break;
    }
    if (radius > escapeRadius && dot(position, velocity) > 0.0) {
      result.escaped = 1.0;
      break;
    }

    let stepSize = clamp((radius - _vgsl_ade9aa36__HORIZON) * 0.035, 0.0045, 0.075 * max(1.0, radius / 6.0));

    let previousPosition = position;
    let previousVelocity = velocity;

    let acceleration0 = _vgsl_ade9aa36__geodesicAcceleration(position, velocity);
    velocity += acceleration0 * (0.5 * stepSize);
    position += velocity * stepSize;
    let acceleration1 = _vgsl_ade9aa36__geodesicAcceleration(position, velocity);
    velocity += acceleration1 * (0.5 * stepSize);
    velocity = normalize(velocity);

    if (result.hitCount < 2) {
      let previousSide = select(-1.0, 1.0, previousPosition.y >= 0.0);
      let currentSide = select(-1.0, 1.0, position.y >= 0.0);
      if (previousSide != currentSide) {
        let t = clamp(previousPosition.y / (previousPosition.y - position.y), 0.0, 1.0);
        let crossing = mix(previousPosition, position, t);
        let planeRadius = length(crossing.xz);
        if (planeRadius >= _vgsl_ade9aa36__ISCO && planeRadius <= diskOuter) {
          let direction = _vgsl_ade9aa36__encodeDirection(normalize(mix(previousVelocity, velocity, t)));
          if (result.hitCount == 0) {
            result.hit1Plane = crossing.xz;
            result.hit1Direction = direction;
          } else {
            result.hit2Plane = crossing.xz;
            result.hit2Direction = direction;
          }
          result.hitCount += 1;
        }
      }
    }
  }

  result.finalVelocity = velocity;
  return result;
}
`},Tx={version:1,wgsl:`// vgsl-module: /var/folders/hs/t3pr3v_d04j2bchnvc41lql00000gn/T/vgpu-wgsl-WPTple/shade.wgsl
// Per-frame shading: decode the bake, shade stars and disk layers, then composite them.





struct _vgsl_8c5529d4__Shade {
  resolution: vec2f,
  time: f32,
  diskOuter: f32,
  sceneYaw: f32,
  centerFade: f32,
}

const _vgsl_8c5529d4__DISK_GAIN: f32 = 1.35;

fn _vgsl_8c5529d4__centeredCopyFade(uvY: f32) -> f32 {
  let distanceFromCenter = abs(uvY - 0.5);
  return pow(smoothstep(0.08, 0.38, distanceFromCenter), 2.2);
}

@group(0) @binding(0) var<uniform> shade: _vgsl_8c5529d4__Shade;
@group(0) @binding(1) var gHit1: texture_2d<f32>;
@group(0) @binding(2) var gHit2: texture_2d<f32>;
@group(0) @binding(3) var gSky: texture_2d<f32>;
@group(0) @binding(4) var gView: texture_2d<f32>;
@group(0) @binding(5) var<uniform> disk: _vgsl_2c8dcd6b__DiskLook;
@group(0) @binding(6) var<uniform> stars: _vgsl_bfb751c2__StarLook;

@group(0) @binding(7) var noiseVolume: texture_3d<f32>;
@group(0) @binding(8) var noiseSampler: sampler;

@group(0) @binding(9) var gAa: texture_2d<f32>;

@group(0) @binding(10) var gAaGeom: texture_2d<f32>;

fn _vgsl_8c5529d4__diskFootprintAxes(g: _vgsl_d07950e4__GBufferSample) -> vec2f {
  let angular = max(disk.stretch, 0.05);
  let noiseAngle = g.diskPolar.y
    - min(shade.time, _vgsl_2c8dcd6b__SHEAR_PERIOD * 0.5) * (disk.speed * 0.55 / pow(g.diskPolar.x, 1.5));
  let noiseCoords = vec3f(
    cos(noiseAngle) * angular,
    sin(noiseAngle) * angular,
    g.diskPolar.x * disk.detail,
  );
  return vec2f(
    max(fwidth(noiseCoords.x), fwidth(noiseCoords.y)),
    fwidth(noiseCoords.z),
  );
}

fn _vgsl_8c5529d4__diskFootprint(axes: vec2f) -> f32 {
  return min(max(axes.x, axes.y), 4.0);
}

fn _vgsl_8c5529d4__rotateY(v: vec3f, angle: f32) -> vec3f {
  let c = cos(angle);
  let s = sin(angle);
  return vec3f(c * v.x + s * v.z, v.y, -s * v.x + c * v.z);
}

fn _vgsl_8c5529d4__wrapAngle(angle: f32) -> f32 {
  return angle - _vgsl_d07950e4__TAU * floor((angle + _vgsl_d07950e4__PI_CONST) / _vgsl_d07950e4__TAU);
}

fn _vgsl_8c5529d4__rotateSample(g: _vgsl_d07950e4__GBufferSample, angle: f32) -> _vgsl_d07950e4__GBufferSample {
  var rotated = g;
  rotated.position = _vgsl_8c5529d4__rotateY(g.position, angle);
  rotated.viewDirection = _vgsl_8c5529d4__rotateY(g.viewDirection, angle);
  rotated.rayDirection = _vgsl_8c5529d4__rotateY(g.rayDirection, angle);
  let azimuth = _vgsl_8c5529d4__wrapAngle(g.diskPolar.y - angle);
  rotated.diskPolar = vec2f(g.diskPolar.x, azimuth);
  rotated.diskUv = vec2f(g.diskUv.x, (azimuth + _vgsl_d07950e4__PI_CONST) / _vgsl_d07950e4__TAU);
  return rotated;
}

fn _vgsl_8c5529d4__rotateLayers(layers: _vgsl_d07950e4__GBufferLayers, angle: f32) -> _vgsl_d07950e4__GBufferLayers {
  var rotated: _vgsl_d07950e4__GBufferLayers;
  rotated.front = _vgsl_8c5529d4__rotateSample(layers.front, angle);
  rotated.back = _vgsl_8c5529d4__rotateSample(layers.back, angle);
  return rotated;
}

const _vgsl_8c5529d4__AA_TAPS: i32 = 6;

const _vgsl_8c5529d4__AA_SPAN_MIN: f32 = 0.15;

fn _vgsl_8c5529d4__shadeFront(g: _vgsl_d07950e4__GBufferSample, footprint: f32, angularFootprint: f32) -> _vgsl_2c8dcd6b__DiskSample {
  let annulus = max(shade.diskOuter - _vgsl_d07950e4__ISCO, 0.001);
  let spanWorld = g.span * annulus;
  if (g.span <= _vgsl_8c5529d4__AA_SPAN_MIN) {
    return _vgsl_2c8dcd6b__shadeDisk(g, disk, shade.time, footprint, noiseVolume, noiseSampler);
  }

  let tapFootprint = min(max(angularFootprint, max(disk.detail, 0.05) * (spanWorld / f32(_vgsl_8c5529d4__AA_TAPS))), 4.0);
  let step = spanWorld / f32(_vgsl_8c5529d4__AA_TAPS);
  let start = g.diskPolar.x - spanWorld * 0.5;

  var sumEmission = vec3f(0.0);
  var sumAlpha = 0.0;
  var taps = 0.0;
  for (var i = 0; i < _vgsl_8c5529d4__AA_TAPS; i++) {
    let radius = start + (f32(i) + 0.5) * step;
    if (radius < _vgsl_d07950e4__ISCO || radius > shade.diskOuter) {
      continue;
    }
    let tap = _vgsl_2c8dcd6b__shadeDisk(
      _vgsl_d07950e4__sampleAtRadius(g, radius, shade.diskOuter), disk, shade.time,
      tapFootprint, noiseVolume, noiseSampler,
    );
    sumEmission += tap.color * tap.alpha;
    sumAlpha += tap.alpha;
    taps += 1.0;
  }
  if (taps < 0.5) {
    return _vgsl_2c8dcd6b__shadeDisk(g, disk, shade.time, footprint, noiseVolume, noiseSampler);
  }

  var sample: _vgsl_2c8dcd6b__DiskSample;
  let meanAlpha = sumAlpha / taps;
  sample.alpha = meanAlpha;
  sample.color = select(vec3f(0.0), (sumEmission / taps) / max(meanAlpha, 1e-6), meanAlpha > 1e-6);
  return sample;
}

fn _vgsl_8c5529d4__emptyDiskSample() -> _vgsl_2c8dcd6b__DiskSample {
  var sample: _vgsl_2c8dcd6b__DiskSample;
  sample.color = vec3f(0.0);
  sample.alpha = 0.0;
  return sample;
}

fn _vgsl_8c5529d4__compositeDisk(under: vec3f, sample: _vgsl_2c8dcd6b__DiskSample) -> vec3f {
  return sample.color * sample.alpha * _vgsl_8c5529d4__DISK_GAIN + under * (1.0 - sample.alpha);
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let dimensions = vec2f(textureDimensions(gHit1, 0));
  let texel = vec2i(clamp(uv * dimensions, vec2f(0.0), dimensions - vec2f(1.0)));

  let aa = textureLoad(gAa, texel, 0).xy;
  let aaGeom = textureLoad(gAaGeom, texel, 0);

  let baked = _vgsl_d07950e4__decodeGBuffer(
    textureLoad(gHit1, texel, 0).xy,
    textureLoad(gHit2, texel, 0).xy,
    textureLoad(gSky, texel, 0),
    textureLoad(gView, texel, 0),
    shade.diskOuter,
    aa,
    aaGeom,
  );

  let frontAxes = _vgsl_8c5529d4__diskFootprintAxes(baked.front);
  let backAxes = _vgsl_8c5529d4__diskFootprintAxes(baked.back);
  let frontFootprint = _vgsl_8c5529d4__diskFootprint(frontAxes);
  let backFootprint = _vgsl_8c5529d4__diskFootprint(backAxes);

  let bakedRayDirection = baked.front.rayDirection;
  let skyDdx = dpdx(bakedRayDirection);
  let skyDdy = dpdy(bakedRayDirection);

  let layers = _vgsl_8c5529d4__rotateLayers(baked, -shade.sceneYaw);
  let g = layers.front;
  let skyDdxRotated = _vgsl_8c5529d4__rotateY(skyDdx, -shade.sceneYaw);
  let skyDdyRotated = _vgsl_8c5529d4__rotateY(skyDdy, -shade.sceneYaw);

  var background = vec3f(0.0);
  if (!g.isBlackHole && g.escaped) {
    background = _vgsl_bfb751c2__shadeStars(g.rayDirection, stars, shade.time, skyDdxRotated, skyDdyRotated);
  }

  var backSample = _vgsl_8c5529d4__emptyDiskSample();
  var frontSample = _vgsl_8c5529d4__emptyDiskSample();
  if (layers.back.isHit) {
    backSample = _vgsl_2c8dcd6b__shadeDisk(layers.back, disk, shade.time, backFootprint, noiseVolume, noiseSampler);
  }
  if (layers.front.isHit) {
    frontSample = _vgsl_8c5529d4__shadeFront(layers.front, frontFootprint, frontAxes.x);
    frontSample.alpha *= layers.front.coverage;
  }

  var color = background;
  color = _vgsl_8c5529d4__compositeDisk(color, backSample);
  color = _vgsl_8c5529d4__compositeDisk(color, frontSample);

  let centerMask = mix(
    1.0,
    _vgsl_8c5529d4__centeredCopyFade(uv.y),
    clamp(shade.centerFade, 0.0, 1.0),
  );
  let heroFade = centerMask;

  color *= heroFade;

  return vec4f(color, 1.0);
}

// vgsl-module: /var/folders/hs/t3pr3v_d04j2bchnvc41lql00000gn/T/vgpu-wgsl-WPTple/gbuffer.wgsl
// Shared decoding contract for the baked crossings consumed by the frame shader.

const _vgsl_d07950e4__HORIZON: f32 = 1.0;

const _vgsl_d07950e4__ISCO: f32 = 3.0;
const _vgsl_d07950e4__TAU: f32 = 6.28318530718;
const _vgsl_d07950e4__PI_CONST: f32 = 3.14159265359;

struct _vgsl_d07950e4__GBufferSample {
  position: vec3f,
  normal: vec3f,
  diskUv: vec2f,
  diskPolar: vec2f,
  rayDirection: vec3f,
  viewDirection: vec3f,
  side: f32,
  coverage: f32,
  span: f32,
  isHit: bool,
  synthesized: bool,
  isBlackHole: bool,
  escaped: bool,
}

struct _vgsl_d07950e4__GBufferLayers {
  front: _vgsl_d07950e4__GBufferSample,
  back: _vgsl_d07950e4__GBufferSample,
}

fn _vgsl_d07950e4__decodeDirection(encoded: vec2f) -> vec3f {
  let horizontal = sqrt(max(1.0 - encoded.x * encoded.x, 0.0));
  return vec3f(cos(encoded.y) * horizontal, encoded.x, sin(encoded.y) * horizontal);
}

fn _vgsl_d07950e4__decodeLayer(
  plane: vec2f, encodedDirection: vec2f, sky: vec4f, flags: i32,
  diskOuter: f32, aa: vec2f, synthesized: bool,
) -> _vgsl_d07950e4__GBufferSample {
  var sample: _vgsl_d07950e4__GBufferSample;
  let planeRadius = length(plane);
  let isHit = planeRadius > _vgsl_d07950e4__ISCO * 0.5;
  let radius = max(planeRadius, _vgsl_d07950e4__ISCO);
  let azimuth = atan2(plane.y, plane.x);
  let direction = _vgsl_d07950e4__decodeDirection(encodedDirection);
  let side = select(1.0, -1.0, direction.y > 0.0);

  sample.position = select(vec3f(0.0), vec3f(plane.x, 0.0, plane.y), isHit);
  sample.normal = select(vec3f(0.0), vec3f(0.0, side, 0.0), isHit);
  sample.diskUv = vec2f(
    clamp((radius - _vgsl_d07950e4__ISCO) / max(diskOuter - _vgsl_d07950e4__ISCO, 0.001), 0.0, 1.0),
    (azimuth + _vgsl_d07950e4__PI_CONST) / _vgsl_d07950e4__TAU,
  );
  sample.diskPolar = vec2f(radius, azimuth);
  sample.rayDirection = sky.xyz;
  sample.viewDirection = direction;
  sample.side = select(0.0, side, isHit);
  sample.coverage = clamp(aa.x, 0.0, 1.0);
  sample.span = clamp(aa.y, 0.0, 1.0);
  sample.isHit = isHit;
  sample.synthesized = synthesized && isHit;
  sample.isBlackHole = (flags & 1) != 0;
  sample.escaped = (flags & 2) != 0;
  return sample;
}

fn _vgsl_d07950e4__decodeGBuffer(
  hit1: vec2f, hit2: vec2f, sky: vec4f, view: vec4f,
  diskOuter: f32, aa: vec2f, aaGeom: vec4f,
) -> _vgsl_d07950e4__GBufferLayers {
  let flags = i32(sky.w + 0.5);
  let substitute = length(hit1) <= _vgsl_d07950e4__ISCO * 0.5 && length(aaGeom.xy) > _vgsl_d07950e4__ISCO * 0.5;
  let frontPlane = select(hit1, aaGeom.xy, substitute);
  let frontDirection = select(view.xy, aaGeom.zw, substitute);
  var layers: _vgsl_d07950e4__GBufferLayers;
  layers.front = _vgsl_d07950e4__decodeLayer(frontPlane, frontDirection, sky, flags, diskOuter, aa, substitute);
  layers.back = _vgsl_d07950e4__decodeLayer(hit2, view.zw, sky, flags, diskOuter, vec2f(1.0, 0.0), false);
  if (!layers.front.isHit) {
    layers.back.isHit = false;
    layers.back.side = 0.0;
    layers.back.normal = vec3f(0.0);
  }
  return layers;
}

fn _vgsl_d07950e4__sampleAtRadius(g: _vgsl_d07950e4__GBufferSample, radius: f32, diskOuter: f32) -> _vgsl_d07950e4__GBufferSample {
  var moved = g;
  let clamped = clamp(radius, _vgsl_d07950e4__ISCO, max(diskOuter, _vgsl_d07950e4__ISCO));
  let azimuth = g.diskPolar.y;
  moved.position = vec3f(cos(azimuth) * clamped, 0.0, sin(azimuth) * clamped);
  moved.diskPolar = vec2f(clamped, azimuth);
  moved.diskUv = vec2f(
    clamp((clamped - _vgsl_d07950e4__ISCO) / max(diskOuter - _vgsl_d07950e4__ISCO, 0.001), 0.0, 1.0),
    g.diskUv.y,
  );
  return moved;
}

// vgsl-module: /var/folders/hs/t3pr3v_d04j2bchnvc41lql00000gn/T/vgpu-wgsl-WPTple/disk.wgsl
// Accretion-disk material with deterministic tiled noise and radial prefiltering.



struct _vgsl_2c8dcd6b__DiskLook {
  brightness: f32,
  speed: f32,
  stretch: f32,
  detail: f32,
  turbulence: f32,
  density: f32,
  doppler: f32,
  cloudScale: f32,
  cloudSpeed: f32,
  cloudStrength: f32,
  spare0: f32,
  spare1: f32,
  spare2: f32,
  spare3: f32,
}

struct _vgsl_2c8dcd6b__DiskSample {
  color: vec3f,
  alpha: f32,
}

struct _vgsl_2c8dcd6b__NoiseLattice {
  invSize: f32,
}

fn _vgsl_2c8dcd6b__noise3(tex: texture_3d<f32>, samp: sampler, lattice: _vgsl_2c8dcd6b__NoiseLattice, p: vec3f) -> f32 {
  let i = floor(p);
  let f = p - i;
  let u = f * f * (3.0 - 2.0 * f);
  return textureSampleLevel(tex, samp, (i + u + vec3f(0.5)) * lattice.invSize, 0.0).r;
}

fn _vgsl_2c8dcd6b__streakFbm(
  tex: texture_3d<f32>,
  samp: sampler,
  lattice: _vgsl_2c8dcd6b__NoiseLattice,
  angle: f32,
  radius: f32,
  angScale: f32,
  radScale: f32,
  octaves: i32,
  dAngle: f32,
  dRadius: f32,
  lacAng: f32,
  lacRad: f32,
  seed: f32,
) -> f32 {
  var value: f32 = 0.0;
  var total: f32 = 0.0;
  var amplitude: f32 = 0.5;
  var a = angScale;
  var r = radScale;
  var offset = seed;
  for (var i = 0; i < octaves; i++) {
    let visible = clamp(1.0 - 1.7 * max(dAngle * a, dRadius * r), 0.0, 1.0);
    var sampleValue: f32 = 0.5;
    if (visible > 0.004) {
      sampleValue = mix(
        0.5,
        _vgsl_2c8dcd6b__noise3(tex, samp, lattice, vec3f(cos(angle) * a, sin(angle) * a, radius * r + offset)),
        visible,
      );
    }
    value += amplitude * sampleValue;
    total += amplitude;
    a *= lacAng;
    r *= lacRad;
    offset += 23.7;
    amplitude *= 0.55;
  }
  return value / max(total, 0.0001);
}

fn _vgsl_2c8dcd6b__ridgeFbm(
  tex: texture_3d<f32>,
  samp: sampler,
  lattice: _vgsl_2c8dcd6b__NoiseLattice,
  angle: f32,
  radius: f32,
  angScale: f32,
  radScale: f32,
  octaves: i32,
  dAngle: f32,
  dRadius: f32,
  lacAng: f32,
  lacRad: f32,
  seed: f32,
) -> f32 {
  var value: f32 = 0.0;
  var total: f32 = 0.0;
  var amplitude: f32 = 0.5;
  var a = angScale;
  var r = radScale;
  var offset = seed;
  for (var i = 0; i < octaves; i++) {
    let visible = clamp(1.0 - 1.7 * max(dAngle * a, dRadius * r), 0.0, 1.0);
    var crest: f32 = 0.42;
    if (visible > 0.004) {
      let n = _vgsl_2c8dcd6b__noise3(tex, samp, lattice, vec3f(cos(angle) * a, sin(angle) * a, radius * r + offset));
      crest = mix(0.42, pow(1.0 - abs(n * 2.0 - 1.0), 1.35), visible);
    }
    value += amplitude * crest;
    total += amplitude;
    a *= lacAng;
    r *= lacRad;
    offset += 41.9;
    amplitude *= 0.62;
  }
  return value / max(total, 0.0001);
}

struct _vgsl_2c8dcd6b__FieldParams {
  angBase: f32,
  radBase: f32,
  flowRad: f32,
  chaos: f32,
  outward: f32,
  dAngle: f32,
  dRadius: f32,
}

fn _vgsl_2c8dcd6b__smokeField(
  tex: texture_3d<f32>, samp: sampler, lattice: _vgsl_2c8dcd6b__NoiseLattice,
  angle: f32, radius: f32, p: _vgsl_2c8dcd6b__FieldParams,
) -> vec2f {
  let warpA = (_vgsl_2c8dcd6b__streakFbm(
    tex, samp, lattice, angle, radius, p.angBase * 0.55, p.flowRad * 1.6,
    2, p.dAngle, p.dRadius, 1.6, 2.0, 3.7,
  )) - 0.5;
  let warpB = (_vgsl_2c8dcd6b__streakFbm(
    tex, samp, lattice, angle + 2.4, radius * 1.13,
    p.angBase * 2.8, p.radBase * 0.45, 3, p.dAngle, p.dRadius,
    1.7, 2.0, 61.3,
  )) - 0.5;
  let radiusW = radius + (warpA * 1.9 + warpB * 1.25 * p.outward) * p.chaos;
  let angleW = angle + (warpB * 0.9 - warpA * 0.35) * p.chaos * 0.55 / max(radius * 0.22, 0.35);

  let flow = _vgsl_2c8dcd6b__streakFbm(
    tex, samp, lattice, angleW, radiusW, p.angBase, p.flowRad,
    3, p.dAngle, p.dRadius, 2.0, 1.12, 131.7,
  );
  let threads = _vgsl_2c8dcd6b__ridgeFbm(
    tex, samp, lattice, angleW, radiusW, p.angBase * 0.85, p.radBase,
    5, p.dAngle, p.dRadius, 1.26, 2.05, 0.0,
  );

  let fineVis = clamp(1.0 - 1.7 * max(p.dAngle * p.angBase * 0.85, p.dRadius * p.radBase), 0.0, 1.0);
  let field = mix(flow, flow * 0.22 + threads * 1.05, fineVis);
  let rim = (warpA + warpB * 0.5) * 0.9;
  return vec2f(f32(field), rim);
}

const _vgsl_2c8dcd6b__FIELD_MEAN = 0.52;

const _vgsl_2c8dcd6b__SHEAR_REF_RADIUS = 6.5;

const _vgsl_2c8dcd6b__SHEAR_PERIOD: f32 = 10.0;
const _vgsl_2c8dcd6b__TWO_PI = 6.283185307;

fn _vgsl_2c8dcd6b__shadeDisk(
  g: _vgsl_d07950e4__GBufferSample,
  look: _vgsl_2c8dcd6b__DiskLook,
  time: f32,
  footprint: f32,
  noiseTex: texture_3d<f32>,
  noiseSampler: sampler,
) -> _vgsl_2c8dcd6b__DiskSample {
  var lattice: _vgsl_2c8dcd6b__NoiseLattice;
  lattice.invSize = 1.0 / f32(textureDimensions(noiseTex).x);

  let plane = vec2f(g.position.x, g.position.z);
  let radius = g.diskPolar.x;
  let azimuth = g.diskPolar.y;
  let radiusNorm = clamp(g.diskUv.x, 0.0, 1.0);
  let viewDirection = g.viewDirection;

  let slant = max(abs(viewDirection.y), 0.022);
  let grazing = min(1.0 / slant, 34.0);

  let viewPlane = normalize(vec2f(viewDirection.x, viewDirection.z) + vec2f(1e-6, 0.0));
  let radialDir = normalize(plane + vec2f(1e-6, 0.0));
  let alignR = clamp(abs(dot(radialDir, viewPlane)), 0.0, 1.0);
  let alignT = sqrt(max(1.0 - alignR * alignR, 0.0));
  let stretchSq = grazing * grazing - 1.0;
  let kR = sqrt(1.0 + stretchSq * alignR * alignR);   // radial elongation
  let kT = sqrt(1.0 + stretchSq * alignT * alignT);   // tangential elongation
  let baseScaleR = max(look.detail, 0.05);
  let baseScaleA = max(look.stretch, 0.05);
  let pixelWorld = footprint / max(baseScaleR * kR, baseScaleA * kT / max(radius, _vgsl_d07950e4__ISCO));
  let dRadius = pixelWorld * kR;
  let dAngle = pixelWorld * kT / max(radius, _vgsl_d07950e4__ISCO);

  let omega = look.speed * 0.55 / pow(radius, 1.5);
  let omegaRef = look.speed * 0.55 / pow(_vgsl_2c8dcd6b__SHEAR_REF_RADIUS, 1.5);
  let dOmega = omega - omegaRef;
  let rigid = fract(time * omegaRef / _vgsl_2c8dcd6b__TWO_PI) * _vgsl_2c8dcd6b__TWO_PI;
  let swirl = max(0.0, 0.85 + look.spare1);
  let flowBase = azimuth - rigid + swirl * log(radius / _vgsl_d07950e4__ISCO);

  let cycle = time / _vgsl_2c8dcd6b__SHEAR_PERIOD;
  let u0 = fract(cycle);
  let u1 = fract(cycle + 0.5);
  let shear0 = (u0 - 0.5) * _vgsl_2c8dcd6b__SHEAR_PERIOD;
  let shear1 = (u1 - 0.5) * _vgsl_2c8dcd6b__SHEAR_PERIOD;
  let w0 = 1.0 - abs(2.0 * u0 - 1.0);
  let w1 = 1.0 - w0;
  let angle0 = flowBase - dOmega * shear0;
  let angle1 = flowBase - dOmega * shear1;

  let outward = smoothstep(0.0, 0.92, radiusNorm);
  let fray = max(0.0, 1.0 + look.spare3);
  let chaos = look.turbulence * (0.08 + 2.10 * outward * outward) * fray;

  let angBase = max(look.stretch, 0.05) * 0.45 * (0.80 + 1.45 * outward * fray);
  let radBase = max(look.detail, 0.05) * 2.35;
  let flowRad = max(look.detail, 0.05) * 0.105;

  var params: _vgsl_2c8dcd6b__FieldParams;
  params.angBase = angBase;
  params.radBase = radBase;
  params.flowRad = flowRad;
  params.chaos = chaos;
  params.outward = outward;
  params.dAngle = dAngle;
  params.dRadius = dRadius;
  let lobeShift = abs(dOmega) * _vgsl_2c8dcd6b__SHEAR_PERIOD * 0.5 * angBase * 0.85;
  let rho = 1.0 - smoothstep(0.12, 1.1, lobeShift);

  var blended: vec2f;
  var lobeVariance = 1.0;
  if (rho > 0.98) {
    let angleMerged = mix(angle1, angle0, w0);
    blended = _vgsl_2c8dcd6b__smokeField(noiseTex, noiseSampler, lattice, angleMerged, radius, params);
  } else {
    let lobe0 = _vgsl_2c8dcd6b__smokeField(noiseTex, noiseSampler, lattice, angle0, radius, params);
    let lobe1 = _vgsl_2c8dcd6b__smokeField(noiseTex, noiseSampler, lattice, angle1, radius, params);
    blended = mix(lobe1, lobe0, w0);
    lobeVariance = sqrt(max(w0 * w0 + w1 * w1 + 2.0 * rho * w0 * w1, 0.25));
  }
  var field = _vgsl_2c8dcd6b__FIELD_MEAN + (blended.x - _vgsl_2c8dcd6b__FIELD_MEAN) / lobeVariance;

  let cloudRate = omegaRef * look.cloudSpeed;
  let cloudRigid = fract(time * cloudRate / _vgsl_2c8dcd6b__TWO_PI) * _vgsl_2c8dcd6b__TWO_PI;
  let cloudAngle = azimuth - cloudRigid + 0.32 * log(radius / _vgsl_d07950e4__ISCO);
  let cloudScale = max(look.cloudScale, 0.05);
  let cloudRaw = _vgsl_2c8dcd6b__streakFbm(
    noiseTex,
    noiseSampler,
    lattice,
    cloudAngle,
    radius,
    cloudScale,
    cloudScale * 0.34,
    2,
    dAngle,
    dRadius,
    1.72,
    1.86,
    211.7,
  );
  let cloud = smoothstep(0.28, 0.72, cloudRaw);
  let cloudStrength = clamp(look.cloudStrength, 0.0, 0.95);
  let cloudMultiplier = mix(1.0 - cloudStrength, 1.0 + cloudStrength, cloud);
  field *= cloudMultiplier;

  let rimNoise = blended.y;
  let innerEdge = smoothstep(0.0, 0.055, radiusNorm);
  let outerEdge = 1.0 - smoothstep(0.42 + rimNoise * 0.30 * fray, 1.0, radiusNorm);
  let envelope = innerEdge * outerEdge * mix(1.0, 0.62, outward);

  let contrast = max(0.2, 1.0 + look.spare2);
  let lo = 0.50 - 0.16 / contrast;
  let hi = 0.50 + 0.21 / contrast;
  var smoke = clamp(pow(smoothstep(lo, hi, field), 1.0 + 0.9 * contrast) * envelope, 0.0, 1.0);

  let fieldN = clamp((field - (lo - 0.10)) / max(hi - lo + 0.26, 0.02), 0.0, 1.0);
  let emissivity = (mix(0.05, 1.0, pow(fieldN, 1.35)) + 2.2 * pow(fieldN, 5.0)) * envelope;

  let path = pow(grazing, 0.62);
  let thickness = mix(0.30, 0.85, radiusNorm);
  let opticalDepth = smoke * thickness * path * look.density * 0.95;
  let coverage = 1.0 - exp(-opticalDepth);

  let heat = pow(1.0 - radiusNorm, 1.25);
  var thermal = mix(vec3f(0.52, 0.14, 0.03), vec3f(1.0, 0.56, 0.17), smoothstep(0.03, 0.5, heat));
  thermal = mix(thermal, vec3f(1.0, 0.94, 0.83), pow(heat, 2.2));

  let tangent = normalize(vec3f(-plane.y, 0.0, plane.x));
  let orbitalSpeed = min(0.64, 0.94 / sqrt(max(radius - _vgsl_d07950e4__HORIZON, 0.25)));
  let towardObserver = dot(tangent, -normalize(viewDirection));
  let beaming = pow(clamp(1.0 / (1.0 - orbitalSpeed * towardObserver), 0.72, 1.55), 1.5 * look.doppler);
  let redshift = sqrt(max(1.0 - _vgsl_d07950e4__HORIZON / radius, 0.025));

  let facing = mix(0.82, 1.0, step(0.0, g.side));

  let flux = pow(clamp(_vgsl_d07950e4__ISCO / radius, 0.0, 1.0), 1.7);
  let core = 1.0 + 2.6 * pow(1.0 - radiusNorm, 5.0);

  let arcLift = max(0.0, 1.0 + look.spare0);
  let faceOn = smoothstep(0.16, 0.75, abs(viewDirection.y));
  let lift = 1.0 + 1.55 * arcLift * faceOn;
  let edgeGlow = 1.0 + 0.55 * smoothstep(6.0, 26.0, grazing);

  let source = thermal * beaming * redshift * facing * flux * lift * edgeGlow * core * emissivity;
  let emission = source * look.brightness * 1.35;

  var sample: _vgsl_2c8dcd6b__DiskSample;
  sample.color = vec3f(emission);
  sample.alpha = coverage;
  return sample;
}

// vgsl-module: /var/folders/hs/t3pr3v_d04j2bchnvc41lql00000gn/T/vgpu-wgsl-WPTple/stars.wgsl
// Procedural lensed star field with anisotropic footprint prefiltering.



const _vgsl_bfb751c2__STAR_INTENSITY: f32 = 1.9;

const _vgsl_bfb751c2__ANCHOR_CELLS: f32 = 36.0;
const _vgsl_bfb751c2__ANCHOR_FILL: f32 = 0.75;
const _vgsl_bfb751c2__ANCHOR_RADIUS: f32 = 0.00110;
const _vgsl_bfb751c2__ANCHOR_PEAK: f32 = 1.0;

const _vgsl_bfb751c2__FIELD_CELLS: f32 = 93.0;
const _vgsl_bfb751c2__FIELD_FILL: f32 = 0.75;
const _vgsl_bfb751c2__FIELD_RADIUS: f32 = 0.00070;
const _vgsl_bfb751c2__FIELD_PEAK: f32 = 0.45;

const _vgsl_bfb751c2__DUST_CELLS: f32 = 151.0;
const _vgsl_bfb751c2__DUST_FILL: f32 = 0.75;
const _vgsl_bfb751c2__DUST_RADIUS: f32 = 0.00040;
const _vgsl_bfb751c2__DUST_PEAK: f32 = 0.22;

const _vgsl_bfb751c2__COUNT_SLOPE: f32 = 2.0;

const _vgsl_bfb751c2__STAR_FLUX_AREA: f32 = 0.5385;

const _vgsl_bfb751c2__MAX_PREFILTER_PIXELS: f32 = 4.0;

const _vgsl_bfb751c2__STAR_WARM: vec3f = vec3f(1.1741, 0.9745, 0.7397);
const _vgsl_bfb751c2__STAR_COOL: vec3f = vec3f(0.8954, 1.0131, 1.1781);

struct _vgsl_bfb751c2__StarLook {
  brightness: f32,
  density: f32,
  contrast: f32,
  warmth: f32,
  twinkle: f32,
}

fn _vgsl_bfb751c2__faceCoords(direction: vec3f) -> vec3f {
  let magnitude = abs(direction);
  if (magnitude.x >= magnitude.y && magnitude.x >= magnitude.z) {
    return vec3f(direction.yz / magnitude.x, select(1.0, 0.0, direction.x > 0.0));
  }
  if (magnitude.y >= magnitude.z) {
    return vec3f(direction.xz / magnitude.y, select(3.0, 2.0, direction.y > 0.0));
  }
  return vec3f(direction.xy / magnitude.z, select(5.0, 4.0, direction.z > 0.0));
}

fn _vgsl_bfb751c2__faceProject(direction: vec3f, axis: i32) -> vec2f {
  if (axis == 0) {
    return direction.yz / abs(direction.x);
  }
  if (axis == 1) {
    return direction.xz / abs(direction.y);
  }
  return direction.xy / abs(direction.z);
}

struct _vgsl_bfb751c2__SkyFilter {
  inverseJacobian: mat2x2f,
  pixelsPerFace: f32,
  faceMajor: f32,
}

fn _vgsl_bfb751c2__skyFilter(direction: vec3f, axis: i32, ddx: vec3f, ddy: vec3f) -> _vgsl_bfb751c2__SkyFilter {
  let base = _vgsl_bfb751c2__faceProject(direction, axis);
  let jx = _vgsl_bfb751c2__faceProject(direction + ddx, axis) - base;
  let jy = _vgsl_bfb751c2__faceProject(direction + ddy, axis) - base;

  let determinant = jx.x * jy.y - jx.y * jy.x;
  let safeDeterminant = select(determinant, 1.0e-24, abs(determinant) < 1.0e-24);
  let inverse = mat2x2f(vec2f(jy.y, -jx.y), vec2f(-jy.x, jx.x)) * (1.0 / safeDeterminant);

  var prefilter: _vgsl_bfb751c2__SkyFilter;
  prefilter.inverseJacobian = inverse;
  prefilter.pixelsPerFace = 1.0 / sqrt(max(abs(determinant), 1.0e-24));
  prefilter.faceMajor = max(length(jx), length(jy));
  return prefilter;
}

struct _vgsl_bfb751c2__SkyState {
  brightness: f32,
  rangePower: f32,
  meanFlux: f32,
  warmth: f32,
  twinkle: f32,
  time: f32,
  fillScale: f32,
  radiusScale: f32,
}

fn _vgsl_bfb751c2__resolveSky(look: _vgsl_bfb751c2__StarLook, face: vec2f, time: f32) -> _vgsl_bfb751c2__SkyState {
  let range = clamp(look.contrast, 1.0, 512.0);
  let rangePower = range * range;

  let compression = 1.0 + dot(face, face);
  let root = sqrt(compression);

  var sky: _vgsl_bfb751c2__SkyState;
  sky.brightness = max(0.0, look.brightness) * _vgsl_bfb751c2__STAR_INTENSITY;
  sky.rangePower = rangePower;
  sky.meanFlux = _vgsl_bfb751c2__COUNT_SLOPE / (range + _vgsl_bfb751c2__COUNT_SLOPE - 1.0);
  sky.warmth = clamp(look.warmth, 0.0, 1.0);
  sky.twinkle = clamp(look.twinkle, 0.0, 1.0);
  sky.time = time;
  sky.fillScale = max(0.0, look.density) / (compression * root);
  sky.radiusScale = sqrt(compression * root);
  return sky;
}

struct _vgsl_bfb751c2__Species {
  cells: f32,
  fill: f32,
  peak: f32,
  faceRadius: f32,
  radiusPixels: f32,
  gain: f32,
}

fn _vgsl_bfb751c2__resolveSpecies(
  cells: f32,
  fill: f32,
  peak: f32,
  angularRadius: f32,
  sky: _vgsl_bfb751c2__SkyState,
  prefilter: _vgsl_bfb751c2__SkyFilter,
) -> _vgsl_bfb751c2__Species {
  let faceRadius = angularRadius * sky.radiusScale;
  let starPixels = faceRadius * prefilter.pixelsPerFace;

  var species: _vgsl_bfb751c2__Species;
  species.cells = cells;
  species.fill = clamp(fill * sky.fillScale, 0.0, 1.0);
  species.peak = peak * sky.brightness;
  species.faceRadius = faceRadius;
  species.radiusPixels = clamp(starPixels, 1.0, _vgsl_bfb751c2__MAX_PREFILTER_PIXELS);
  species.gain = min(1.0, starPixels * starPixels);
  return species;
}

fn _vgsl_bfb751c2__starPoint(
  cell: vec2f,
  grid: vec2f,
  faceIndex: i32,
  seed: i32,
  species: _vgsl_bfb751c2__Species,
  sky: _vgsl_bfb751c2__SkyState,
  prefilter: _vgsl_bfb751c2__SkyFilter,
) -> vec3f {
  let hashed = _vgsl_b6e35341__pcg3d(bitcast<vec3u>(vec3i(vec2i(cell), faceIndex * 131 + seed)));
  let presence = _vgsl_b6e35341__unitFloat(hashed.x);
  if (presence > species.fill) {
    return vec3f(0.0);
  }

  let jitter = vec2f(_vgsl_b6e35341__unitFloat(hashed.y), _vgsl_b6e35341__unitFloat(hashed.z)) - vec2f(0.5);
  let center = cell + vec2f(0.5) + jitter * 0.8;
  let offsetPixels = prefilter.inverseJacobian * ((grid - center) / species.cells);
  let falloff = 1.0 - smoothstep(0.0, species.radiusPixels, length(offsetPixels));

  let uniform01 = presence / max(species.fill, 1.0e-6);
  let flux = inverseSqrt(1.0 + uniform01 * (sky.rangePower - 1.0));

  let tint = mix(vec3f(1.0), mix(_vgsl_bfb751c2__STAR_WARM, _vgsl_bfb751c2__STAR_COOL, _vgsl_b6e35341__unitFloat(hashed.y ^ hashed.z)), sky.warmth);

  let phase = _vgsl_b6e35341__unitFloat(hashed.y) * 6.2831853;
  let shimmer = 1.0 + sky.twinkle * 0.06 * sin(sky.time * (0.35 + _vgsl_b6e35341__unitFloat(hashed.z) * 0.4) + phase);
  return tint * (falloff * falloff * species.peak * flux * shimmer * species.gain);
}

fn _vgsl_bfb751c2__starSpecies(
  face: vec3f,
  seed: i32,
  species: _vgsl_bfb751c2__Species,
  sky: _vgsl_bfb751c2__SkyState,
  prefilter: _vgsl_bfb751c2__SkyFilter,
) -> vec3f {
  let faceIndex = i32(face.z);
  let grid = face.xy * species.cells;
  let total = _vgsl_bfb751c2__starPoint(floor(grid), grid, faceIndex, seed, species, sky, prefilter);

  let extent = species.faceRadius * species.cells;
  let mean = species.peak * sky.meanFlux * species.fill * _vgsl_bfb751c2__STAR_FLUX_AREA * extent * extent;
  let meanTint = mix(vec3f(1.0), 0.5 * (_vgsl_bfb751c2__STAR_WARM + _vgsl_bfb751c2__STAR_COOL), sky.warmth);
  let cellsPerPixel = species.cells * prefilter.faceMajor;
  return mix(total, meanTint * mean, smoothstep(1.0, 3.0, cellsPerPixel));
}

fn _vgsl_bfb751c2__shadeStars(direction: vec3f, look: _vgsl_bfb751c2__StarLook, time: f32, ddx: vec3f, ddy: vec3f) -> vec3f {
  let d = normalize(direction);
  let face = _vgsl_bfb751c2__faceCoords(d);
  let prefilter = _vgsl_bfb751c2__skyFilter(d, i32(face.z) / 2, ddx, ddy);
  let sky = _vgsl_bfb751c2__resolveSky(look, face.xy, time);

  return _vgsl_bfb751c2__starSpecies(
    face, 17,
    _vgsl_bfb751c2__resolveSpecies(_vgsl_bfb751c2__ANCHOR_CELLS, _vgsl_bfb751c2__ANCHOR_FILL, _vgsl_bfb751c2__ANCHOR_PEAK, _vgsl_bfb751c2__ANCHOR_RADIUS, sky, prefilter),
    sky, prefilter,
  ) + _vgsl_bfb751c2__starSpecies(
    face, 71,
    _vgsl_bfb751c2__resolveSpecies(_vgsl_bfb751c2__FIELD_CELLS, _vgsl_bfb751c2__FIELD_FILL, _vgsl_bfb751c2__FIELD_PEAK, _vgsl_bfb751c2__FIELD_RADIUS, sky, prefilter),
    sky, prefilter,
  ) + _vgsl_bfb751c2__starSpecies(
    face, 149,
    _vgsl_bfb751c2__resolveSpecies(_vgsl_bfb751c2__DUST_CELLS, _vgsl_bfb751c2__DUST_FILL, _vgsl_bfb751c2__DUST_PEAK, _vgsl_bfb751c2__DUST_RADIUS, sky, prefilter),
    sky, prefilter,
  );
}

// vgsl-module: /Users/dav/Desktop/projects/21st/apps/duplicator/app/node_modules/.pnpm/@vgpu+wgsl-std@0.3.1/node_modules/@vgpu/wgsl-std/src/hash/index.wgsl
// Wellons lowbias32: https://github.com/skeeto/hash-prospector




fn _vgsl_b6e35341__pcg3d(value: vec3u) -> vec3u {
  var hashed = value * 1664525u + 1013904223u;
  hashed.x = hashed.x + hashed.y * hashed.z;
  hashed.y = hashed.y + hashed.z * hashed.x;
  hashed.z = hashed.z + hashed.x * hashed.y;
  hashed = hashed ^ (hashed >> vec3u(16u));
  hashed.x = hashed.x + hashed.y * hashed.z;
  hashed.y = hashed.y + hashed.z * hashed.x;
  hashed.z = hashed.z + hashed.x * hashed.y;
  hashed = hashed ^ (hashed >> vec3u(16u));
  return hashed;
}

fn _vgsl_b6e35341__unitFloat(hash: u32) -> f32 {
  return f32(hash >> 8u) * (1.0 / 16777216.0);
}






`},Ax=["rg32float","rg32float","rgba16float","rgba16float"],Rx=["rg8unorm","rgba16float"],$t=[0,0,0,1];function Dx(n,i){const r=n.sampler(i,{minFilter:"linear",magFilter:"linear"}),s=wx(n,i);return{bake:n.effect(i,dx),refine:n.effect(i,Ex),shade:n.effect(i,Tx),bloomExtract:n.effect(i,Vn),bloomBlurH0:n.effect(i,Vn),bloomBlurV0:n.effect(i,Vn),bloomDown1:n.effect(i,Vn),bloomBlurH1:n.effect(i,Vn),bloomBlurV1:n.effect(i,Vn),bloomDown2:n.effect(i,Vn),bloomBlurH2:n.effect(i,Vn),bloomBlurV2:n.effect(i,Vn),composite:n.effect(i,hx),postSampler:r,noiseSampler:s,noiseVolume:xx(i,gy)}}u(Dx,"createEffects");function Ib(n,i,r){const budget=hasLimitedGraphicsBudget()?520000:1250000, ratio=renderPixelRatio(r[0],r[1],1,budget),s=Nx([r[0]*ratio,r[1]*ratio]),c=wd(s,2),d=wd(s,4),h=wd(s,8),m=u(_=>n.target(i,{size:_,colors:[{format:"rgba16float"}]}),"postTarget"),g=[],b=u(_=>(g.push(_),_),"own");try{return{gbuffer:b(n.target(i,{size:s,colors:Ax.map(_=>({format:_}))})),aa:b(n.target(i,{size:s,colors:Rx.map(_=>({format:_}))})),scene:b(m(s)),bloom0:b(m(c)),bloomPing0:b(m(c)),bloom1:b(m(d)),bloomPing1:b(m(d)),bloom2:b(m(h)),bloomPing2:b(m(h))}}catch(_){try{by(g.reverse())}catch{}throw _}}u(Ib,"createTargets");function Xb(n){by([n.gbuffer,n.aa,n.scene,n.bloom0,n.bloomPing0,n.bloom1,n.bloomPing1,n.bloom2,n.bloomPing2])}u(Xb,"destroyTargets");function by(n){let i=!1,r;for(const s of n)try{Mx(s)}catch(c){i||(r=c),i=!0}if(i)throw r}u(by,"destroyTargetList");function Mx(n){var i;(i=n==null?void 0:n.destroy)==null||i.call(n)}u(Mx,"destroyTarget");function Qb(n,i){const[r,s,c,d]=i.gbuffer.colors,[h,m]=i.aa.colors;n.bake.set({bake:{resolution:i.gbuffer.size}}),n.refine.set({gHit1:r,gSky:c,refine:{resolution:i.gbuffer.size}}),n.shade.set({gHit1:r,gHit2:s,gSky:c,gView:d,gAa:h,gAaGeom:m,noiseVolume:n.noiseVolume,noiseSampler:n.noiseSampler,shade:{resolution:i.gbuffer.size}});const g=i.scene.colors[0],b=i.bloom0.colors[0],_=i.bloomPing0.colors[0],x=i.bloom1.colors[0],A=i.bloomPing1.colors[0],C=i.bloom2.colors[0],L=i.bloomPing2.colors[0];n.bloomExtract.set({source:g,linearSampler:n.postSampler}),n.bloomBlurH0.set({source:b,linearSampler:n.postSampler}),n.bloomBlurV0.set({source:_,linearSampler:n.postSampler}),n.bloomDown1.set({source:b,linearSampler:n.postSampler}),n.bloomBlurH1.set({source:x,linearSampler:n.postSampler}),n.bloomBlurV1.set({source:A,linearSampler:n.postSampler}),n.bloomDown2.set({source:x,linearSampler:n.postSampler}),n.bloomBlurH2.set({source:C,linearSampler:n.postSampler}),n.bloomBlurV2.set({source:L,linearSampler:n.postSampler}),n.composite.set({scene:g,bloomNear:b,bloomMedium:x,bloomFar:C,linearSampler:n.postSampler})}u(Qb,"setBindings");function Ox(n,i,r){const s={resolution:i.gbuffer.size,yaw:0,pitch:r.cameraY,orbitRadius:r.distance,diskOuter:r.diskRadius,fov:r.fov,centerX:r.centerX,centerY:r.centerY,roll:r.cameraRoll};n.bake.set({bake:s}),n.refine.set({refine:s})}u(Ox,"setBakeUniforms");function Ux(n,i,r,s,c){n.shade.set({shade:{resolution:i.gbuffer.size,time:s,diskOuter:r.diskRadius,sceneYaw:c,centerFade:r.centerFade},disk:r.disk,stars:r.stars})}u(Ux,"setShadeUniforms");function Kb(n,i,r){const s=Math.max(0,r.bloom.threshold),c=Math.max(1e-4,r.bloom.knee),d=Math.max(.1,r.bloom.radius),h=u((g,b)=>({sourceSize:g,direction:[0,0],params:[b?s:-1,c,d,0]}),"downsample"),m=u((g,b,_)=>({sourceSize:g,direction:[b,_],params:[-1,c,d,1]}),"blur");n.bloomExtract.set({bloom:h(i.scene.size,!0)}),n.bloomBlurH0.set({bloom:m(i.bloom0.size,1,0)}),n.bloomBlurV0.set({bloom:m(i.bloomPing0.size,0,1)}),n.bloomDown1.set({bloom:h(i.bloom0.size,!1)}),n.bloomBlurH1.set({bloom:m(i.bloom1.size,1,0)}),n.bloomBlurV1.set({bloom:m(i.bloomPing1.size,0,1)}),n.bloomDown2.set({bloom:h(i.bloom1.size,!1)}),n.bloomBlurH2.set({bloom:m(i.bloom2.size,1,0)}),n.bloomBlurV2.set({bloom:m(i.bloomPing2.size,0,1)}),n.composite.set({composite:{params:[Math.max(0,r.bloom.strength),0,0,0]}})}u(Kb,"setPostUniforms");async function zx(n,i,r){const s={colors:[i.bloom0.format]};await Promise.all([n.bake.compile(i.gbuffer),n.refine.compile(i.aa),n.shade.compile(i.scene),n.bloomExtract.compile(s),n.bloomBlurH0.compile(s),n.bloomBlurV0.compile(s),n.bloomDown1.compile(s),n.bloomBlurH1.compile(s),n.bloomBlurV1.compile(s),n.bloomDown2.compile(s),n.bloomBlurH2.compile(s),n.bloomBlurV2.compile(s),n.composite.compile({colors:[r.format]})])}u(zx,"prewarm");function Cx(n,i,r,s,c){c&&(n.pass({target:r.gbuffer,clear:$t},d=>d.draw(i.bake)),n.pass({target:r.aa,clear:$t},d=>d.draw(i.refine))),n.pass({target:r.scene,clear:$t},d=>d.draw(i.shade)),n.pass({target:r.bloom0,clear:$t},d=>d.draw(i.bloomExtract)),n.pass({target:r.bloomPing0,clear:$t},d=>d.draw(i.bloomBlurH0)),n.pass({target:r.bloom0,clear:$t},d=>d.draw(i.bloomBlurV0)),n.pass({target:r.bloom1,clear:$t},d=>d.draw(i.bloomDown1)),n.pass({target:r.bloomPing1,clear:$t},d=>d.draw(i.bloomBlurH1)),n.pass({target:r.bloom1,clear:$t},d=>d.draw(i.bloomBlurV1)),n.pass({target:r.bloom2,clear:$t},d=>d.draw(i.bloomDown2)),n.pass({target:r.bloomPing2,clear:$t},d=>d.draw(i.bloomBlurH2)),n.pass({target:r.bloom2,clear:$t},d=>d.draw(i.bloomBlurV2)),n.pass({target:s,clear:$t},d=>d.draw(i.composite))}u(Cx,"renderChain");function Nx(n){return[Math.max(1,Math.floor(n[0])),Math.max(1,Math.floor(n[1]))]}u(Nx,"normalizeSize");function wd(n,i){return[Math.max(1,Math.floor(n[0]/i)),Math.max(1,Math.floor(n[1]/i))]}u(wd,"scaleSize");function Lx(){return{cameraY:.16,distance:13.5,diskRadius:9,fov:3,centerX:.8,centerY:.3,cameraRoll:-.27,mouseYaw:.15,centerFade:0,bloom:{strength:1,threshold:0,knee:.18,radius:1.5},disk:{brightness:.75,speed:.75,stretch:5.75,detail:3.44,turbulence:4.46,density:1.38,doppler:1.21,cloudScale:20,cloudSpeed:.3,cloudStrength:.2,spare0:.43,spare1:-.25,spare2:-.67,spare3:.69},stars:{brightness:1,density:1,contrast:13,warmth:.5,twinkle:0}}}u(Lx,"defaultHeroSettings");const kx=.325,Gx=.1,Bx=60,$x=2,Vx=1e3/Bx-$x,qx="(max-width: 767px)";function Fx({canvas:n}){const document=n.ownerDocument,window=document.defaultView,reduced=window.matchMedia("(prefers-reduced-motion: reduce)");const i=Lx(),r={centerX:i.centerX,centerY:i.centerY,cameraRoll:i.cameraRoll,mouseYaw:i.mouseYaw,centerFade:i.centerFade},s=window.matchMedia(qx),c=u(()=>{Object.assign(i,s.matches?{centerX:0,centerY:0,cameraRoll:0,mouseYaw:0,centerFade:1}:r)},"applyResponsiveLayout");c();const d=Math.min(Math.max(window.devicePixelRatio,1),2)/2;i.bloom.radius*=d,i.bloom.strength*=d;let h=!1,m,g,b,_,x,A,C,L,H=typeof document>"u"?!0:!document.hidden,P=!0,J=!1,te=0,ce,Ae=0,se,xe=!0,_e=0,O=0,j;const ne=u(()=>{c(),xe=!0},"onLayoutChange");s.addEventListener("change",ne);const ae=u(re=>{if(re.pointerType!=="mouse")return;const he=Math.max(window.innerWidth,1);_e=Math.min(1,Math.max(-1,re.clientX/he*2-1))},"onPointerMove"),pe=u(()=>{_e=0},"recenterPointer"),qe=u(re=>{re.relatedTarget===null&&pe()},"onPointerOut"),Ee=u(()=>{document.hidden&&pe(),H=!document.hidden,Oe()},"onVisibilityChange");function Oe(){if(!J||!g||!m)return;const re=!h&&H&&P;re!==!!A&&(re?(ce=void 0,j=void 0,A=N(m,g)):(A==null||A.stop(),A=void 0))}u(Oe,"reconcileLoop");function N(re,he){let Ge=!1;const shouldDraw=createFrameBudget(hasLimitedGraphicsBudget()?30:60);const dn=u(Fa=>{if(!Ge){if(shouldDraw(Fa)){try{re.frame(he,Z)}catch(pl){ye(pl)}}Ge||(qa=requestAnimationFrame(dn))}},"tick");let qa=requestAnimationFrame(dn);return{stop(){Ge=!0,cancelAnimationFrame(qa)}}}u(N,"startPacedLoop");const Y=u(re=>(te+=ce===void 0?0:Math.max(0,(re-ce)/1e3),ce=re,te),"advanceAnimationTime"),Z=u(re=>{if(h||!_||!x||!b)return;const he=Hx(),Ge=xe;if(!Ge&&reduced.matches)return;xe=!1,Ge&&Ox(_,x,i),Ux(_,x,i,Y(he),Re(he)),Cx(re,_,x,b,Ge)},"renderFrame"),Re=u(re=>{if(i.mouseYaw<=0)return O=0,j=re,0;const he=j===void 0?0:Math.min(Math.max((re-j)/1e3,0),Gx);j=re;const Ge=_e*Math.max(0,i.mouseYaw);return O+=(Ge-O)*(1-Math.exp(-he/kx)),O},"advanceSceneYaw"),w=u(()=>{Ae=0;const re=se;if(se=void 0,!(h||!re||!g||!m||!_||!x||!b))try{const he=x,Ge=Ib(m,g,[Math.max(1,Math.round(re.width)),Math.max(1,Math.round(re.height))]);try{Qb(_,Ge),Kb(_,Ge,i)}catch(Ht){throw Xb(Ge),Ht}x=Ge,Xb(he),xe=!0}catch(he){ye(he)}},"applyResize"),F=u(re=>{h||re.width<=0||re.height<=0||(se=re,Ae||(Ae=requestAnimationFrame(w)))},"resize"),Q=u(()=>{F({width:n.clientWidth,height:n.clientHeight})},"measure"),X=u(()=>{h||(h=!0,A==null||A.stop(),Ae&&cancelAnimationFrame(Ae),C==null||C.disconnect(),L==null||L.disconnect(),typeof window<"u"&&(s.removeEventListener("change",ne),window.removeEventListener("pointermove",ae),window.removeEventListener("pointerout",qe),window.removeEventListener("blur",pe),document.removeEventListener("visibilitychange",Ee)),g==null||g.dispose())},"dispose"),ee=u(async()=>{const re=OD,{init:he}=re;if(h)return;const Ge=await he();if(h){Ge.dispose();return}g=Ge,m=re,b=re.surface(g,n,{dpr:1}),_=Dx(re,g),x=Ib(re,g,b.size),Qb(_,x),Kb(_,x,i),await zx(_,x,b),!h&&(C=typeof ResizeObserver>"u"?void 0:new ResizeObserver(Q),C==null||C.observe(n),window.addEventListener("pointermove",ae,{passive:!0}),window.addEventListener("pointerout",qe,{passive:!0}),window.addEventListener("blur",pe),document.addEventListener("visibilitychange",Ee),typeof IntersectionObserver<"u"&&(L=new IntersectionObserver(Ht=>{var dn;P=((dn=Ht[Ht.length-1])==null?void 0:dn.isIntersecting)??P,Oe()},{threshold:0}),L.observe(n)),Q(),J=!0,H=!document.hidden,Oe())},"initialize");function ye(re){X();n.style.visibility="hidden";throw re}return u(ye,"handleFailure"),{ready:ee().catch(re=>{h||ye(re)}),dispose:X}}u(Fx,"createRenderer");function Hx(){return typeof performance>"u"?Date.now():performance.now()}u(Hx,"clockMs");
var kr;let Lh=(kr=class extends Error{constructor(r){super(r.message,{cause:r.cause});M(this,"code");M(this,"severity");M(this,"fix");M(this,"where");M(this,"cause");M(this,"detail");this.name="VGPUError",this.code=r.code,this.severity=r.severity??"error",this.fix=r.fix,this.where=r.where,this.cause=r.cause,this.detail=r.detail}},u(kr,"VGPUError"),kr);const rm=class rm extends Lh{constructor(i){super({...i,severity:"error"}),this.name="ValidationError"}};u(rm,"ValidationError");let ht=rm;function Ix(n){return new Lh({code:"VGPU-FEATURE-UNSUPPORTED",message:`Adapter does not support requested feature(s): ${n.map(i=>`"${i}"`).join(", ")}.`,fix:"Remove the unsupported name(s) from init({ requiredFeatures: [...] }) or run on an adapter that supports them; gate optional code paths on device.features after init.",where:"init"})}u(Ix,"unsupportedFeaturesError");function Xx(n,i){if(!n)return;const r=(i??[]).filter(s=>!n.has(s));if(r.length)throw Ix(r)}u(Xx,"validateRequiredFeatures");const Qx={map_read:1,map_write:2,copy_src:4,copy_dst:8,index:16,vertex:32,uniform:64,storage:128,indirect:256,query_resolve:512};function Xs(n){const i=globalThis.GPUBufferUsage;return n.reduce((r,s)=>r|Kx(s,i),0)}u(Xs,"bufferUsageFlags");function Kx(n,i){const r=n.toUpperCase();return(i==null?void 0:i[r])??Qx[n]}u(Kx,"usageFlag");function Zb(){var n;return((n=globalThis.GPUMapMode)==null?void 0:n.READ)??1}u(Zb,"mapReadMode");const Zx={copy_src:1,copy_dst:2,texture_binding:4,storage_binding:8,render_attachment:16};function Wx(n){const i=globalThis.GPUTextureUsage;return n.reduce((r,s)=>r|Jx(s,i),0)}u(Wx,"textureUsageFlags");function Jx(n,i){const r=n.toUpperCase();return(i==null?void 0:i[r])??Zx[n]}u(Jx,"textureUsageFlag");function vy(n){return"__vgpuMockBytes"in n}u(vy,"isMockGPUBuffer");function Wb(n){return"__vgpuMockBytes"in n}u(Wb,"isMockGPUTexture");let ew=1;function Qo(n){return Object.freeze({kind:n,id:ew++})}u(Qo,"createResourceIdentity");const lm=class lm{constructor(){M(this,"callbacks",new Set);M(this,"destroyed",!1)}onDestroy(i,r){return this.destroyed?(r(i),()=>{}):(this.callbacks.add(r),()=>{this.callbacks.delete(r)})}emit(i){if(this.destroyed)return!1;this.destroyed=!0;const r=[...this.callbacks];this.callbacks.clear();for(const s of r)s(i);return!0}};u(lm,"DestroySignal");let sl=lm;var ha,bs;const sm=class sm{constructor(i,r,s,c="owned"){V(this,ha);M(this,"device");M(this,"gpu");M(this,"options");M(this,"ownership");M(this,"destroySignal",new sl);M(this,"identity",Qo("buffer"));M(this,"destroyed",!1);this.device=i,this.gpu=r,this.options=s,this.ownership=c,Object.defineProperty(this,"assertUsable",{value:u(d=>B(this,ha,bs).call(this,d),"value")})}get resourceIdentity(){return this.identity}onDestroy(i){return this.destroySignal.onDestroy(this,i)}write(i,r=0){B(this,ha,bs).call(this,"Buffer.write"),this.ownership==="external"&&this.validateExternalOperation("write",r,i.byteLength,"copy_dst");try{this.device.queue.writeBuffer(this.gpu,r,i)}catch(s){throw this.ownership!=="external"?s:mo("Buffer.write","The external GPUBuffer rejected the write operation.",s)}}async read(i,r=0){B(this,ha,bs).call(this,"Buffer.read"),this.ownership==="external"&&this.validateExternalOperation("read",r,i,"copy_src");try{const s=await this.device.readback.read(this.gpu,i,r);return B(this,ha,bs).call(this,"Buffer.read"),s}catch(s){throw s instanceof ht||this.ownership!=="external"?s:mo("Buffer.read","The external GPUBuffer rejected the read operation.",s)}}destroy(){this.destroyed||(this.destroyed=!0,this.destroySignal.emit(this),this.ownership==="owned"&&!vy(this.gpu)&&this.gpu.destroy())}dispose(){this.destroy()}validateExternalOperation(i,r,s,c){if(!(Number.isSafeInteger(r)&&r>=0&&r%4===0&&Number.isSafeInteger(s)&&s>=0&&s%4===0&&r<=this.options.size&&s<=this.options.size-r))throw mo(`Buffer.${i}`,"External buffer offsets and lengths must be non-negative, 4-byte aligned, and within the buffer size.");if((this.gpu.usage&Xs([c]))===0)throw mo(`Buffer.${i}`,`External buffer is missing ${c.toUpperCase()} usage.`)}};ha=new WeakSet,bs=u(function(i="Buffer"){if(this.destroyed)throw new ht({code:"VGPU-BUFFER-DISPOSED",message:"Buffer is destroyed.",where:i,fix:"Wrap or create a live GPUBuffer before using it."});this.device.assertUsable(i)},"#assertUsable"),u(sm,"Buffer");let ln=sm;function mo(n,i,r){return new ht({code:"VGPU-EXTERNAL-BUFFER-VALIDATION",message:i,where:n,cause:r,fix:"Use a buffer with the required usage flags and an aligned in-range operation."})}u(mo,"externalBufferValidation");function tw(n){if(aw(n))throw rw();const i={version:1,mappings:[]},r={version:1,modules:[{path:"<runtime>",text:n}],diagnostics:[],sourceMap:i,cacheKey:nw(n)};return{kind:"wgsl",wgsl:n,source:{text:n,path:"<runtime>",imports:[]},ast:r,sourceMap:i,diagnostics:[],cacheKey:r.cacheKey,entryPoints:iw(n),stats:{lines:n.split(/\r?\n/).length,bytes:new TextEncoder().encode(n).byteLength,bindGroups:0}}}u(tw,"compile");function nw(n){let i=2166136261;for(let r=0;r<n.length;r++)i=Math.imul(i^n.charCodeAt(r),16777619);return{default:`vgpu-wgsl-1:${(i>>>0).toString(16).padStart(8,"0")}`}}u(nw,"cacheKey");function iw(n){const i=[],r=/@(vertex|fragment|compute)\s+fn\s+([A-Za-z_][A-Za-z0-9_]*)/g;for(const s of n.matchAll(r))i.push(s[2]);return i}u(iw,"entryPoints");function aw(n){const i=n.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\/\/.*$/gm,"").trimStart();return i.startsWith("import ")||i.startsWith("import{")}u(aw,"hasTopLevelImport");function rw(){const n=new Error("Runtime WGSL strings cannot contain import statements. Use a build-time loader or @vgpu/wgsl/runtime.");return n.name="VGPUWGSLRuntimeImportError",n.code="VGPU-WGSL-RUNTIME-IMPORT",n.severity="error",n.source="wgsl",n}u(rw,"runtimeImportError");const Jb=Xs(["copy_dst","map_read"]),um=class um{constructor(i){M(this,"device");this.device=i}async read(i,r,s){if(vy(i))return i.__vgpuMockBytes.slice(s,s+r).buffer;const c=this.device.createBuffer({size:r,usage:Jb});try{const d=this.device.createCommandEncoder();d.copyBufferToBuffer(i,s,c,0,r),this.device.queue.submit([d.finish()]),await c.mapAsync(Zb());const h=c.getMappedRange().slice(0);return ev(c),h}finally{tv(c)}}async readTexture(i,r,s){const[c,d]=r,h=Uo(s,"Readback.readTexture"),m=h.bytesPerPixel,g=lw(c*m,256),b=g*d,_=this.device.createBuffer({size:b,usage:Jb});let x;try{const A=this.device.createCommandEncoder();A.copyTextureToBuffer({texture:i},{buffer:_,bytesPerRow:g,rowsPerImage:d},{width:c,height:d}),this.device.queue.submit([A.finish()]),await _.mapAsync(Zb());const C=new Uint8Array(_.getMappedRange());x=new Uint8Array(c*d*m);for(let L=0;L<d;L++){const H=L*g,P=L*c*m;x.set(C.subarray(H,H+c*m),P)}ev(_)}finally{tv(_)}return h.swizzle==="bgra-to-rgba"&&yy(x),x}destroy(){}};u(um,"Readback");let Cd=um;function ev(n){try{n.unmap()}catch{}}u(ev,"unmapQuietly");function tv(n){try{n.destroy()}catch{}}u(tv,"destroyQuietly");function lw(n,i){return Math.ceil(n/i)*i}u(lw,"align");const nv={r8unorm:{bytesPerPixel:1,components:1,componentType:"unorm8"},rg8unorm:{bytesPerPixel:2,components:2,componentType:"unorm8"},rgba8unorm:{bytesPerPixel:4,components:4,componentType:"unorm8"},"rgba8unorm-srgb":{bytesPerPixel:4,components:4,componentType:"unorm8"},bgra8unorm:{bytesPerPixel:4,components:4,componentType:"unorm8",swizzle:"bgra-to-rgba"},"bgra8unorm-srgb":{bytesPerPixel:4,components:4,componentType:"unorm8",swizzle:"bgra-to-rgba"},r16float:{bytesPerPixel:2,components:1,componentType:"float16"},rg16float:{bytesPerPixel:4,components:2,componentType:"float16"},rgba16float:{bytesPerPixel:8,components:4,componentType:"float16"},r32float:{bytesPerPixel:4,components:1,componentType:"float32"},rg32float:{bytesPerPixel:8,components:2,componentType:"float32"},rgba32float:{bytesPerPixel:16,components:4,componentType:"float32"}};function Uo(n,i){const r=nv[n];if(r)return r;throw new ht({code:"VGPU-CORE-UNSUPPORTED-FORMAT",message:`Texture.read does not support format ${n}. Supported formats: ${Object.keys(nv).join(", ")}.`,where:i})}u(Uo,"textureReadbackFormat");function sw(n,i,r="Texture.readFloats"){const s=Uo(i,r),c=s.bytesPerPixel/s.components,d=Math.floor(n.byteLength/c),h=new Float32Array(d),m=new DataView(n.buffer,n.byteOffset,n.byteLength);for(let g=0;g<d;g++)s.componentType==="unorm8"?h[g]=m.getUint8(g)/255:s.componentType==="float16"?h[g]=uw(m.getUint16(g*2,!0)):h[g]=m.getFloat32(g*4,!0);return h}u(sw,"decodeTextureFloats");function uw(n){const i=n&32768?-1:1,r=n>>10&31,s=n&1023;return r===0?i*s*2**-24:r===31?s===0?i*Number.POSITIVE_INFINITY:Number.NaN:i*(s+1024)*2**(r-25)}u(uw,"halfToFloat");function ow(n,i,r){const s=n.slice(0,i[0]*i[1]*r.bytesPerPixel);return r.swizzle==="bgra-to-rgba"&&yy(s),s}u(ow,"readMockTextureBytes");function yy(n){for(let i=0;i<n.length;i+=4){const r=n[i];n[i]=n[i+2],n[i+2]=r}}u(yy,"swizzleBgraToRgba");function cw(n){return{size:n,usage:Xs(["copy_src","copy_dst"])}}u(cw,"mockBufferDescriptor");const om=class om{constructor(i,r=()=>{}){M(this,"gpu");M(this,"guard");this.gpu=i,this.guard=r}writeBuffer(i,r,s){this.guard("Queue.writeBuffer"),this.gpu.writeBuffer(i,r,s)}async flush(){var i,r;this.guard("Queue.flush"),await((r=(i=this.gpu).onSubmittedWorkDone)==null?void 0:r.call(i)),this.guard("Queue.flush")}};u(om,"Queue");let Nd=om;const cm=class cm{constructor(i,r){M(this,"gpu");M(this,"resolved");this.gpu=i,this.resolved=r}dispose(){}get kind(){return this.resolved.kind}get source(){return this.resolved.source}get code(){return this.resolved.wgsl}get entryPoints(){return this.resolved.entryPoints}get stats(){return this.resolved.stats}};u(cm,"Shader");let Ld=cm;const fw=Symbol.for("vgpu/Texture"),dw=Symbol.for("vgpu/Texture/resizeLock");var cy;cy=fw;const fm=class fm{constructor(i,r,s,c="owned"){M(this,"device");M(this,"ownership");M(this,cy,!0);M(this,"destroySignal",new sl);M(this,"identity",Qo("texture"));M(this,"currentGpu");M(this,"currentOptions");M(this,"defaultView",null);M(this,"resizeLock");M(this,"destroyed",!1);this.device=i,this.ownership=c,this.currentGpu=r,this.currentOptions=s,Object.defineProperty(this,dw,{value:u(d=>{this.resizeLock=d},"value")})}get gpu(){return this.currentGpu}get options(){return this.currentOptions}get size(){return this.options.size}get format(){return this.options.format}get usage(){return this.options.usage}get mipLevelCount(){return this.options.mipLevelCount??1}get sampleCount(){return this.options.sampleCount??1}get dimension(){return this.options.dimension??"2d"}get viewFormats(){return this.options.viewFormats??[]}get label(){return this.options.label}get resourceIdentity(){return this.identity}onDestroy(i){return this.destroySignal.onDestroy(this,i)}get view(){return this.assertAlive(),this.defaultView??(this.defaultView=this.createView()),this.defaultView}createView(i){return this.assertAlive("Texture.createView"),this.gpu.createView(i)}resize(i){if(this.assertAlive(),this.ownership==="external")throw new ht({code:"VGPU-CORE-EXTERNAL-TEXTURE",message:"Texture wraps an externally owned GPUTexture and cannot be resized.",where:"Texture.resize"});if(this.resizeLock)throw new ht({code:"VGPU-CORE-TEXTURE-RESIZE-LOCKED",message:this.resizeLock,where:"Texture.resize"});const r=this.options.size[2]??1,s=i[2]??r;if(this.options.size[0]===i[0]&&this.options.size[1]===i[1]&&r===s)return!1;const c=i[2]===void 0&&this.options.size[2]===void 0?[i[0],i[1]]:[i[0],i[1],s],d={...this.options,size:c},h=this.gpu;return this.currentGpu=this.device.gpu.createTexture(_y(d)),this.currentOptions=d,this.defaultView=null,h.destroy(),!0}async read(){this.assertAlive("Texture.read");const i=Uo(this.options.format,"Texture.read");if(Wb(this.gpu))return ow(this.gpu.__vgpuMockBytes,this.options.size,i);const r=await this.device.readback.readTexture(this.gpu,this.options.size,this.options.format);return this.assertAlive("Texture.read"),r}async readFloats(){return Uo(this.options.format,"Texture.readFloats"),sw(await this.read(),this.options.format)}destroy(){this.destroyed||(this.destroyed=!0,this.defaultView=null,this.destroySignal.emit(this),this.ownership!=="external"&&(Wb(this.gpu)||this.gpu.destroy()))}dispose(){this.destroy()}assertAlive(i="Texture"){var r,s;if(this.destroyed)throw new ht({code:"VGPU-CORE-TEXTURE-DESTROYED",message:"Texture is destroyed",where:i});(s=(r=this.device).assertUsable)==null||s.call(r,i)}};u(fm,"Texture");let ei=fm;function _y(n){const i={label:n.label,size:{width:n.size[0],height:n.size[1],depthOrArrayLayers:n.size[2]??1},format:n.format,usage:Wx(n.usage)};return n.mipLevelCount!==void 0&&(i.mipLevelCount=n.mipLevelCount),n.sampleCount!==void 0&&(i.sampleCount=n.sampleCount),n.dimension!==void 0&&(i.dimension=n.dimension),n.viewFormats!==void 0&&(i.viewFormats=[...n.viewFormats]),i}u(_y,"toGPUTextureDescriptor");var Tt,Jt;const dm=class dm{constructor(i,r=null,s="owned",c={}){V(this,Tt);M(this,"gpu");M(this,"adapterInfo");M(this,"queue");M(this,"readback");M(this,"isCompatibilityMode");M(this,"scopes",[]);M(this,"ownership");M(this,"state","alive");M(this,"lossInfo");M(this,"observeLoss",!0);this.gpu=i,this.adapterInfo=r,Object.defineProperty(this,"assertUsable",{value:u(m=>B(this,Tt,Jt).call(this,m),"value")}),this.ownership=typeof s=="string"?s:"owned";const d=typeof s=="string"?c:s;this.isCompatibilityMode=d.isCompatibilityMode??!1,this.queue=new Nd(i.queue,m=>B(this,Tt,Jt).call(this,m)),this.readback=new Cd(i);const h=i.lost;h&&typeof h.then=="function"&&Promise.resolve(h).then(m=>{!this.observeLoss||this.state!=="alive"||(this.lossInfo=m,this.state="lost")},()=>{})}get limits(){return B(this,Tt,Jt).call(this,"Device.limits"),this.gpu.limits}get features(){return B(this,Tt,Jt).call(this,"Device.features"),this.gpu.features}createShader(i){B(this,Tt,Jt).call(this,"Device.createShader");const r=typeof i=="string"?tw(i):i;return new Ld(this.gpu.createShaderModule({code:r.wgsl}),r)}createTexture(i){return B(this,Tt,Jt).call(this,"Device.createTexture"),new ei(this,this.gpu.createTexture(_y(i)),i)}createBuffer(i){B(this,Tt,Jt).call(this,"Device.createBuffer");const r=hw(i);r&&this.captureError(r);const s=r?cw(Math.max(4,i.size||4)):mw(i);return new ln(this,this.gpu.createBuffer(s),i)}wrapBuffer(i){if(B(this,Tt,Jt).call(this,"Device.wrapBuffer"),!gw(i))throw new ht({code:"VGPU-EXTERNAL-BUFFER-INVALID",message:"Device.wrapBuffer requires a GPUBuffer with finite size and usage properties.",where:"Device.wrapBuffer",fix:"Pass a live GPUBuffer created for this GPUDevice."});const r={size:i.size,usage:vw(i.usage),...i.label?{label:i.label}:{}};return new ln(this,i,r,"external")}pushErrorScope(i){var r,s;B(this,Tt,Jt).call(this,"Device.pushErrorScope"),this.scopes.push([]),(s=(r=this.gpu).pushErrorScope)==null||s.call(r,i)}async popErrorScope(){var s,c;B(this,Tt,Jt).call(this,"Device.popErrorScope");const i=this.scopes.pop(),r=await((c=(s=this.gpu).popErrorScope)==null?void 0:c.call(s));return B(this,Tt,Jt).call(this,"Device.popErrorScope"),(i==null?void 0:i[0])??pw(r)??null}destroy(){if(this.state==="disposed")return;const i=this.state==="lost";this.state="disposed",this.observeLoss=!1,this.scopes.length=0,this.readback.destroy(),this.ownership==="owned"&&!i&&this.gpu.destroy()}dispose(){this.destroy()}captureError(i){const r=this.scopes.at(-1);if(r)r.push(i);else throw i}};Tt=new WeakSet,Jt=u(function(i){var c,d;if(this.state==="alive")return;if(this.state==="disposed")throw new ht({code:"VGPU-DEVICE-DISPOSED",message:"The GPU device wrapper has been disposed.",where:i,fix:"Create a new Gpu instance before performing more work."});const r=(c=this.lossInfo)==null?void 0:c.reason,s=(d=this.lossInfo)==null?void 0:d.message;throw new ht({code:"VGPU-DEVICE-LOST",message:`The GPU device was lost${r?` (${r})`:""}${s?`: ${s}`:"."}`,where:i,cause:this.lossInfo})},"#assertUsable"),u(dm,"Device");let Es=dm;function hw(n){return!Number.isFinite(n.size)||n.size<=0?iv("Buffer size must be greater than zero."):n.usage.length===0?iv("Buffer usage must not be empty."):null}u(hw,"validateBufferOptions");function iv(n){return new ht({code:"VGPU-CORE-INVALID-USAGE",message:n,where:"Device.createBuffer"})}u(iv,"invalidUsage");function mw(n){return{label:n.label,size:n.size,usage:Xs(n.usage)}}u(mw,"toGPUBufferDescriptor");function pw(n){return n?new ht({code:"VGPU-CORE-VALIDATION",message:n.message,where:"GPUDevice.popErrorScope",cause:n}):null}u(pw,"nativeErrorToVGPUError");function gw(n){if(typeof n!="object"&&typeof n!="function"||n===null)return!1;const i=n;return Number.isSafeInteger(i.size)&&(i.size??-1)>=0&&Number.isSafeInteger(i.usage)&&(i.usage??-1)>=0&&typeof i.destroy=="function"}u(gw,"isExternalBufferShape");const bw=["map_read","map_write","copy_src","copy_dst","index","vertex","uniform","storage","indirect","query_resolve"];function vw(n){return bw.filter(i=>(n&Xs([i]))!==0)}u(vw,"bufferUsageNames");const Sy=new WeakMap,xy=new WeakMap;function wy(n,i){return Sy.set(n,_w(i)),n}u(wy,"attachBindGroupLayoutMetadata");function zr(n){return Sy.get(n)}u(zr,"bindGroupLayoutMetadata");function yw(n,i){const r=zr(i);return r&&xy.set(n,{layout:r}),n}u(yw,"attachBindGroupMetadata");function Ey(n){return xy.get(n)}u(Ey,"bindGroupMetadataFor");function _w(n){return{entries:n.entries.map(i=>({...i}))}}u(_w,"cloneLayoutMetadata");function Sw(n,i){const r=Ty(n).createBindGroupLayout({label:i.label,entries:[...i.entries]});return wy(r,{entries:i.entries})}u(Sw,"createBindGroupLayout$1");function xw(n,i){if(!i.layout)throw new ht({code:"VGPU-CORE-BIND-GROUP-LAYOUT-REQUIRED",message:'createBindGroup requires an explicit layout. vgpu does not use layout: "auto" for bind groups.',where:"createBindGroup"});const r=Ty(n).createBindGroup({label:i.label,layout:i.layout,entries:[...i.entries]});return yw(r,i.layout)}u(xw,"createBindGroup");const av={uniform:ww,storage:Ew,readonlyStorage:Tw,texture:Aw,storageTexture:Rw,sampler:Dw,resource:Mw};function ww(n,i,r={}){return{binding:Ba(n),visibility:dl(i),buffer:{...r,type:"uniform"}}}u(ww,"uniform");function Ew(n,i,r={}){return{binding:Ba(n),visibility:dl(i),buffer:{...r,type:"storage"}}}u(Ew,"storage$1");function Tw(n,i,r={}){return{binding:Ba(n),visibility:dl(i),buffer:{...r,type:"read-only-storage"}}}u(Tw,"readonlyStorage");function Aw(n,i,r={}){return{binding:Ba(n),visibility:dl(i),texture:r}}u(Aw,"texture");function Rw(n,i,r){return{binding:Ba(n),visibility:dl(i),storageTexture:r}}u(Rw,"storageTexture");function Dw(n,i,r={}){return{binding:Ba(n),visibility:dl(i),sampler:r}}u(Dw,"sampler$1");function Mw(n,i){return{binding:Ba(n),resource:Ow(i)}}u(Mw,"resource");function Ty(n){return n instanceof Es||"gpu"in n?n.gpu:n}u(Ty,"unwrapDevice");function Ow(n){return n instanceof ln?{buffer:n.gpu}:n instanceof ei||Cw(n)?n.createView():zw(n)?{buffer:n.gpu}:Uw(n)?n:Ay(n)?{buffer:n}:n}u(Ow,"unwrapBindingResource");function Uw(n){return Ko(n)&&"buffer"in n}u(Uw,"isGPUBufferBinding$1");function Ay(n){return Ko(n)&&"size"in n&&"usage"in n&&typeof n.destroy=="function"}u(Ay,"isRawGPUBuffer$1");function zw(n){return Ko(n)&&Ay(n.gpu)}u(zw,"isVGPUBufferLike");function Cw(n){return Ko(n)&&typeof n.createView=="function"&&"gpu"in n}u(Cw,"isVGPUTextureLike");function Ba(n){if(!Number.isInteger(n)||n<0)throw new ht({code:"VGPU-CORE-BINDING-INVALID",message:"Binding entries require an explicit non-negative integer binding number.",where:"bind"});return n}u(Ba,"explicitBinding");function dl(n){return typeof n=="number"?n:(typeof n=="string"?n.split(/[|,\s]+/):n).reduce((r,s)=>r|Nw(s),0)}u(dl,"visibilityFlags");function Nw(n){const i=n.trim().toLowerCase(),r=globalThis.GPUShaderStage,c={vertex:(r==null?void 0:r.VERTEX)??1,fragment:(r==null?void 0:r.FRAGMENT)??2,compute:(r==null?void 0:r.COMPUTE)??4}[i];if(!c)throw new ht({code:"VGPU-CORE-VISIBILITY-INVALID",message:`Unknown shader stage visibility '${n}'.`,where:"bind"});return c}u(Nw,"shaderStageFlag");function Ko(n){return typeof n=="object"&&n!==null}u(Ko,"isObject$1");var Gr;let I=(Gr=class extends Lh{},u(Gr,"VGPUError"),Gr);function Lw(n,i,r,s,c,d){const h=i==="vertex"?"Vertex":"Fragment",m=i==="vertex"?"VERTEX":"FRAGMENT",g=`maxStorageBuffersIn${h}Stage`;return new I({code:`VGPU-LIMIT-STORAGE-${m}`,message:`${h} entry '${r}' in '${n}' uses ${s} storage buffer(s), but device limit ${g} is ${c}.`,fix:i==="vertex"?`Request init({ requiredLimits: { ${g}: ${s} } }) if the adapter supports it, or move vertex data to geometry(gpu, ...) vertex streams.`:`Request init({ requiredLimits: { ${g}: ${s} } }) if the adapter supports it, or reduce fragment storage buffers.`,where:`${n}.pipelineLayout`,detail:{stage:i,entryPoint:r,count:s,limit:c,bindings:d.map(({name:b,group:_,binding:x})=>({name:b,group:_,binding:x}))}})}u(Lw,"storageStageLimitError");function kw(n,i,r,s,c){return new I({code:"VGPU-SET-TEXTURE-FILTERABILITY",message:`${s} (${r}) cannot satisfy filtering texture '${i.name}' @group(${i.group}) @binding(${i.binding}).`,fix:"Use a filterable format; request float32-filterable for rgba32float when supported; or use textureLoad without a sampler.",where:`${n}.set`,detail:{format:r,group:i.group,binding:i.binding,bindingName:i.name,resourceName:s,samplerName:c==null?void 0:c.name,samplerGroup:c==null?void 0:c.group,samplerBinding:c==null?void 0:c.binding}})}u(kw,"textureFilterabilityError");function Gw(n,i){const r=w3(n,i);return new I({code:"VGPU-R1-BINDING-NEVER-SET",message:`Unset \`${i.name}\` @group(${i.group}) @binding(${i.binding}) in '${n}'. Fix: ${r}; or ${n}.group(${i.group}, bindGroup).`,where:`${n}.draw`})}u(Gw,"neverSetError");function Ry(n,i){const r=i==="lib"?"lib-owned by its first JS set()":"user-owned by its first resource set()",s=i==="lib"?`Fix: pass a resource from the start: wave.set({ ${n}: new Uniform(gpu.device, { size: 4 }) }).`:`Fix: pass JS values from the first set(): wave.set({ ${n}: jsValue }).`;return new I({code:"VGPU-R1-OWNERSHIP-FLIP",message:`\`${n}\` is ${r}; ownership cannot change. ${s}`,where:"set"})}u(Ry,"ownershipFlipError");function Bw(n,i){return new I({code:"VGPU-R4-GROUP-CLAIMED",message:`group ${i} of '${n}' is claimed; set() cannot update it.`,fix:`Call set() first, or build from ${n}.layout(${i}); pass dynamic offsets to p.draw().`,where:`${n}.set`})}u(Bw,"claimedGroupSetError");function $w(n,i,r,s){return new I({code:"VGPU-R4-GROUP-INCOMPATIBLE",message:`claimed group ${i} in '${n}' is incompatible: ${r}.`,fix:`Build from ${n}.layout(${i}, { dynamicOffsets? }) then call ${n}.group(${i}, bindGroup).`,where:`${n}.group`,cause:s})}u($w,"claimedGroupIncompatibleError");function ul(n,i,r){return new I({code:"VGPU-R4-GROUP-VALIDATION",message:`WebGPU rejected claimed group ${i} in '${n}'.`,fix:`Build from ${n}.layout(${i}); pass offsets via p.draw(draw, { offsets: { ${i}: [...] } }).`,where:`${n}.draw`,cause:r,detail:{drawLabel:n,group:i}})}u(ul,"claimedGroupNativeValidationError");function rv(n,i){return new I({code:"VGPU-BLEND-INVALID",message:`Invalid blend '${String(i)}' in '${n}'.`,fix:'Use "alpha", "additive", "premultiplied", or { color, alpha? } components.',where:"draw"})}u(rv,"blendInvalidError");function lv(n,i){return new I({code:"VGPU-BLEND-CONSTANT-INVALID",message:`Invalid blendConstant in '${n}': ${i}`,fix:'Use [r, g, b, a] finite numbers with a blend whose color or alpha uses "constant"/"one-minus-constant"; omit it to keep the pass default (0, 0, 0, 0).',where:"draw"})}u(lv,"blendConstantInvalidError");function Vw(n,i){return new I({code:"VGPU-BUNDLE-BLEND-CONSTANT",message:`bundle '${n}' cannot record draw '${i}': blendConstant is render-pass state and render bundle encoders cannot set it.`,fix:"Encode the draw with p.draw(...) in a frame pass, or drop blendConstant from the draw.",where:"bundle"})}u(Vw,"bundleBlendConstantError");function sv(n,i){return new I({code:"VGPU-WRITEMASK-INVALID",message:`Invalid writeMask ${i} in '${n}'.`,fix:"Use an array of r/g/b/a; omit it for all channels.",where:"draw"})}u(sv,"writeMaskInvalidError");function kd(n,i,r="draw"){return new I({code:"VGPU-COLORS-INVALID",message:`Invalid colors in '${n}': ${i}`,fix:"Use one { blend?, writeMask? } or null entry per color attachment of the target, aligned by index; omit colors to apply the top-level blend/writeMask to every attachment.",where:r})}u(kd,"colorsInvalidError");function qw(n,i){return new I({code:"VGPU-CULL-INVALID",message:`Invalid cull '${String(i)}' in '${n}'.`,fix:'Use "none", "front", or "back"; omit it for no culling.',where:"draw"})}u(qw,"cullInvalidError");function Fw(n,i){return new I({code:"VGPU-FRONTFACE-INVALID",message:`Invalid frontFace '${String(i)}' in '${n}'.`,fix:'Use "ccw" or "cw"; omit it for counter-clockwise.',where:"draw"})}u(Fw,"frontFaceInvalidError");function uv(n,i){return new I({code:"VGPU-UNCLIPPED-DEPTH-INVALID",message:`Invalid unclippedDepth in '${n}': ${i}`,fix:'Use a boolean. unclippedDepth: true needs the "depth-clip-control" device feature — request it with init({ requiredFeatures: ["depth-clip-control"] }) on an adapter that supports it. Omit the option to keep depth clipping.',where:"draw"})}u(uv,"unclippedDepthInvalidError");function qn(n,i){return new I({code:"VGPU-DEPTH-INVALID",message:`Invalid depth in '${n}': ${i}`,fix:'Use false or { write?, compare?, bias?, biasSlopeScale?, biasClamp? }; omit it for { write: true, compare: "less-equal" }.',where:"draw"})}u(qn,"depthInvalidError");function Cr(n,i,r="draw"){return new I({code:"VGPU-STENCIL-INVALID",message:`Invalid stencil in '${n}': ${i}`,fix:`Use { front?, back?, readMask?, writeMask?, ref? } with GPUCompareFunction/GPUStencilOperation faces and u32 masks, against a target whose depth format has a stencil aspect (depth: "depth24plus-stencil8"); omit it for WebGPU's pass-through defaults.`,where:r})}u(Cr,"stencilInvalidError");function Hw(n,i){return new I({code:"VGPU-BUNDLE-STENCIL-REF",message:`bundle '${n}' cannot record draw '${i}': stencil.ref is render-pass state and render bundle encoders cannot set it.`,fix:"Encode the draw with p.draw(...) in a frame pass, or drop ref from the draw's stencil.",where:"bundle"})}u(Hw,"bundleStencilReferenceError");function _o(n,i,r="draw"){return new I({code:"VGPU-MULTISAMPLE-INVALID",message:`Invalid multisample in '${n}': ${i}`,fix:"Use { alphaToCoverage?, mask? }: alphaToCoverage needs a target created with msaa: true, and mask must be an integer in [0, 0xFFFFFFFF] (bits above the target's sampleCount are ignored). Omit multisample for full-coverage defaults.",where:r})}u(_o,"multisampleInvalidError");function po(n,i,r="draw"){return new I({code:"VGPU-CONSTANTS-INVALID",message:`Invalid constants in '${n}': ${i}`,fix:"Key WGSL `override` constants by name, or by the decimal string of N when the declaration has @id(N); values are finite numbers or booleans, converted to the override's WGSL type (bool/i32/u32/f32/f16). Every override without a default value must be provided. Omit constants to keep the WGSL defaults.",where:r})}u(po,"constantsInvalidError");function So(n,i,r="draw"){return new I({code:"VGPU-ENTRY-INVALID",message:`Invalid entry in '${n}': ${i}`,fix:"Name an entry point declared in the shader with the matching stage — { vertex?, fragment? } strings for draw, one @compute name string for compute. Omit entry (or a field) to use the first entry point of that stage.",where:r})}u(So,"entryInvalidError");function ca(n,i,r){return new I({code:"VGPU-INDIRECT-INVALID",message:`Invalid indirect in '${n}': ${i}`,fix:"Pass a storage buffer created with storage(gpu, bytes, { indirect: true }) — bare, or as { buffer, offset? } with a 4-aligned byte offset — sized so the GPU-read arguments fit: 16 bytes for drawIndirect, 20 for drawIndexedIndirect, 12 for dispatchWorkgroupsIndirect. Omit indirect to use CPU-side counts.",where:r})}u(ca,"indirectInvalidError");function jw(){return new I({code:"VGPU-PASS-PRESERVE-MSAA",message:"clear:false cannot preserve MSAA; use a non-MSAA target.",fix:"Use non-MSAA for accumulation.",where:"Frame.pass"})}u(jw,"passPreserveMsaaError");function ov(n,i="expected a number in [0, 1].",r='Use 1 (default), or 0 with depth: { compare: "greater" } for reversed-Z.'){return new I({code:"VGPU-PASS-CLEARDEPTH-INVALID",message:`clearDepth received ${String(n)}; ${i}`,fix:r,where:"Frame.pass"})}u(ov,"passClearDepthInvalidError");function Fn(n){return new I({code:"VGPU-PASS-VIEWPORT-INVALID",message:`Invalid viewport: ${n}`,fix:"Use { x?, y?, width, height, minDepth?, maxDepth? } finite numbers within device limits; omit it for the full target.",where:"Frame.pass"})}u(Fn,"passViewportInvalidError");function Ed(n){return new I({code:"VGPU-PASS-SCISSOR-INVALID",message:`Invalid scissor: ${n}`,fix:"Use [x, y, width, height] non-negative integers with x + width and y + height within the target's current pixel size; omit it for the full target.",where:"Frame.pass"})}u(Ed,"passScissorInvalidError");function Pw(){return new I({code:"VGPU-PASS-PRESERVE-CLEARDEPTH",message:"clear:false preserves depth; clearDepth cannot apply.",fix:"Remove clearDepth, or let the pass clear.",where:"Frame.pass"})}u(Pw,"passPreserveClearDepthError");function cv(n){return new I({code:"VGPU-PASS-CLEARSTENCIL-INVALID",message:`clearStencil ${n}`,fix:`Use an integer in [0, 0xFFFFFFFF] on a target whose depth format has a stencil aspect, e.g. depth: "depth24plus-stencil8"; the value is masked to the stencil aspect's bit width.`,where:"Frame.pass"})}u(cv,"passClearStencilInvalidError");function Yw(){return new I({code:"VGPU-PASS-PRESERVE-CLEARSTENCIL",message:"clear:false preserves stencil; clearStencil cannot apply.",fix:"Remove clearStencil, or let the pass clear.",where:"Frame.pass"})}u(Yw,"passPreserveClearStencilError");function da(n,i,r="Frame.pass"){return new I({code:"VGPU-PASS-DEPTH-READONLY",message:`depthReadOnly ${n}`,fix:i,where:r})}u(da,"passDepthReadOnlyError");function Iw(){return new I({code:"VGPU-PASS-DEPTH-READONLY-MSAA",message:`depthReadOnly cannot read an MSAA target's depth: multisampled depth is stored with storeOp "discard", so a read-only pass tests against discarded contents.`,fix:"Use a non-MSAA target for read-only depth, or drop depthReadOnly and let the pass own its depth.",where:"Frame.pass"})}u(Iw,"passDepthReadOnlyMsaaError");function Dr(n,i,r="timer"){return new I({code:"VGPU-TIMER-INVALID",message:`Invalid timer use: ${n}`,fix:i,where:r})}u(Dr,"timerInvalidError");function Xw(n,i){return new I({code:"VGPU-TIMER-CAPACITY",message:`frame exceeds ${n} timed spans; a timer holds one timestamp query set and WebGPU createQuerySet requires count <= ${i} (2 queries per span).`,fix:"Time fewer passes per frame, or spread timing across frames.",where:"Frame.pass"})}u(Xw,"timerCapacityError");function Mr(n,i,r="visibility"){return new I({code:"VGPU-VIS-INVALID",message:`Invalid visibility use: ${n}`,fix:i,where:r})}u(Mr,"visibilityInvalidError");function Qw(n,i){return new I({code:"VGPU-VIS-CAPACITY-LIMIT",message:`capacity received ${String(n)}; expected an integer in [1, ${i}] — a visibility instance holds one occlusion query set and WebGPU createQuerySet requires count <= ${i}.`,fix:`Use visibility(gpu, { capacity }) with an integer capacity of at most ${i} (default 64), or create several visibility instances.`,where:"visibility"})}u(Qw,"visibilityCapacityLimitError");function Kw(n){return new I({code:"VGPU-VIS-CAPACITY",message:`frame uses more than the declared ${n} occlusion query slot(s); the query set is bound to this frame's pass descriptors and cannot grow mid-frame.`,fix:"Raise visibility(gpu, { capacity }) (max 4096), or dispose() unused query handles so fewer slots are needed per frame.",where:"FramePass.occlusion"})}u(Kw,"visibilityCapacityError");function Zw(n){return new I({code:"VGPU-VIS-LABEL-DUPLICATE",message:`query label '${n}' is already live on this visibility instance.`,fix:"Reuse the existing handle — vis.query(label) handles are stable, created once outside the loop — or dispose() the old handle first, or pick a distinct label.",where:"Visibility.query"})}u(Zw,"visibilityLabelDuplicateError");function Gd(n,i){return new I({code:"VGPU-VIS-DISPOSED",message:`the ${n} is disposed.`,fix:n==="visibility"?"Create a new instance with visibility(gpu).":"Create a new handle with vis.query(label).",where:i})}u(Gd,"visibilityDisposedError");function Ww(){return new I({code:"VGPU-VIS-NO-DEPTH",message:'visibility is set, but the pass target has no depth attachment; without depth testing an occlusion query passes for anything rasterized, so it always reports "visible" and is useless for culling.',fix:"Create the target with depth: true (or a depth format), or drop visibility from this pass.",where:"Frame.pass"})}u(Ww,"visibilityNoDepthError");function Jw(){return new I({code:"VGPU-QUERY-NO-VISIBILITY",message:"occlusion() needs the pass to be opened with a visibility instance; the render pass has no occlusionQuerySet to write into.",fix:"Open the pass with f.pass({ target, visibility: vis }, ...) using the visibility(gpu) instance that created the query handle.",where:"FramePass.occlusion"})}u(Jw,"queryNoVisibilityError");function e3(){return new I({code:"VGPU-QUERY-NESTED",message:"occlusion() cannot nest inside an active occlusion() body; WebGPU allows one active occlusion query per pass at a time.",fix:"Encode each occlusion scope sequentially: p.occlusion(a, ...); p.occlusion(b, ...).",where:"FramePass.occlusion"})}u(e3,"queryNestedError");function t3(n){return new I({code:"VGPU-QUERY-DUPLICATE",message:`query '${n}' was already used this frame; a slot holds one result per frame, so reuse would silently overwrite it.`,fix:`Use one handle per measured object per frame, e.g. vis.query("${n}-2") for a second scope.`,where:"FramePass.occlusion"})}u(t3,"queryDuplicateError");function Bd(n="Frame.pass"){return new I({code:"VGPU-TARGET-REQUIRED",message:"Target required. Fix: pass surface(gpu, canvas) or target(gpu, { size }) as { target }.",where:n})}u(Bd,"targetRequiredError");function En(n,i,r,s){return new I({code:n,message:`${n}: ${r}`,fix:s,where:i})}u(En,"meshError");function vt(n,i){return En("VGPU-MESH-LAYOUT-INVALID",n,i,"Fix attributes/formats/offsets; use non-numeric names and 4-aligned stride <= 2048.")}u(vt,"meshLayoutInvalidError");function fv(n,i){return En("VGPU-MESH-LIMIT-EXCEEDED",n,i,"Use <= 8 buffers and <= 16 attributes (or the device limits).")}u(fv,"meshLimitExceededError");function dv(n,i){return En("VGPU-MESH-LOCATION-CONFLICT",n,`Duplicate geometry @location(${i}).`,"Use unique locations, or omit them for name matching.")}u(dv,"meshLocationConflictError");function Dy(n,i){return En("VGPU-MESH-DATA-MISALIGNED",n,i,"Fix: repack data, set matching stride, or give raw buffers an explicit count.")}u(Dy,"meshDataMisalignedError");function ol(n,i){return En("VGPU-MESH-RANGE-INVALID",n,i,"Use index ranges for indexed geometries, vertex ranges otherwise, within geometry counts.")}u(ol,"meshRangeInvalidError");function Nr(n,i){return En("VGPU-MESH-WRITE-RANGE",n,i,"Write within the buffer byteLength, or create a larger geometry.")}u(Nr,"meshWriteRangeError");function n3(n,i,r=[]){return En("VGPU-MESH-ATTRIBUTE-UNMATCHED",n,`Geometry attribute '${i}' has no shader input.`,`Use shader name${r.length?` (${r.join(",")})`:""} or { location:n }.`)}u(n3,"meshAttributeUnmatchedError");function i3(n,i,r){return En("VGPU-MESH-ATTRIBUTE-UNMATCHED",n,`Geometry attribute '${i}' matches locations ${r.join(",")}.`,"Rename inputs or set { location:n }.")}u(i3,"meshAttributeAmbiguousError");function a3(n,i,r=[]){return En("VGPU-MESH-INPUT-MISSING",n,`Geometry lacks shader input '${i}'.`,`Add/remove it. Geometry attributes: ${r.join(",")||"none"}.`)}u(a3,"meshInputMissingError");function r3(n,i,r,s){return En("VGPU-MESH-FORMAT-MISMATCH",n,`Attribute '${i}' ${r} != shader ${s}.`,"Match the float/sint/uint shader base type; widths may differ.")}u(r3,"meshFormatMismatchError");function l3(n){return new I({code:"VGPU-PIPELINE-LAYOUT-GAP",message:`Pipeline bind group ${n} is missing.`,fix:"Use consecutive @group() indices starting at 0.",where:"pipeline layout"})}u(l3,"pipelineLayoutGapError");function ps(n,i,r){return new I({code:"VGPU-COMPILE-FAILED",message:"WebGPU pipeline compilation failed.",fix:"Check WGSL, vertex layouts, and target signature.",where:n,cause:i,detail:r?{signature:r}:void 0})}u(ps,"compileFailedError");function hv(n){return new I({code:"VGPU-COMPILE-DISPOSED",message:"GPU disposed during pipeline compilation.",where:n})}u(hv,"compileDisposedError");function go(n,i){return new I({code:"VGPU-COMPILE-SIGNATURE-INVALID",message:`Invalid TargetSignature: ${i}`,fix:"Pass { colors, depth?, sampleCount?:1|4 } or a Target.",where:n})}u(go,"compileSignatureInvalidError");function s3(n){return new I({code:"VGPU-TARGET-DEPTH-STENCIL-ONLY",message:`depth received '${n}'; stencil-only depth targets are not supported yet.`,fix:'Use a format with a depth aspect such as "depth24plus" or "depth24plus-stencil8".',where:"target"})}u(s3,"targetStencilOnlyDepthError");function My(){return new I({code:"VGPU-TARGET-SIZE-REQUIRED",message:"Target size required. Fix: target(gpu, { size: [w,h] }); update surface-derived targets in onResize.",where:"target"})}u(My,"targetSizeRequiredError");function kh(n){return new I({code:"VGPU-SURFACE-NOT-IN-FRAME",message:"Surface targets are only available inside frame(gpu).",fix:"surface passes must run inside frame(gpu, ...); precompile against an offscreen target(gpu, ...) instead",where:n})}u(kh,"surfaceNotInFrameError");function u3(){return new I({code:"VGPU-SURFACE-CONTEXT",message:"Canvas WebGPU context failed. Fix: check navigator.gpu and remove any existing 2d/webgl context.",where:"surface"})}u(u3,"surfaceContextError");function o3(n){return new I({code:"VGPU-SURFACE-DUPLICATE",message:`Canvas already has surface${n?` '${n}'`:""}. Fix: reuse or dispose it.`,where:"surface"})}u(o3,"surfaceDuplicateError");function c3(n){return new I({code:"VGPU-SURFACE-DISPOSED",message:`Surface '${n??"surface"}' is disposed. Fix: call surface(gpu, canvas).`,where:"surface"})}u(c3,"surfaceDisposedError");function f3(){return new I({code:"VGPU-SURFACE-AUTORESIZE-UNSUPPORTED",message:"autoResize needs clientWidth. Fix: call surface.resize([w,h]) for OffscreenCanvas; onResize still fires.",where:"surface"})}u(f3,"surfaceAutoResizeUnsupportedError");function d3(n){return new I({code:"VGPU-SURFACE-RESIZE-REENTRANT",message:`Cannot resize this surface${n?` '${n}'`:""} in onResize. Fix: resize derived targets only.`,where:"surface.resize"})}u(d3,"surfaceResizeReentrantError");function h3(n){return new I({code:"VGPU-CLEAR-COLOR-INVALID",message:`Invalid ${n}: expected four finite numbers.`,fix:"Assign [r, g, b, a] or a GPUColor object ({ r, g, b, a }).",where:n})}u(h3,"clearColorInvalidError");function m3(n){return new I({code:"VGPU-CLOCK-DELTA-INVALID",message:`clock.advance() received ${String(n)}; expected a finite, non-negative number of seconds.`,fix:"Pass the elapsed seconds, e.g. clock(gpu).advance(1 / 60); use frame(gpu) alone to advance with wall-clock time.",where:"clock.advance"})}u(m3,"clockDeltaInvalidError");function Oy(){return new I({code:"VGPU-FRAME-REENTRANT",message:"Nested frame(gpu) is invalid. Fix: queue work for the next frame.",where:"frame"})}u(Oy,"frameReentrantError");function p3(n,i){return new I({code:"VGPU-QUERY-READBACK",message:`${n} dropped a query readback: ${_3(i)}`,fix:"Usually a lost or destroyed device: recreate the gpu (and the timer/visibility instance) before reading queries again. Results resume on the next successful readback; the frame itself is unaffected.",where:"QueryRing.onSubmitted",cause:i})}u(p3,"queryReadbackError");function mv(n){return new I({code:"VGPU-FRAME-CANCELED",message:"the frame was canceled; its command encoder was dropped and nothing more can be encoded or submitted on it.",fix:"Open a new frame(gpu) for further work; cancel() is the last operation on a frame.",where:n})}u(mv,"frameCanceledError");function g3(n){return new I({code:"VGPU-FRAME-PASS-ACTIVE",message:"the frame cannot be canceled while a pass callback is active.",fix:"Return from the frame.pass(...) callback first, then call frame.cancel(); this keeps pass descriptor resources alive until the pass is closed.",where:n})}u(g3,"framePassActiveError");function b3(n){return new I({code:"VGPU-FRAME-SUBMITTED",message:"the frame was already submitted; submitted GPU work cannot be canceled.",fix:"Call cancel() only on a frame you decided not to submit; the frame you did submit needs no cleanup.",where:n})}u(b3,"frameAlreadySubmittedError");function Jn(n,i,r){return new I({code:"VGPU-R1-BINDING-INCOMPATIBLE-RESOURCE",message:`binding \`${n.name}\` @group(${n.group}) @binding(${n.binding}) needs ${i}.`,fix:r,where:"set"})}u(Jn,"incompatibleResourceError");function et(n,i,r){return new I({code:"VGPU-RING1-UNSUPPORTED",message:i,fix:r,where:n})}u(et,"unsupportedError");function bo(n){return S3(n)&&n.version!==1?new I({code:"VGPU-SHADER-SOURCE-INVALID",message:`VGPU-SHADER-SOURCE-INVALID: unsupported ShaderSource v${String(n.version)}; expected v1. Fix: update vgpu or regenerate it.`,where:"shader source"}):new I({code:"VGPU-SHADER-SOURCE-INVALID",message:`VGPU-SHADER-SOURCE-INVALID: expected WGSL or { version, wgsl }, got ${x3(n)}. Fix: configure @vgpu/wgsl loader-vite or loader-webpack.`,where:"shader source"})}u(bo,"malformedShaderSourceError");function v3(n){return new I({code:"VGPU-R1-STORAGE-ALIASING",message:"`src` and writable `dst` alias. Fix: alternate them with pingPongStorage(gpu).",where:n})}u(v3,"writableStorageAliasingError");function y3(n){return new I({code:"VGPU-R1-SHARED-UNIFORMS-LAYOUT-MISMATCH",message:`Uniform '${n.bindingName}' layout ${n.adoptedLayout} from ${n.adoptedSource} != ${n.incomingLayout} from ${n.incomingSource}. Fix: align structs or split uniforms.`,where:"uniforms"})}u(y3,"sharedUniformLayoutMismatchError");function _3(n){return n instanceof Error?`${n.name}: ${n.message}`:String(n)}u(_3,"describeCause");function S3(n){return typeof n=="object"&&n!==null&&"version"in n}u(S3,"hasVersion");function x3(n){if(typeof n!="object"||n===null)return typeof n;try{const i=JSON.stringify(n);return i.length>80?`${i.slice(0,77)}...`:i}catch{return"object"}}u(x3,"previewShaderSource");function w3(n,i){switch(i.kind){case"sampler":return`${n}.set({${i.name}:sampler(gpu)})`;case"texture":return`${n}.set({${i.name}:scene.color})`;case"buffer":return i.addressSpace==="uniform"?`${n}.set({${i.name}:{ /* values */ }})`:`${n}.set({${i.name}:buffer})`;default:return`${n}.set({${i.name}:resource})`}}u(w3,"missingBindingFix");const pv=["scheduler","resource","service"];function Qs(n){return{name:n}}u(Qs,"serviceToken");const Uy=new WeakMap;function E3(n){const i=Uy.get(n);if(!i)throw new I({code:"VGPU-GPU-FOREIGN",message:"This object was not created by init(); it has no vgpu kernel.",fix:"Pass the gpu returned by init() from vgpu, vgpu/node or vgpu/mock.",where:"gpu"});return i}u(E3,"kernelOf");var ma,Os,pa,Br,ga,ba;const hm=class hm{constructor(i){M(this,"device");V(this,ma,new Map);V(this,Os,new Map(pv.map(i=>[i,new Set])));V(this,pa,new Set);V(this,Br,new Set);V(this,ga,new Set);V(this,ba,!1);this.device=i}get disposed(){return y(this,ba)}service(i,r){const s=y(this,ma).get(i);if(s!==void 0)return s;const c=r(this);return y(this,ma).set(i,c),c}peekService(i){return y(this,ma).get(i)}own(i,r){const s=y(this,Os).get(i);return s.add(r),()=>{s.delete(r)}}addErrorListener(i){return y(this,pa).add(i),()=>{y(this,pa).delete(i)}}reportError(i){if(y(this,ba))return Promise.resolve();const r=Promise.resolve().then(()=>{const s=[...y(this,pa)];if(!s.length){console.error(i);return}for(const c of s)try{c(i)}catch(d){console.error(d)}});return this.trackDelivery(r)}trackDelivery(i){const r=Promise.resolve(i).then(()=>{},s=>{console.error(s)});return y(this,Br).add(r),r.finally(()=>y(this,Br).delete(r)),r}registerSettledSource(i){return y(this,ga).add(i),()=>{y(this,ga).delete(i)}}async settled(){const i=[...y(this,Br),...[...y(this,ga)].flatMap(r=>r())];await Promise.allSettled(i)}dispose(){if(!y(this,ba)){q(this,ba,!0);for(const i of pv){const r=y(this,Os).get(i);for(const s of[...r])s();r.clear()}y(this,ma).clear(),y(this,ga).clear(),y(this,pa).clear(),this.device.dispose()}}};ma=new WeakMap,Os=new WeakMap,pa=new WeakMap,Br=new WeakMap,ga=new WeakMap,ba=new WeakMap,u(hm,"KernelImpl");let $d=hm;function zy(n){const i=new $d(n),r={device:n,gpu:n.gpu,get disposed(){return i.disposed},onError:u(s=>i.addErrorListener(s),"onError"),settled:u(()=>i.settled(),"settled"),dispose:u(()=>{i.dispose()},"dispose")};return Uy.set(r,i),r}u(zy,"attachKernel");async function T3(n,i={},r){return zy(await A3(n,i,r))}u(T3,"createCoreGpu");async function A3(n,i,r){return i.adapter||r?(i.adapter??r()).requestDevice(i):R3(i)}u(A3,"createDevice");async function R3(n){var c;const r=await((c=globalThis.navigator.gpu)==null?void 0:c.requestAdapter({powerPreference:n.powerPreference}));if(!r)throw et("init","navigator.gpu.requestAdapter() returned null.");Xx(r.features,n.requiredFeatures);const s=await r.requestDevice({requiredFeatures:n.requiredFeatures,requiredLimits:n.requiredLimits});return new Es(s,r.info??null)}u(R3,"requestBrowserDevice");function He(n,i){n.assertUsable(i)}u(He,"assertDeviceUsable");function Vd(n,i){n.assertUsable(i)}u(Vd,"assertBufferUsable");async function D3(n){if(!M3(n))throw O3("VGPU-INIT-DEVICE-INVALID","Invalid external GPUDevice shape.");const i=new Es(n,null,"external");await Promise.resolve();try{return He(i,"initFromDevice"),zy(i)}catch(r){throw i.dispose(),r}}u(D3,"initFromDevice");function M3(n){if(typeof n!="object"&&typeof n!="function"||n===null)return!1;try{const i=n;return(typeof i.queue=="object"||typeof i.queue=="function")&&i.queue!==null&&typeof i.createBuffer=="function"&&typeof i.createCommandEncoder=="function"&&!!i.lost&&typeof i.lost.then=="function"}catch{return!1}}u(M3,"isGPUDeviceShape");function O3(n,i){return new I({code:n,message:i,where:"initFromDevice"})}u(O3,"initError");const Gh=Symbol("vgpu.bindingResource");function U3(n){return typeof(typeof n=="object"&&n!==null?n[Gh]:void 0)=="function"?n:void 0}u(U3,"bindingResourceOf");const cl=Symbol("vgpu.geometry.layoutResolver");function mt(n,i){const r=E3(n);if(r.disposed)throw Cy(i);return r}u(mt,"liveKernel");function Cy(n){return new I({code:"VGPU-GPU-DISPOSED",message:`${n}() ran after gpu.dispose(); the device and everything it owned are gone.`,fix:"Create resources before disposing the gpu, or init() a new one.",where:n})}u(Cy,"gpuDisposedError");function Ny(n,i){let r=u(()=>{},"release");const s=i({trackSettled:u(c=>{n.trackDelivery(c)},"trackSettled"),errorSink:u(c=>n.reportError(c),"errorSink"),onDispose:u(()=>{r()},"onDispose")});return r=n.own("resource",()=>s.dispose()),s}u(Ny,"ownQueryFeature");function Ks(n,i,r,s){const c=n.own("resource",()=>r(i));return s==null||s(c),i}u(Ks,"ownResource");var va,$r,Vr,Us,ya,Oi;const mm=class mm{constructor(i,r){M(this,"vertexCount");M(this,"indexCount");M(this,"instanceCount");M(this,"vertexBuffers");M(this,"indexBuffer");M(this,"indexFormat");M(this,"vertexBufferLayouts");M(this,"topology");M(this,"stripIndexFormat");M(this,"buffers");V(this,va);V(this,$r);V(this,Vr);V(this,Us,new Map);V(this,ya,new Set);V(this,Oi,!1);const s="geometry";if(r.buffers.length>8)throw fv(s,`${r.buffers.length} vertex buffers exceed limit 8.`);let c=0;const d=new Set,h=r.buffers.map((A,C)=>{const L=L3(i,A,`${s}.buffers[${C}]`);c+=L.attributes.length;for(const H of L.attributes)if(H.location!==void 0){if(d.has(H.location))throw dv(`${s}.buffers[${C}]`,H.location);d.add(H.location)}return L}),m=i.gpu.limits.maxVertexAttributes;if(c>m)throw fv(s,`${c} attributes exceed device limit ${m}.`);const g=r.topology??"triangle-list";if(!B3.has(g))throw vt(s,`Invalid topology: ${String(g)}.`);const b=k3(i,r,s),_=bv(h,"vertex"),x=bv(h,"instance");vv(h,"vertex",r.vertexCount??_,s),vv(h,"instance",r.instanceCount??x,s),Td(s,"vertexCount",r.vertexCount,_),Td(s,"instanceCount",r.instanceCount,x),Td(s,"indexCount",r.indexCount,b.count),this.topology=g,this.stripIndexFormat=g.endsWith("strip")?b.format:void 0,q(this,Vr,h),this.vertexBufferLayouts=Object.freeze(h.map(A=>A.layout)),this.vertexBuffers=Object.freeze(h.map(A=>A.gpu)),this.buffers=Object.freeze(h.map((A,C)=>new qd(`${s}.buffers[${C}]`,A))),this.vertexCount=r.vertexCount??_,this.instanceCount=r.instanceCount??x,this.indexBuffer=b.gpu,this.indexFormat=b.format,this.indexCount=r.indexCount??b.count,q(this,va,b.owned),q(this,$r,b.byteLength),G3(this)}[cl](i,r){if(y(this,Oi))throw vt(r,"Geometry is destroyed; create a live geometry.");const s=i.map(b=>`${b.name}:${b.location}:${xo(b.type)}`).join("|"),c=y(this,Us).get(s);if(c)return c;const d=new Set,h=y(this,Vr).flatMap(b=>b.attributes.map(_=>_.name)),m=y(this,Vr).map(b=>{const _=[...b.layout.attributes],x=b.attributes.map((A,C)=>{const L=A.location===void 0?i.filter(J=>J.name===A.name):[];if(A.location===void 0&&L.length===0)throw n3(r,A.name,i.map(J=>J.name));if(L.length>1)throw i3(r,A.name,L.map(J=>J.location));const H=A.location??L[0].location;if(d.has(H))throw dv(r,H);d.add(H);const P=i.find(J=>J.location===H);if(P&&q3(A.format)!==xo(P.type))throw r3(r,A.name,A.format,xo(P.type));return Object.freeze({..._[C],shaderLocation:H})});return Object.freeze({arrayStride:b.layout.arrayStride,...b.layout.stepMode?{stepMode:b.layout.stepMode}:{},attributes:Object.freeze(x)})});for(const b of i)if(!d.has(b.location))throw a3(r,b.name,h);const g=Object.freeze(m);return y(this,Us).set(s,g),g}slice(i={}){return new Fd(this,i)}write(i,r=0){const s=this.buffers[0];if(!s)throw Nr("geometry.write","No vertex buffer 0; add one before writing.");s.write(i,r)}writeIndices(i,r=0){if(y(this,Oi))throw Nr("geometry.writeIndices","Geometry is destroyed; create a new geometry before writing.");if(!y(this,va)||y(this,$r)===void 0)throw Nr("geometry.writeIndices","No owned index buffer; write caller-owned buffers directly.");ky("geometry.writeIndices",y(this,$r),i.byteLength,r),y(this,va).write(i,r)}destroy(){var i;if(!y(this,Oi)){q(this,Oi,!0);for(const r of this.buffers)r.destroyOwned();(i=y(this,va))==null||i.destroy();for(const r of[...y(this,ya)])r();y(this,ya).clear()}}onDestroy(i){return y(this,Oi)?(i(),()=>{}):(y(this,ya).add(i),()=>{y(this,ya).delete(i)})}};va=new WeakMap,$r=new WeakMap,Vr=new WeakMap,Us=new WeakMap,ya=new WeakMap,Oi=new WeakMap,u(mm,"Geometry");let zo=mm;var zs;const pm=class pm{constructor(i,r){M(this,"where");M(this,"inner");M(this,"gpu");M(this,"stride");M(this,"stepMode");V(this,zs,{destroyed:!1});this.where=i,this.inner=r,this.gpu=r.gpu,this.stride=r.stride,this.stepMode=r.stepMode,Object.freeze(this)}write(i,r=0){if(y(this,zs).destroyed)throw Nr(this.where,"Geometry is destroyed; create a new geometry before writing.");if(!this.inner.owned||this.inner.byteLength===void 0)throw Nr(this.where,"Caller-owned buffer; write it directly.");ky(this.where,this.inner.byteLength,Ly(i),r),this.inner.owned.write(i,r)}destroyOwned(){var i;y(this,zs).destroyed=!0,(i=this.inner.owned)==null||i.destroy()}};zs=new WeakMap,u(pm,"InternalGeometryBuffer");let qd=pm;const gm=class gm{constructor(i,r){M(this,"geometry");M(this,"vertexCount");M(this,"indexCount");M(this,"instanceCount");M(this,"vertexBuffers");M(this,"indexBuffer");M(this,"indexFormat");M(this,"vertexBufferLayouts");M(this,"topology");M(this,"stripIndexFormat");M(this,"firstIndex");M(this,"baseVertex");M(this,"firstVertex");if(this.geometry=i,this.vertexBuffers=i.vertexBuffers,this.indexBuffer=i.indexBuffer,this.indexFormat=i.indexFormat,this.vertexBufferLayouts=i.vertexBufferLayouts,this.topology=i.topology,this.stripIndexFormat=i.stripIndexFormat,i.indexBuffer){if(r.firstVertex!==void 0||r.vertexCount!==void 0)throw ol("geometry.slice","Indexed slice needs firstIndex/indexCount/baseVertex; omit vertex range fields.");const s=r.firstIndex??0,c=i.indexCount??0,d=r.indexCount??c-s;Mi("geometry.slice","firstIndex",s,c),Mi("geometry.slice","indexCount",d,c-s),Mi("geometry.slice","baseVertex",r.baseVertex??0,Number.MAX_SAFE_INTEGER),this.firstIndex=s,this.indexCount=d,this.baseVertex=r.baseVertex??0,this.vertexCount=i.vertexCount}else{if(r.firstIndex!==void 0||r.indexCount!==void 0||r.baseVertex!==void 0)throw ol("geometry.slice","Non-indexed slice needs firstVertex/vertexCount; omit index range fields.");const s=r.firstVertex??0,c=i.vertexCount??0,d=r.vertexCount??c-s;Mi("geometry.slice","firstVertex",s,c),Mi("geometry.slice","vertexCount",d,c-s),this.firstVertex=s,this.vertexCount=d,this.indexCount=i.indexCount}Mi("geometry.slice","instanceCount",r.instanceCount??i.instanceCount??0,Number.MAX_SAFE_INTEGER),this.instanceCount=r.instanceCount??i.instanceCount,Object.freeze(this)}[cl](i,r){return this.geometry[cl](i,r)}};u(gm,"InternalGeometrySlice");let Fd=gm;function z3(n,i){const r=mt(n,"geometry"),s=C3(i)?i.build(r.device):i;return N3(r,new zo(r.device,s))}u(z3,"geometry");function C3(n){return"build"in n&&typeof n.build=="function"}u(C3,"isRecipe");function N3(n,i){return Ks(n,i,r=>r.destroy(),r=>{i.onDestroy(r)})}u(N3,"ownGeometry");function gv(n){if(n==="unorm10-10-10-2"||n==="unorm8x4-bgra")return 4;const i=/^(float|uint|sint|unorm|snorm)(8|16|32)(?:x([234]))?$/.exec(n);if(!i)return 0;const[,r,s,c]=i;return(s==="32"?/norm/.test(r):!c||c==="3"||s==="8"&&r==="float")?0:Number(s)/8*Number(c??1)}u(gv,"formatByteSize");function L3(n,i,r){var x;if(i.data!==void 0&&i.buffer!==void 0)throw vt(r,"Choose data or buffer, not both.");const s=i.stepMode??"vertex";if(s!=="vertex"&&s!=="instance")throw vt(r,`Invalid stepMode: ${String(s)}.`);const c=[],d=[];let h=0;for(const[A,C]of Object.entries(i.attributes)){if(/^\d+$/.test(A))throw vt(r,`Attribute '${A}' is numeric; use a non-numeric name.`);const L=typeof C=="string"?{format:C}:C,H=gv(L.format);if(!H)throw vt(r,`Unknown GPUVertexFormat '${L.format}'.`);const P=L.offset??h,J=Math.min(4,H);if(!Number.isInteger(P)||P<0||P%J!==0)throw vt(r,`Attribute '${A}' offset ${String(P)} needs ${J}-byte alignment.`);if(L.location!==void 0&&(!Number.isInteger(L.location)||L.location<0||L.location>=n.gpu.limits.maxVertexAttributes))throw vt(r,`Location ${String(L.location)} for '${A}' is outside limit ${n.gpu.limits.maxVertexAttributes}.`);c.push({shaderLocation:L.location??c.length,offset:P,format:L.format}),d.push({name:A,format:L.format,location:L.location}),h+=H}const m=i.stride??V3(h);if(!Number.isInteger(m)||m<=0||m>2048||m%4!==0)throw vt(r,`Stride ${String(m)} must be 4-aligned in [4,2048].`);for(const[A,C]of c.entries()){const L=gv(C.format);if(C.offset+L>m)throw vt(r,`Attribute '${(x=d[A])==null?void 0:x.name}' (${C.offset}+${L}) exceeds stride ${m}.`)}const g=i.data?Ly(i.data):void 0;if(g!==void 0&&g%m!==0)throw Dy(r,`Data byteLength ${g} is not divisible by stride ${m}.`);const b=i.data!==void 0?n.createBuffer({label:i.label,size:Math.max(4,g??0),usage:["vertex","copy_dst"]}):void 0;return b&&i.data&&b.write(i.data),{layout:Object.freeze({arrayStride:m,...i.stepMode?{stepMode:s}:{},attributes:Object.freeze(c)}),attributes:Object.freeze(d),stride:m,stepMode:s,byteLength:g,gpu:(b==null?void 0:b.gpu)??$3(i.buffer,r),owned:b}}u(L3,"normalizeBuffer");function k3(n,i,r){if(i.indices!==void 0&&i.indexBuffer!==void 0)throw vt(r,"Choose indices or indexBuffer, not both.");if(i.indices===void 0){const g=[i.indexBuffer,i.indexFormat,i.indexCount].filter(b=>b!==void 0).length;if(g!==0&&g!==3)throw vt(r,"Provide indexBuffer, indexFormat, and indexCount together.");if(i.indexFormat!==void 0&&i.indexFormat!=="uint16"&&i.indexFormat!=="uint32")throw vt(r,`Unknown index format '${String(i.indexFormat)}'.`);return i.indexCount!==void 0&&Mi(r,"indexCount",i.indexCount,Number.MAX_SAFE_INTEGER),{gpu:i.indexBuffer,format:i.indexFormat,count:i.indexCount}}if(i.indexFormat!==void 0)throw vt(r,"indices infer format; omit indexFormat.");const s=Array.isArray(i.indices)?new Uint32Array(i.indices):i.indices,c=s instanceof Uint16Array?"uint16":"uint32",d=s.byteLength;if(d%(c==="uint16"?2:4)!==0)throw Dy(r,`Index byteLength ${d} is invalid for ${c}.`);const h=n.createBuffer({label:i.label?`${i.label}.indices`:void 0,size:Math.max(4,d),usage:["index","copy_dst"]});return h.write(s),{gpu:h.gpu,owned:h,format:c,count:s.length,byteLength:d}}u(k3,"normalizeIndex");function bv(n,i){let r;for(const s of n)s.stepMode===i&&s.byteLength!==void 0&&(r=Math.min(r??1/0,Math.floor(s.byteLength/s.stride)));return r}u(bv,"deriveCount");function vv(n,i,r,s){if(r===void 0&&n.some(c=>c.stepMode===i&&c.byteLength===void 0))throw vt(s,`Raw ${i} buffer needs ${i}Count.`)}u(vv,"requireExplicitRawCount");function Td(n,i,r,s){r!==void 0&&Mi(n,i,r,s??Number.MAX_SAFE_INTEGER)}u(Td,"validateOptionalCapacity");function G3(n){for(const i of Object.keys(n))i!=="destroyed"&&Object.defineProperty(n,i,{writable:!1,configurable:!1})}u(G3,"lockPublicGeometryProperties");const B3=new Set(["point-list","line-list","line-strip","triangle-list","triangle-strip"]);function $3(n,i){if(!n)throw vt(i,"Provide geometry buffer data or buffer.");return n}u($3,"requiredBuffer");function Ly(n){return n.byteLength}u(Ly,"byteLength");function V3(n){return n+3&-4}u(V3,"roundUp4");function ky(n,i,r,s){if(!Number.isInteger(s)||s<0||s%4!==0||r%4!==0||s+r>i)throw Nr(n,`Write size ${r}/offset ${String(s)} must be 4-aligned within ${i} bytes.`)}u(ky,"validateWriteRange");function Mi(n,i,r,s){if(!Number.isInteger(r)||r<0||r>s)throw ol(n,`${i}=${String(r)} must be an integer in [0,${s}].`)}u(Mi,"validateRange");function q3(n){return n.startsWith("sint")?"i32":n.startsWith("uint")?"u32":"f32"}u(q3,"vertexFormatBase");function xo(n){return n.kind==="scalar"?n.name:n.kind==="vector"||n.kind==="matrix"||n.kind==="atomic"?xo(n.element):n.kind}u(xo,"shaderTypeBase");var fy,dy;const F3=(((fy=globalThis.GPUShaderStage)==null?void 0:fy.VERTEX)??1)|(((dy=globalThis.GPUShaderStage)==null?void 0:dy.FRAGMENT)??2);var Cs;const bm=class bm{constructor(i,r){M(this,"device");M(this,"size");M(this,"buffer");M(this,"bindGroupLayout");M(this,"bindGroup");V(this,Cs,!1);this.device=i,this.size=r.size,this.buffer=i.createBuffer({size:r.size,usage:["uniform","copy_dst"],label:r.label}),this.bindGroupLayout=r.bindGroupLayout??Sw(i,{label:r.label?`${r.label}.bgl`:void 0,entries:[av.uniform(0,r.visibility??F3,{minBindingSize:r.size})]}),this.bindGroup=xw(i,{label:r.label?`${r.label}.bg`:void 0,layout:this.bindGroupLayout,entries:[av.resource(0,this.buffer)]})}get gpu(){return this.buffer.gpu}write(i,r=0){this.buffer.write(i,r)}destroy(){y(this,Cs)||(q(this,Cs,!0),this.buffer.destroy())}dispose(){this.destroy()}};Cs=new WeakMap,u(bm,"Uniform");let Hd=bm;const vm=class vm{constructor(i){M(this,"gpu");this.gpu=i}setPipeline(i){this.gpu.setPipeline(i)}setBindGroup(i,r,s){this.gpu.setBindGroup(i,r,s)}setVertexBuffer(i,r,s=0,c){this.gpu.setVertexBuffer(i,j3(r),s,c)}draw(i,r=1,s=0,c=0){if(typeof i=="number"){this.gpu.draw(i,r,s,c);return}this.gpu.draw(i.vertexCount,i.instanceCount??1,i.firstVertex??0,i.firstInstance??0)}};u(vm,"RenderBundleRecorder");let jd=vm;function H3(n,i){const r=n.gpu.createRenderBundleEncoder({label:i.label,colorFormats:i.colorFormats,depthStencilFormat:i.depthStencilFormat,sampleCount:i.sampleCount,depthReadOnly:i.depthReadOnly,stencilReadOnly:i.stencilReadOnly});return i.record(new jd(r)),r.finish({label:i.label})}u(H3,"createRenderBundle");function j3(n){return n instanceof ln?n.gpu:n}u(j3,"gpuBuffer");const ym=class ym extends Error{constructor(r,s,c=1,d=1,h="error"){super(s);M(this,"code");M(this,"line");M(this,"column");M(this,"severity");M(this,"metadata");M(this,"relatedDiagnostics");M(this,"fix");M(this,"where");M(this,"cause");this.name="VGPUError",this.code=r,this.line=c,this.column=d,this.severity=h}};u(ym,"VGPUError");let Co=ym;function P3(n,i,r={}){const s=new Co(n,i,r.line??1,r.column??1,r.severity??"error");return r.fix!==void 0&&(s.fix=r.fix),r.where!==void 0&&(s.where=r.where),r.cause!==void 0&&(s.cause=r.cause),r.metadata!==void 0&&(s.metadata=r.metadata),s}u(P3,"wgslErrorWithFix");function Ie(n,i,r=1,s=1){return new Co(n,i,r,s)}u(Ie,"wgslError");const Y3=new Set(["fn","struct","const","alias","var","override"]);function I3(n){var m,g,b,_;const i=[],r=[],s=[];let c=0,d=!1,h=0;for(;c<n.length;){const x=n[c];if(x.text==="{"){h++,c++;continue}if(x.text==="}"){h=Math.max(0,h-1),c++;continue}if(Gy(x)){c++;continue}if(h>0){c++;continue}if(x.text==="import"){if(d)throw Ie("VGPU-WGSL-IMP-ORDER","Imports must precede declarations",x.line,x.column);const[H,P]=X3(n,c);i.push(H),c=P;continue}if(x.text==="export"&&((m=n[c+1])==null?void 0:m.text)==="{")throw Ie("VGPU-WGSL-EXP-REEXPORT-CYCLE","Re-export cycles are not supported",x.line,x.column);if(x.text==="@"&&((g=n[c+2])==null?void 0:g.text)==="export"&&((b=n[c+3])==null?void 0:b.text)==="@")throw Ie("VGPU-WGSL-EXP-NOTDECL","Repeated export attributes",x.line,x.column);const A=x.text==="export"||x.text==="@"&&((_=n[c+2])==null?void 0:_.text)==="export",C=A?Q3(n,x.text==="export"?c+1:c+3):c,L=n[C];if(L&&Y3.has(L.text)){const H=K3(n,C);r.push({name:H,localName:H,kind:L.text}),A&&s.push({name:H,localName:H,kind:L.text}),d=!0}c++}return{imports:i,exports:s,locals:r}}u(I3,"parseModule");function X3(n,i){var h,m,g,b,_,x,A,C;let r=i+1;const s=[];if(((h=n[r])==null?void 0:h.text)==="{"){for(r++;n[r]&&n[r].text!=="}";){if(Gy(n[r])){r++;continue}const L=Rd(n[r]);let H=L;r++,((m=n[r])==null?void 0:m.text)==="as"&&(H=Rd(n[r+1]),r+=2),s.push({imported:L,local:H}),((g=n[r])==null?void 0:g.text)===","&&r++}r++,Ad(n[r],"from"),r++}else if(((b=n[r])==null?void 0:b.text)==="*")Ad(n[r+1],"as"),s.push({imported:"*",local:Rd(n[r+2]),namespace:!0}),r+=3,Ad(n[r],"from"),r++;else throw((_=n[r])==null?void 0:_.kind)==="string"?Ie("VGPU-WGSL-IMP-SIDEEFFECT","Side-effect imports are not supported",n[r].line,n[r].column):Ie("VGPU-WGSL-IMP-DEFAULT","Default imports are not supported",(x=n[r])==null?void 0:x.line,(A=n[r])==null?void 0:A.column);const c=n[r];if((c==null?void 0:c.kind)!=="string")throw Ie("VGPU-WGSL-RES-NOTFOUND","Import path must be a string",c==null?void 0:c.line,c==null?void 0:c.column);const d=c.text.slice(1,-1);return r++,((C=n[r])==null?void 0:C.text)===";"&&r++,[{from:d,bindings:s,start:n[i].start,end:n[r-1].end},r]}u(X3,"parseImport");function Q3(n,i){var r,s,c;for(;((r=n[i])==null?void 0:r.text)==="@";){if(i+=2,((s=n[i])==null?void 0:s.text)==="(")for(;n[i]&&n[i].text!==")";)i++;((c=n[i])==null?void 0:c.text)===")"&&i++}return i}u(Q3,"skipAttrs");function K3(n,i){var s,c,d,h;let r=i+1;if(((s=n[i])==null?void 0:s.text)==="var"&&((c=n[r])==null?void 0:c.text)==="<")for(;n[r]&&n[r].text!==">";)r++;for(;r<n.length;r++)if(n[r].kind==="ident")return n[r].text;throw Ie("VGPU-WGSL-EXP-NOTDECL","Exported declaration has no name",(d=n[i])==null?void 0:d.line,(h=n[i])==null?void 0:h.column)}u(K3,"findDeclName");function Ad(n,i){if((n==null?void 0:n.text)!==i)throw Ie("VGPU-WGSL-IMP-DEFAULT",`Expected ${i}`,n==null?void 0:n.line,n==null?void 0:n.column)}u(Ad,"expectText");function Rd(n){if((n==null?void 0:n.kind)!=="ident")throw Ie("VGPU-WGSL-IMP-DEFAULT","Expected identifier",n==null?void 0:n.line,n==null?void 0:n.column);return n.text}u(Rd,"expectIdent$1");function Gy(n){return n.kind==="lineComment"||n.kind==="blockComment"}u(Gy,"isComment");function Z3(n,i){return i==="uniform"||i==="storage"?"buffer":n.kind==="sampler"?"sampler":n.kind==="texture"?n.textureKind==="texture_external"?"externalTexture":"texture":"unknown"}u(Z3,"bindingKind");function W3(n,i,r,s,c){if(n==="buffer")return J3(i,r,c);if(s.kind==="sampler")return eE(s);if(s.kind==="texture")return s.textureKind==="texture_external"?{kind:"externalTexture",externalTexture:{}}:s.textureKind.startsWith("texture_storage_")?tE(s):nE(s)}u(W3,"reflectedBindingLayout");function J3(n,i,r){return{kind:"buffer",buffer:{type:n==="uniform"?"uniform":i==="read"?"read-only-storage":"storage",hasDynamicOffset:!1,minBindingSize:r==null?void 0:r.size}}}u(J3,"reflectedBufferLayout");function eE(n){return{kind:"sampler",sampler:{type:n.comparison?"comparison":"filtering"}}}u(eE,"reflectedSamplerLayout");function tE(n){return{kind:"storageTexture",storageTexture:{access:aE(n.access),format:n.texelFormat??"rgba8unorm",viewDimension:By(n.dimension)}}}u(tE,"reflectedStorageTextureLayout");function nE(n){return{kind:"texture",texture:{sampleType:iE(n),viewDimension:By(n.dimension),multisampled:n.dimension==="multisampled_2d"||n.dimension==="depth_multisampled_2d"}}}u(nE,"reflectedSampledTextureLayout");function iE(n){if(n.textureKind.startsWith("texture_depth_"))return"depth";const i=n.sampleType;return(i==null?void 0:i.kind)==="scalar"&&i.name==="i32"?"sint":(i==null?void 0:i.kind)==="scalar"&&i.name==="u32"?"uint":"unfilterable-float"}u(iE,"textureSampleType");function By(n){switch(n){case"1d":return"1d";case"2d_array":case"depth_2d_array":return"2d-array";case"cube":case"depth_cube":return"cube";case"cube_array":case"depth_cube_array":return"cube-array";case"3d":return"3d";default:return"2d"}}u(By,"textureViewDimension");function aE(n){return n==="read"?"read-only":n==="read_write"?"read-write":"write-only"}u(aE,"storageTextureAccess");const nn=(1n<<64n)-1n,fa=11400714785074694791n,vs=14029467366897019727n,yv=1609587929392839161n,$y=9650029242287828579n,_v=2870177450012600261n;function rE(n,i=0n){const r=new TextEncoder().encode(n);let s=0,c;if(r.length>=32){let d=i+fa+vs,h=i+vs,m=i,g=i-fa;const b=r.length-32;do d=Or(d,gs(r,s)),s+=8,h=Or(h,gs(r,s)),s+=8,m=Or(m,gs(r,s)),s+=8,g=Or(g,gs(r,s)),s+=8;while(s<=b);c=Ri(d,1n)+Ri(h,7n)+Ri(m,12n)+Ri(g,18n),c=vo(c,d),c=vo(c,h),c=vo(c,m),c=vo(c,g)}else c=i+_v;for(c=c+BigInt(r.length)&nn;s+8<=r.length;)c^=Or(0n,gs(r,s)),c=Ri(c,27n)*fa+$y&nn,s+=8;for(s+4<=r.length&&(c^=lE(r,s)*fa&nn,c=Ri(c,23n)*vs+yv&nn,s+=4);s<r.length;)c^=BigInt(r[s])*_v&nn,c=Ri(c,11n)*fa&nn,s++;return c^=c>>33n,c=c*vs&nn,c^=c>>29n,c=c*yv&nn,c^=c>>32n,c.toString(16).padStart(16,"0")}u(rE,"xxh64");function Or(n,i){return Ri(n+i*vs&nn,31n)*fa&nn}u(Or,"round");function vo(n,i){return n^=Or(0n,i),n*fa+$y&nn}u(vo,"merge");function Ri(n,i){return(n<<i|n>>64n-i)&nn}u(Ri,"rotl");function gs(n,i){let r=0n;for(let s=7;s>=0;s--)r=(r<<8n)+BigInt(n[i+s]);return r}u(gs,"lane");function lE(n,i){return BigInt(n[i])|BigInt(n[i+1])<<8n|BigInt(n[i+2])<<16n|BigInt(n[i+3])<<24n}u(lE,"u32");function sE(n){return rE(n)}u(sE,"hash64");function uE(n){return sE(n).slice(0,8)}u(uE,"hash8");function oE(n,i){return`_vgsl_${uE(n)}__${i}`}u(oE,"mangle");function qt(n,i){const r=n.find(d=>d.name===i);if(!r)return;const s=r.args.map(d=>d.text).join(""),c=Number(s.replace(/[ui]$/,""));return Number.isFinite(c)?c:void 0}u(qt,"numericAttr");function Bh(n){const i=[[]];let r=0,s=0;for(const c of n){if(c.text==="<"?r++:c.text===">"?r=Math.max(0,r-1):c.text==="("?s++:c.text===")"&&(s=Math.max(0,s-1)),c.text===","&&r===0&&s===0){i.push([]);continue}i[i.length-1].push(c)}return i.map(Vy).filter(c=>c.length>0)}u(Bh,"splitGeneric");function Vy(n){let i=0,r=n.length;for(;i<r&&n[i].text===",";)i++;for(;r>i&&n[r-1].text===",";)r--;return n.slice(i,r)}u(Vy,"trim");function cE(n){if(n!==void 0&&qy(n))return Number(n.replace(/[ui]$/,""))}u(cE,"literalArrayCount");function qy(n){return/^(0|[1-9][0-9]*)([ui])?$/.test(n)}u(qy,"isLiteralArrayCount");function Fy(n){if(n==="read"||n==="write"||n==="read_write")return n}u(Fy,"normalizeAccess");function fE(n){return["f32","f16","i32","u32","bool"].find(i=>i===n)}u(fE,"scalarName$1");function dE(n){return{kind:"scalar",name:n==="f"?"f32":n==="h"?"f16":n==="i"?"i32":"u32"}}u(dE,"suffixScalar");function Hy(n){return n==="f16"?2:4}u(Hy,"scalarSize");function $a(n,i){return Math.ceil(i/n)*n}u($a,"roundUp");function xn(n){var d;const i=Vy(n);if(i.length===0)throw Ie("VGPU-WGSL-REFLECT-TYPE","Expected WGSL type");const r=i.map(h=>h.text).join(""),s=hE(r);if(s)return s;if(((d=i[1])==null?void 0:d.text)==="<"){const h=i[0].text,m=Bh(i.slice(2,-1)),g=mE(h,m);if(g)return g}const c=pE(r);return c||gE(r)}u(xn,"parseType");function hE(n){const i=fE(n);if(i)return{kind:"scalar",name:i};const r=n.match(/^vec([234])([fiuh])$/);if(r)return{kind:"vector",width:Number(r[1]),element:dE(r[2])};const s=n.match(/^mat([234])x([234])([fh])$/);if(s){const c=s[3]==="h"?{kind:"scalar",name:"f16"}:{kind:"scalar",name:"f32"};return{kind:"matrix",columns:Number(s[1]),rows:Number(s[2]),element:c}}}u(hE,"parseScalarOrShorthandType");function mE(n,i){var r,s,c,d,h;if(n==="array"){const m=(r=i[1])==null?void 0:r.map(b=>b.text).join(""),g=m===void 0?void 0:cE(m);return{kind:"array",element:xn(i[0]??[]),count:g,countExpression:m}}if(n==="atomic")return{kind:"atomic",element:xn(i[0]??[])};if(n==="vec2"||n==="vec3"||n==="vec4")return{kind:"vector",width:Number(n.slice(3)),element:xn(i[0]??[])};if(/^mat[234]x[234]$/.test(n))return{kind:"matrix",columns:Number(n[3]),rows:Number(n[5]),element:xn(i[0]??[])};if(n==="ptr")return{kind:"ptr",addressSpace:((s=i[0])==null?void 0:s.map(m=>m.text).join(""))??"",element:xn(i[1]??[]),access:(c=i[2])==null?void 0:c.map(m=>m.text).join("")};if(n==="sampler")return{kind:"sampler",comparison:!1};if(n.startsWith("texture_storage_"))return{kind:"texture",textureKind:n,dimension:n.slice(16),texelFormat:(d=i[0])==null?void 0:d.map(m=>m.text).join(""),access:Fy((h=i[1])==null?void 0:h.map(m=>m.text).join(""))};if(n.startsWith("texture_"))return{kind:"texture",textureKind:n,dimension:n.slice(8),sampleType:i[0]?xn(i[0]):void 0}}u(mE,"parseGenericType");function pE(n){if(n==="sampler"||n==="sampler_comparison")return{kind:"sampler",comparison:n==="sampler_comparison"};if(n==="texture_external")return{kind:"texture",textureKind:n};if(n.startsWith("texture_depth_"))return{kind:"texture",textureKind:n,dimension:n.slice(8)};if(n.startsWith("texture_"))return{kind:"texture",textureKind:n,dimension:n.slice(8)}}u(pE,"parseTextureIdentifier");function gE(n){return{kind:"identifier",name:n}}u(gE,"parseIdentifierType");function Pi(n){if((n==null?void 0:n.kind)!=="ident"&&(n==null?void 0:n.kind)!=="keyword")throw Ie("VGPU-WGSL-REFLECT-PARSE","Expected identifier",n==null?void 0:n.line,n==null?void 0:n.column);return n.text}u(Pi,"expectIdent");function Va(n,i,r){var s,c;for(let d=i;d<n.length;d++)if(n[d].text===r)return d;throw Ie("VGPU-WGSL-REFLECT-PARSE",`Expected ${r}`,(s=n[i])==null?void 0:s.line,(c=n[i])==null?void 0:c.column)}u(Va,"findNext");function bE(n,i,r,s){for(let c=i;c<r;c++)if(n[c].text===s)return c}u(bE,"findToken");function Zo(n,i,r){let s=0;for(let c=i;c<n.length;c++)if((n[c].text==="{"||n[c].text==="(")&&s++,(n[c].text==="}"||n[c].text===")")&&(s=Math.max(0,s-1)),s===0&&n[c].text===r)return c;return n.length}u(Zo,"skipUntil");function $h(n,i){var d,h;const r=n[i].text,s=r==="("?")":r==="{"?"}":">";let c=0;for(let m=i;m<n.length;m++)if(n[m].text===r&&c++,n[m].text===s&&(c--,c===0))return m;throw Ie("VGPU-WGSL-REFLECT-PARSE",`Unclosed ${r}`,(d=n[i])==null?void 0:d.line,(h=n[i])==null?void 0:h.column)}u($h,"matching");function Vh(n,i){var c,d;const r=[];let s=i;for(;((c=n[s])==null?void 0:c.text)==="@";){const h=n[s],m=Pi(n[s+1]);s+=2;let g=[];if(((d=n[s])==null?void 0:d.text)==="("){const b=$h(n,s);g=n.slice(s+1,b),s=b+1}r.push({name:m,args:g,token:h})}return[r,s]}u(Vh,"readAttrs");function Lr(n){switch(n.kind){case"scalar":return n.name;case"identifier":return n.name;case"vector":return`vec${n.width}<${Lr(n.element)}>`;case"matrix":return`mat${n.columns}x${n.rows}<${Lr(n.element)}>`;case"array":return`array<${Lr(n.element)}${n.count===void 0?"":`,${n.count}`}>`;default:return n.kind}}u(Lr,"typeName");function vE(n){const i=n.find(s=>s.name==="workgroup_size");if(!i)return;const r=Bh(i.args).map(s=>Number(s.map(c=>c.text).join("")));return[r[0]??1,r[1]??1,r[2]??1]}u(vE,"parseWorkgroupSize");function yE(n,i){var c;if(((c=n[i])==null?void 0:c.text)!=="<")return{after:i};const r=Va(n,i,">"),s=Bh(n.slice(i+1,r)).map(d=>d.map(h=>h.text).join(""));return{addressSpace:s[0],access:Fy(s[1]),after:r+1}}u(yE,"parseVarTemplate");function _E(n){var _,x,A;const i=[],r=[],s=[],c=[],d=[],h=[],m=n.tokens.filter(C=>C.kind!=="lineComment"&&C.kind!=="blockComment");let g=0,b=0;for(;g<m.length;){const C=m[g];if(C.text==="{"){b++,g++;continue}if(C.text==="}"){b=Math.max(0,b-1),g++;continue}if(b>0){g++;continue}const L=g,[H,P]=Vh(m,g);g=P,((_=m[g])==null?void 0:_.text)==="export"&&g++;const J=(x=m[g])==null?void 0:x.text;if(J==="enable"){((A=m[g+1])==null?void 0:A.kind)==="ident"&&h.push(m[g+1].text),g=Zo(m,g,";")+1;continue}if(J==="struct"){const te=SE(n,m,g);te.item&&i.push(te.item),g=te.next;continue}if(J==="alias"){const te=xE(n,m,g);te.item&&r.push(te.item),g=te.next;continue}if(J==="var"){const te=wE(n,m,g,H);te.item&&s.push(te.item),g=te.next;continue}if(J==="fn"){const te=EE(n,m,g,H);te.item&&c.push(te.item),g=te.next;continue}if(J==="override"){const te=AE(m,g,H);te.item&&d.push(te.item),g=te.next;continue}g=Math.max(L+1,g+1)}return{structs:i,aliases:r,vars:s,entries:c,overrides:d,features:h}}u(_E,"parseDeclarations");function SE(n,i,r,s){const c=Pi(i[r+1]),d=Va(i,r+2,"{"),h=$h(i,d);return{item:{name:c,originalName:c,mangledName:qh(n,c,"struct"),members:RE(i.slice(d+1,h)),path:n.path},next:h+1}}u(SE,"parseStructDecl");function xE(n,i,r,s){const c=Pi(i[r+1]),d=Va(i,r+2,"="),h=Zo(i,d+1,";");return{item:{name:c,originalName:c,mangledName:qh(n,c,"alias"),target:xn(i.slice(d+1,h)),path:n.path},next:h+1}}u(xE,"parseAliasDecl");function wE(n,i,r,s){const{addressSpace:c,access:d,after:h}=yE(i,r+1),m=Pi(i[h]),g=Va(i,h+1,":"),b=Zo(i,g+1,";");return{item:{path:n.path,name:m,mangledName:DE(s)?m:qh(n,m,"var"),attrs:s,addressSpace:c,access:d,type:xn(i.slice(g+1,b))},next:b+1}}u(wE,"parseVarDecl");function EE(n,i,r,s){var g;const c=Pi(i[r+1]),d=(g=s.find(b=>b.name==="vertex"||b.name==="fragment"||b.name==="compute"))==null?void 0:g.name;if(!d)return{item:void 0,next:r+1};const h=Va(i,r+2,"("),m=$h(i,h);return{item:{name:c,mangledName:c,stage:d,workgroupSize:vE(s),path:n.path,params:TE(i.slice(h+1,m))},next:m+1}}u(EE,"parseEntryPointDecl");function TE(n){const i=[];let r=0;for(;r<n.length;){const[s,c]=Vh(n,r);if(r=c,!n[r]||n[r].text===","){r++;continue}const d=Pi(n[r]),h=Va(n,r+1,":");let m=h+1,g=0;for(;m<n.length&&(n[m].text==="<"&&g++,n[m].text===">"&&(g=Math.max(0,g-1)),!(g===0&&n[m].text===","));)m++;i.push({name:d,attrs:s,type:xn(n.slice(h+1,m))}),r=m+1}return i}u(TE,"parseEntryPointParams");function AE(n,i,r){const s=Pi(n[i+1]),c=Zo(n,i+1,";"),d=bE(n,i+2,c,"=");return{item:{name:s,mangledName:s,id:qt(r,"id"),defaultValue:d===void 0?void 0:n.slice(d+1,c).map(h=>h.text).join("")},next:c+1}}u(AE,"parseOverrideDecl");function RE(n){const i=[];let r=0;for(;r<n.length;){const[s,c]=Vh(n,r);if(r=c,!n[r]||n[r].text===","||n[r].text===";"){r++;continue}const d=Pi(n[r]),h=Va(n,r+1,":");let m=h+1,g=0;for(;m<n.length&&(n[m].text==="<"&&g++,n[m].text===">"&&(g=Math.max(0,g-1)),!(g===0&&(n[m].text===","||n[m].text===";")));)m++;i.push({name:d,attrs:s,type:xn(n.slice(h+1,m)),align:qt(s,"align"),size:qt(s,"size")}),r=m+1}return i}u(RE,"parseMembers");function qh(n,i,r){return r==="override"?i:oE(n.path,i)}u(qh,"mangledDeclName");function DE(n){return qt(n,"group")!==void 0||qt(n,"binding")!==void 0}u(DE,"isBindingVar");const ME="literal length required for auto layout; use draw.group(n, bg) manual binding",OE="VGPUError: `bool` is not host-shareable in uniform/storage. Fix: use `u32` (0 | 1) → struct Params { enabled: u32 }",jy="use a manual group claim (`draw.group(n, bg)`)";function UE(n=1,i=1){return Ie("VGPU-WGSL-REFLECT-ARRAY-LENGTH",ME,n,i)}u(UE,"arrayLengthError");function Py(n=1,i=1){return Ie("VGPU-WGSL-REFLECT-BOOL-HOST-SHAREABLE",OE,n,i)}u(Py,"boolHostShareableError");function No(n,i,r=1,s=1){return Ie("VGPU-WGSL-REFLECT-UNKNOWN-TYPE",`type '${n}' is unknown in ${i}; ${jy}`,r,s)}u(No,"unknownTypeError");function Sv(n,i,r=1,s=1){return Ie("VGPU-WGSL-REFLECT-NS-TYPE",`type '${n}' is a namespace-member import; use a named import or manual @group(1+) binding`,r,s)}u(Sv,"namespaceTypeError");function Yy(n,i=1,r=1){return Ie("VGPU-WGSL-REFLECT-NON-HOST-SHAREABLE",`Type ${n} is not host-shareable; ${jy}`,i,r)}u(Yy,"unsupportedTypeError");const hl="naga-standard";function zE(n,i,r){var h,m,g;const s=new Map;for(const b of i){const _=new Map;for(const x of[...b.structs,...b.aliases])_.set(x.originalName,{path:x.path,name:x.originalName,mangledName:x.mangledName,kind:"members"in x?"struct":"alias"});s.set(((h=b.structs[0])==null?void 0:h.path)??((m=b.aliases[0])==null?void 0:m.path)??((g=b.vars[0])==null?void 0:g.path)??"",_)}const c=new Map(n.map(b=>[b.path,s.get(b.path)??new Map])),d=new Map;for(const b of n){const _=new Map(c.get(b.path));for(const x of b.parsed.imports)CE(b,x,_,n,c);d.set(b.path,_)}return d}u(zE,"buildModuleSymbols");function CE(n,i,r,s,c,d){const h=LE(i,n.path,s),m=c.get(h);for(const g of i.bindings){if(g.namespace){r.set(g.local,{path:h,name:g.local,mangledName:g.local,kind:"namespace"});continue}const b=m==null?void 0:m.get(g.imported);b&&r.set(g.local,b)}}u(CE,"addImportedSymbols");function NE(n,i){const r=new Map,s=new Map,c=new Map;for(const d of n){for(const h of d.structs){const m={name:h.name,mangledName:h.mangledName,members:h.members.map(g=>({name:g.name,type:Ga(g.type,h.path,i),align:g.align,size:g.size}))};r.set(h.mangledName,m),c.set(h.mangledName,m)}for(const h of d.aliases){const m={name:h.name,mangledName:h.mangledName,target:Ga(h.target,h.path,i)};s.set(h.mangledName,m),c.set(h.mangledName,m)}}return{structs:r,aliases:s,byMangled:c}}u(NE,"buildRegistry");function Ga(n,i,r,s){var c,d;switch(n.kind){case"identifier":{const h=n.name.indexOf(".");if(h>0){const g=n.name.slice(0,h),b=(c=r.get(i))==null?void 0:c.get(g);if((b==null?void 0:b.kind)==="namespace")throw Sv(n.name)}const m=(d=r.get(i))==null?void 0:d.get(n.name);if((m==null?void 0:m.kind)==="namespace")throw Sv(n.name);if(!m)throw No(n.name,i);return{kind:"identifier",name:m.name,mangledName:m.mangledName}}case"array":case"atomic":case"vector":case"matrix":case"ptr":return{...n,element:Ga(n.element,i,r)};case"texture":return{...n,sampleType:n.sampleType?Ga(n.sampleType,i,r):void 0};default:return n}}u(Ga,"resolveType");function ml(n,i){if(!i||n.kind!=="identifier")return n;const r=i.aliases.get(n.mangledName??n.name);return r?ml(r.target,i):n}u(ml,"unwrapAlias");function Pd(n,i){const r=ml(n,i);switch(r.kind){case"array":case"atomic":case"vector":case"matrix":case"ptr":return{...r,element:Pd(r.element,i)};case"texture":return{...r,sampleType:r.sampleType?Pd(r.sampleType,i):void 0};default:return r}}u(Pd,"resolveAliasesDeep");function LE(n,i,r,s){const c=void 0;if(c!==void 0&&r.some(b=>b.path===c))return c;const d=n.from,h=i.slice(0,i.lastIndexOf("/")+1),m=d.startsWith("/")?d:kE(`${h}${d}`);return[d,m].find(b=>r.some(_=>_.path===b))??c??m}u(LE,"resolveImportPath");function kE(n){const i=n.startsWith("/"),r=[];for(const s of n.split("/"))!s||s==="."||(s===".."?r.pop():r.push(s));return`${i?"/":""}${r.join("/")}`}u(kE,"normalizeVirtualPath");function Zs(n,i,r=Lr(n),s=r,c){const d=c?Pd(n,c):n;return GE(d,i,r,s,c)}u(Zs,"layoutOf");function GE(n,i,r,s,c){switch(n.kind){case"scalar":return BE(n,i,r,s);case"atomic":return $E(n,i,r,s);case"vector":return VE(n,i,r,s,c);case"matrix":return qE(n,i,r,s,c);case"array":return FE(n,i,r,s,c);case"identifier":return jE(n,i,r,s,c);default:throw Yy(Lr(n))}}u(GE,"layoutResolvedType");function BE(n,i,r,s){const c=Hy(n.name);if(n.name==="bool")throw Py();return{name:r,mangledName:s,addressSpace:i,layoutMode:hl,type:n,align:c,size:c}}u(BE,"layoutScalar");function $E(n,i,r,s){return{name:r,mangledName:s,addressSpace:i,layoutMode:hl,type:n,align:4,size:4}}u($E,"layoutAtomic");function VE(n,i,r,s,c){const h=Zs(n.element,i,r,s,c).size??4,m=n.width===2?h*2:h*4;return{name:r,mangledName:s,addressSpace:i,layoutMode:hl,type:n,align:m,size:h*n.width}}u(VE,"layoutVector");function qE(n,i,r,s,c){const d={kind:"vector",width:n.rows,element:n.element},h=Zs(d,i,`${r}[]`,`${s}[]`,c),m=$a(h.align,h.size??0);return{name:r,mangledName:s,addressSpace:i,layoutMode:hl,type:n,align:h.align,size:m*n.columns,stride:m,element:h}}u(qE,"layoutMatrix");function FE(n,i,r,s,c){HE(n.countExpression);const d=Zs(n.element,i,`${r}[]`,`${s}[]`,c),h=$a(Ts(n.element,i,c),d.size??0);return{name:r,mangledName:s,addressSpace:i,layoutMode:hl,type:n,align:Ts(n,i,c),size:n.count===void 0?void 0:h*n.count,stride:h,element:d,runtimeSized:n.count===void 0}}u(FE,"layoutArray");function HE(n){if(n!==void 0&&!qy(n))throw UE()}u(HE,"validateArrayCount");function jE(n,i,r,s,c){if(!c)throw No(n.name,"<unknown>");const d=c.structs.get(n.mangledName??n.name);if(!d)throw No(n.name,"<unknown>");const h=[];let m=0,g=1;for(const _ of d.members){const x=PE(_,i,m,c);h.push(x.member),m=YE(i,_.type,x.offset,x.member.size??0,c),g=Math.max(g,x.member.align)}const b=XE(i,g);return{name:r,mangledName:s,addressSpace:i,layoutMode:hl,type:n,align:b,size:$a(b,m),members:h}}u(jE,"layoutStruct");function PE(n,i,r,s){const c=Zs(n.type,i,n.name,n.name,s),d=Math.max(Ts(n.type,i,s),n.align??1),h=Math.max(c.size??0,n.size??0),m=$a(d,r);return{member:{name:n.name,offset:m,align:d,size:h,type:n.type,layout:c,explicitAlign:n.align,explicitSize:n.size},offset:m}}u(PE,"layoutStructMember");function YE(n,i,r,s,c){return r+(n==="uniform"&&IE(i,c)?$a(16,s):s)}u(YE,"advanceStructOffset");function IE(n,i){const r=ml(n,i);return r.kind==="identifier"&&i.structs.has(r.mangledName??r.name)}u(IE,"isStructType");function XE(n,i){return n==="uniform"?$a(16,i):i}u(XE,"structAlign");function Ts(n,i,r){const s=r?ml(n,r):n,c=wo(s,i,r);return i==="uniform"&&QE(s,r)?$a(16,c):c}u(Ts,"requiredAlign");function QE(n,i){return n.kind==="array"||n.kind==="identifier"&&!!(i!=null&&i.structs.get(n.mangledName??n.name))}u(QE,"requiresUniformSixteenByteAlign");function wo(n,i,r){const s=r?ml(n,r):n;switch(s.kind){case"scalar":return KE(s.name);case"atomic":return 4;case"vector":return s.width===2?wo(s.element,i,r)*2:wo(s.element,i,r)*4;case"matrix":return wo({kind:"vector",width:s.rows,element:s.element},i,r);case"array":return Ts(s.element,i,r);case"identifier":return ZE(s,i,r);default:throw Yy(Lr(s))}}u(wo,"naturalAlign");function KE(n){if(n==="bool")throw Py();return Hy(n)}u(KE,"naturalScalarAlign");function ZE(n,i,r){const s=r==null?void 0:r.structs.get(n.mangledName??n.name);if(!s)throw No(n.name,"<unknown>");return Math.max(1,...s.members.map(c=>Math.max(Ts(c.type,i,r),c.align??1)))}u(ZE,"naturalStructAlign");const WE=new Set(["alias","break","case","const","const_assert","continue","continuing","default","diagnostic","discard","else","enable","false","fn","for","if","let","loop","override","requires","return","struct","switch","true","var","while"]),JE=new Set(["import","export","from","as"]),Iy=new Set([...WE,...JE]),eT=new Set(["NULL","Self","abstract","active","alignas","alignof","as","asm","asm_fragment","async","attribute","auto","await","become","cast","catch","class","co_await","co_return","co_yield","coherent","column_major","common","compile","compile_fragment","concept","const_cast","consteval","constexpr","constinit","crate","debugger","decltype","delete","demote","demote_to_helper","do","dynamic_cast","enum","explicit","export","extends","extern","external","fallthrough","filter","final","finally","friend","from","fxgroup","get","goto","groupshared","highp","impl","implements","import","inline","instanceof","interface","layout","lowp","macro","macro_rules","match","mediump","meta","mod","module","move","mut","mutable","namespace","new","nil","noexcept","noinline","nointerpolation","non_coherent","noncoherent","noperspective","null","nullptr","of","operator","package","packoffset","partition","pass","patch","pixelfragment","precise","precision","premerge","priv","protected","pub","public","readonly","ref","regardless","register","reinterpret_cast","require","resource","restrict","self","set","shared","sizeof","smooth","snorm","static","static_assert","static_cast","std","subroutine","super","target","template","this","thread_local","throw","trait","try","type","typedef","typeid","typename","typeof","union","unless","unorm","unsafe","unsized","use","using","varying","virtual","volatile","wgsl","where","with","writeonly","yield"]),tT=new Set(["binding_array"]),nT=new Set(["array","atomic","bool","f16","f32","i32","mat2x2","mat2x3","mat2x4","mat3x2","mat3x3","mat3x4","mat4x2","mat4x3","mat4x4","ptr","sampler","sampler_comparison","texture_1d","texture_2d","texture_2d_array","texture_3d","texture_cube","texture_cube_array","texture_depth_2d","texture_depth_2d_array","texture_depth_cube","texture_depth_cube_array","texture_depth_multisampled_2d","texture_external","texture_multisampled_2d","texture_storage_1d","texture_storage_2d","texture_storage_2d_array","texture_storage_3d","u32","vec2","vec2f","vec2h","vec2i","vec2u","vec3","vec3f","vec3h","vec3i","vec3u","vec4","vec4f","vec4h","vec4i","vec4u"]),iT=new Set(["abs","acos","acosh","all","any","arrayLength","asin","asinh","atan","atan2","atanh","ceil","clamp","cos","cosh","countLeadingZeros","countOneBits","countTrailingZeros","cross","degrees","determinant","distance","dot","dot4I8Packed","dot4U8Packed","dpdx","dpdxCoarse","dpdxFine","dpdy","dpdyCoarse","dpdyFine","exp","exp2","extractBits","faceForward","firstLeadingBit","firstTrailingBit","floor","fma","fract","frexp","fwidth","fwidthCoarse","fwidthFine","insertBits","inverseSqrt","ldexp","length","log","log2","max","min","mix","modf","normalize","pack2x16float","pack2x16snorm","pack2x16unorm","pack4x8snorm","pack4x8unorm","pack4xI8","pack4xU8","pack4xI8Clamp","pack4xU8Clamp","pow","quantizeToF16","radians","reflect","refract","reverseBits","round","saturate","select","sign","sin","sinh","smoothstep","sqrt","step","storageBarrier","tan","tanh","textureBarrier","textureDimensions","textureGather","textureGatherCompare","textureLoad","textureNumLayers","textureNumLevels","textureNumSamples","textureSample","textureSampleBaseClampToEdge","textureSampleBias","textureSampleCompare","textureSampleCompareLevel","textureSampleGrad","textureSampleLevel","textureStore","transpose","trunc","unpack2x16float","unpack2x16snorm","unpack2x16unorm","unpack4x8snorm","unpack4x8unorm","unpack4xI8","unpack4xU8","workgroupBarrier"]),aT=new Set(["frag_depth","front_facing","global_invocation_id","instance_index","local_invocation_id","local_invocation_index","num_workgroups","position","sample_index","sample_mask","subgroup_invocation_id","subgroup_size","vertex_index","workgroup_id"]),rT=new Set(["align","binding","blend_src","builtin","compute","diagnostic","fragment","group","id","interpolate","invariant","location","must_use","size","vertex","workgroup_size"]),lT=new Set(["function","private","storage","uniform","workgroup"]),sT=new Set(["read","read_write","write"]),uT=new Set(["bgra8unorm","r32float","r32sint","r32uint","rg32float","rg32sint","rg32uint","rgba16float","rgba16sint","rgba16uint","rgba32float","rgba32sint","rgba32uint","rgba8sint","rgba8snorm","rgba8uint","rgba8unorm"]);[...Iy,...eT,...tT,...nT,...iT,...aT,...rT,...lT,...sT,...uT];const oT="VGPU-WGSL-IDENT-NONASCII",cT="https://github.com/vercel-labs/vgpu/issues/294";function fT(n,i){const r=[];let s=0,c=1,d=1;const h=u((g,b,_,x,A)=>r.push({kind:g,text:n.slice(b,_),start:b,end:_,line:x,column:A}),"push"),m=u(()=>{n[s]===`
`?(c++,d=1):d++,s++},"step");for(;s<n.length;){const g=n[s];if(/\s/.test(g)){m();continue}const b=s,_=c,x=d;if(g==="/"&&n[s+1]==="/"){for(;s<n.length&&n[s]!==`
`;)m();h("lineComment",b,s,_,x);continue}if(g==="/"&&n[s+1]==="*"){let A=0;for(;s<n.length;){if(n[s]==="/"&&n[s+1]==="*"){A++,m(),m();continue}if(n[s]==="*"&&n[s+1]==="/"){if(A--,m(),m(),A===0){h("blockComment",b,s,_,x);break}continue}m()}if(A!==0)throw Ie("VGPU-WGSL-LEX-UNTERM-COMMENT","Unterminated block comment",_,x);continue}if(g==='"'||g==="'"){const A=g;for(m();s<n.length&&n[s]!==A;){if(n[s]===`
`)throw Ie("VGPU-WGSL-LEX-UNTERM-STRING","Unterminated string",_,x);n[s]==="\\"&&m(),m()}if(s>=n.length)throw Ie("VGPU-WGSL-LEX-UNTERM-STRING","Unterminated string",_,x);m(),h("string",b,s,_,x);continue}if(/[A-Za-z_]/.test(g)){for(;s<n.length&&/[A-Za-z0-9_]/.test(n[s]);)m();const A=n.slice(b,s);h(Iy.has(A)?"keyword":"ident",b,s,_,x);continue}if(/[0-9]/.test(g)||g==="."&&/[0-9]/.test(n[s+1]??"")){for(g==="."&&m();s<n.length;){const A=n[s];if(/[A-Za-z0-9_.]/.test(A)){m();continue}if((A==="+"||A==="-")&&hT(n[s-1])&&/[0-9]/.test(n[s+1]??"")){m();continue}break}h("number",b,s,_,x);continue}if(g.charCodeAt(0)>127)throw dT(n,s,c,d,i);m(),h("punct",b,s,_,x)}return r}u(fT,"scan");function dT(n,i,r,s,c){let d=i;for(;d>0&&xv(n[d-1]);)d--;let h=i+1;for(;h<n.length&&xv(n[h]);)h++;const m=n.slice(d,h),g=s-(i-d),b=c===void 0?"":` in ${c}`,_=P3(oT,`Non-ASCII identifier '${m}'${b} at line ${r} column ${g}; vgpu's WGSL pipeline supports ASCII identifiers only`,{fix:`Rename '${m}' using ASCII letters, digits and '_'. Unicode (XID) identifiers are tracked in ${cT}`,line:r,column:g});return _.range={file:c,start:{line:r,column:g}},_}u(dT,"nonAsciiIdentifierError");function xv(n){return n.charCodeAt(0)>127||/[A-Za-z0-9_]/.test(n)}u(xv,"isIdentByte");function hT(n){return n==="e"||n==="E"||n==="p"||n==="P"}u(hT,"isExponentMarker");const mT=/^_vgsl_[0-9a-f]{8,16}__[A-Za-z_][A-Za-z0-9_]*$/,pT=new Set(["fn","struct","const","alias","var","override"]);function Xy(n){return new Yd(n).analyze()}u(Xy,"analyzeWgslTokens");const _m=class _m{constructor(i){M(this,"tokens");M(this,"scopes",[]);M(this,"declarations",[]);M(this,"references",[]);M(this,"functions",[]);M(this,"preserved",new Map);M(this,"symbolsByScope",new Map);M(this,"moduleFallbackReasons",[]);M(this,"pendingSymbols",[]);M(this,"moduleScopeId");this.tokens=i,this.moduleScopeId=this.createScope("module",void 0,void 0,0)}analyze(){this.collectTopLevel();for(const i of this.functions)this.walkFunction(i);return{tokens:this.tokens,scopes:this.scopes,declarations:this.declarations,references:this.references,functions:this.functions,preservedTokens:[...this.preserved.entries()].map(([i,r])=>({tokenIndex:i,reason:r})),fallback:{wholeModule:this.moduleFallbackReasons.length>0,reasons:this.moduleFallbackReasons}}}collectTopLevel(){let i=0;for(let r=0;r<this.tokens.length;r++){const s=this.tokens[r];if(!Hn(s)){if(s.text==="{"){i++;continue}if(s.text==="}"){i--,i<0&&(this.moduleFallback("unmatched top-level closing brace",r),i=0);continue}if(i===0){if(s.text==="@"){r=this.preserveAttribute(r);continue}if(s.text==="enable"||s.text==="requires"||s.text==="diagnostic"||s.text==="const_assert"){r=this.preserveStatement(r,"directive");continue}if(s.text!=="export"){if(s.text==="struct"){r=this.collectStruct(r);continue}if(s.text==="fn"){r=this.collectFunction(r);continue}if(s.text==="const"||s.text==="alias"||s.text==="var"||s.text==="override"){r=this.preserveGlobalDeclaration(r);continue}s.kind==="keyword"&&!pT.has(s.text)&&this.moduleFallback(`unexpected top-level keyword '${s.text}'`,r)}}}}i!==0&&this.moduleFallback("unclosed top-level brace",this.tokens.length-1),this.scopes[this.moduleScopeId].endToken=Math.max(0,this.tokens.length-1)}collectStruct(i){var d,h,m;const r=this.nextSig(i);if(r===void 0||((d=this.tokens[r])==null?void 0:d.kind)!=="ident")return this.moduleFallback("struct without name",i),i;this.preserveToken(r,"global");const s=this.nextSig(r);if(s===void 0||((h=this.tokens[s])==null?void 0:h.text)!=="{")return this.moduleFallback("struct without body",i),r;const c=this.findMatching(s,"{","}");if(c===void 0)return this.moduleFallback("unclosed struct body",s),s;for(let g=s;g<=c;g++)((m=this.tokens[g])==null?void 0:m.kind)==="ident"&&this.preserveToken(g,"struct");return c}collectFunction(i){var _,x;const r=this.nextSig(i);if(r===void 0||((_=this.tokens[r])==null?void 0:_.kind)!=="ident")return this.moduleFallback("function without name",i),i;const s=this.tokens[r].text,c=mT.test(s)&&!this.hasEntryAttributeBefore(i);this.addDeclaration(s,"function",r,this.moduleScopeId,void 0,c),c||this.preserveToken(r,"global");const d=this.nextSig(r);if(d===void 0||((x=this.tokens[d])==null?void 0:x.text)!=="(")return this.moduleFallback("function without parameter list",r),r;const h=this.findMatching(d,"(",")");if(h===void 0)return this.moduleFallback("unclosed function parameter list",d),d;const m=this.findNextText(h+1,"{");if(m===void 0)return this.moduleFallback("function without body",h),h;this.preserveFunctionSignatureTail(h+1,m);const g=this.findMatching(m,"{","}");if(g===void 0)return this.moduleFallback("unclosed function body",m),m;const b=this.createScope("function",this.moduleScopeId,this.functions.length,d);return this.functions.push({id:this.functions.length,name:s,nameTokenIndex:r,scopeId:b,bodyStartToken:m,bodyEndToken:g,skipped:!1,fallbackReasons:[]}),this.collectParams(d,h,b,this.functions.length-1),this.scopes[b].endToken=g,g}collectParams(i,r,s,c){var d;for(let h=i+1;h<r;h++){const m=this.tokens[h];if(!Hn(m)){if(m.text==="@"){h=this.preserveAttribute(h);continue}if(m.kind==="ident"&&this.nextSig(h)!==void 0&&((d=this.tokens[this.nextSig(h)])==null?void 0:d.text)===":"){this.addDeclaration(m.text,"param",h,s,c,!0);const g=this.nextSig(h);h=this.preserveTypeFrom(g+1,[",",")"],r)}}}}preserveFunctionSignatureTail(i,r){for(let s=i;s<r;s++){const c=this.tokens[s];if(!Hn(c)){if(c.text==="@"){s=this.preserveAttribute(s);continue}c.kind==="ident"&&this.preserveToken(s,"type")}}}preserveGlobalDeclaration(i){var d,h,m;let r=i+1;if(((d=this.tokens[i])==null?void 0:d.text)==="var"){const g=this.nextSig(i);if(g!==void 0&&((h=this.tokens[g])==null?void 0:h.text)==="<"){const b=this.findMatching(g,"<",">");if(b===void 0)return this.moduleFallback("unparseable top-level var template",g),g;this.preserveRange(g,b,"type"),r=b+1}}const s=this.findNextIdent(r);s!==void 0&&(this.preserveToken(s,"global"),this.addDeclaration(this.tokens[s].text,"global",s,this.moduleScopeId,void 0,!1));const c=this.findStatementEnd(i);for(let g=i;g<=c;g++)((m=this.tokens[g])==null?void 0:m.kind)==="ident"&&this.preserveToken(g,"global");return c}walkFunction(i){var m,g,b;const r=[this.moduleScopeId,i.scopeId],s=[],c=u((_,x)=>{const A=this.createScope(_,r[r.length-1],i.id,x);return r.push(A),A},"pushScope"),d=u(_=>{if(r.length<=2){this.functionFallback(i,"scope frame underflow",_);return}const x=r.pop();return this.scopes[x].endToken=_,x},"popScope");c("block",i.bodyStartToken);let h=1;for(let _=i.bodyStartToken+1;_<i.bodyEndToken;_++){this.activatePendingSymbols(_);const x=this.tokens[_];if(Hn(x))continue;if(x.text==="@"){_=this.preserveAttribute(_);continue}if(x.text==="."){const C=this.nextSig(_);C!==void 0&&((m=this.tokens[C])==null?void 0:m.kind)==="ident"&&this.preserveToken(C,"member");continue}if(x.text==="enable"||x.text==="requires"||x.text==="diagnostic"){_=this.preserveStatement(_,"directive");continue}if(x.text==="for"){const C=c("for-init",_),L=this.nextSig(_);(L===void 0||((g=this.tokens[L])==null?void 0:g.text)!=="(")&&this.functionFallback(i,"for without parenthesized header",_),s.push({scopeId:C,headerDepth:0,awaitingBody:!1});continue}const A=s[s.length-1];if(A&&A.bodyDepth===void 0&&(x.text==="("&&A.headerDepth++,x.text===")"&&(A.headerDepth--,A.headerDepth<=0&&(A.awaitingBody=!0))),x.text==="{"){h++;const C=gT(s,L=>L.awaitingBody&&L.bodyDepth===void 0);C&&(C.bodyDepth=h),c("block",_);continue}if(x.text==="}"){const C=h;for(d(_),h--;s.length>0&&s[s.length-1].bodyDepth===C;)d(_),s.pop();h<0&&this.functionFallback(i,"unmatched closing brace",_);continue}if(x.text===":"){_=this.preserveTypeFrom(_+1,["=",";",",",")","{"],i.bodyEndToken);continue}if(x.text==="-"&&((b=this.tokens[this.nextSig(_)??-1])==null?void 0:b.text)===">"){_=this.preserveTypeFrom((this.nextSig(_)??_)+1,["{"],i.bodyEndToken);continue}if(x.text==="let"||x.text==="const"||x.text==="var"){_=this.collectLocalDeclaration(_,r[r.length-1],i);continue}if(x.kind==="ident"&&!this.preserved.has(_)){const C=this.resolve(x.text,r);C!==void 0?this.references.push({name:x.text,tokenIndex:_,declarationId:C,scopeId:r[r.length-1],functionId:i.id}):this.preserveToken(_,"unknown")}}for(;r.length>2;)d(i.bodyEndToken)}collectLocalDeclaration(i,r,s){var g,b;const c=this.tokens[i].text;let d=i+1;if(c==="var"){const _=this.nextSig(i);if(_!==void 0&&((g=this.tokens[_])==null?void 0:g.text)==="<"){const x=this.findMatching(_,"<",">");if(x===void 0)return this.functionFallback(s,"unparseable var template",_),_;this.preserveRange(_,x,"type"),d=x+1}}const h=this.findNextIdent(d);if(h===void 0||h>=s.bodyEndToken)return this.functionFallback(s,`${c} without identifier`,i),i;this.addDeclaration(this.tokens[h].text,c,h,r,s.id,!0,this.findStatementEnd(i));const m=this.nextSig(h);return m!==void 0&&((b=this.tokens[m])==null?void 0:b.text)===":"?this.preserveTypeFrom(m+1,["=",";",",",")"],s.bodyEndToken):h}addDeclaration(i,r,s,c,d,h,m){const g=this.declarations.length;return this.declarations.push({id:g,name:i,kind:r,tokenIndex:s,scopeId:c,functionId:d,safeToRename:h}),m!==void 0?this.pendingSymbols.push({name:i,id:g,scopeId:c,activateAfter:m}):this.activateSymbol(i,g,c),g}activatePendingSymbols(i){for(let r=this.pendingSymbols.length-1;r>=0;r--){const s=this.pendingSymbols[r];s.activateAfter>=i||(this.activateSymbol(s.name,s.id,s.scopeId),this.pendingSymbols.splice(r,1))}}activateSymbol(i,r,s){let c=this.symbolsByScope.get(s);c||(c=new Map,this.symbolsByScope.set(s,c)),c.has(i)||c.set(i,r)}resolve(i,r){var s;for(let c=r.length-1;c>=0;c--){const d=(s=this.symbolsByScope.get(r[c]))==null?void 0:s.get(i);if(d!==void 0)return d}}preserveAttribute(i){var d;this.preserveToken(i,"attribute");const r=this.nextSig(i);if(r===void 0)return i;this.preserveToken(r,"attribute");const s=this.nextSig(r);if(s===void 0||((d=this.tokens[s])==null?void 0:d.text)!=="(")return r;const c=this.findMatching(s,"(",")");return c===void 0?(this.preserveRange(s,s,"attribute"),s):(this.preserveRange(s,c,"attribute"),c)}preserveTypeFrom(i,r,s){let c=0,d=0,h=0,m=i-1;for(let g=i;g<s;g++){const b=this.tokens[g];if(!Hn(b)){if(c===0&&d===0&&h===0&&r.includes(b.text))return Math.max(i-1,g-1);if(b.text==="<")c++;else if(b.text===">")c=Math.max(0,c-1);else if(b.text==="(")d++;else if(b.text===")"){if(d===0&&r.includes(")"))return Math.max(i-1,g-1);d=Math.max(0,d-1)}else b.text==="["?h++:b.text==="]"&&(h=Math.max(0,h-1));b.kind==="ident"&&this.preserveToken(g,"type"),m=g}}return m}preserveStatement(i,r){const s=this.findStatementEnd(i);return this.preserveRange(i,s,r),s}preserveRange(i,r,s){for(let c=i;c<=r;c++)this.tokens[c]&&this.tokens[c].kind!=="lineComment"&&this.tokens[c].kind!=="blockComment"&&this.preserveToken(c,s)}preserveToken(i,r){this.preserved.has(i)||this.preserved.set(i,r)}createScope(i,r,s,c){const d=this.scopes.length;return this.scopes.push({id:d,kind:i,parentId:r,functionId:s,startToken:c}),d}nextSig(i){for(let r=i+1;r<this.tokens.length;r++)if(!Hn(this.tokens[r]))return r}findNextIdent(i){for(let r=i;r<this.tokens.length;r++){const s=this.tokens[r];if(!Hn(s)){if(s.kind==="ident")return r;if(s.text!=="@")return}}}findNextText(i,r){for(let s=i;s<this.tokens.length;s++)if(!Hn(this.tokens[s])&&this.tokens[s].text===r)return s}findStatementEnd(i){let r=0;for(let s=i;s<this.tokens.length;s++){const c=this.tokens[s].text;if(c==="(")r++;else if(c===")")r=Math.max(0,r-1);else if(r===0&&(c===";"||c==="{"||c==="}"))return s}return this.tokens.length-1}findMatching(i,r,s){let c=0;for(let d=i;d<this.tokens.length;d++){const h=this.tokens[d].text;if(h===r&&c++,h===s&&(c--,c===0))return d}}hasEntryAttributeBefore(i){for(let r=i-1;r>=0;r--){const s=this.tokens[r];if(!Hn(s)){if(s.text===")"||s.kind==="ident"||s.text==="@"){const c=s.text;if(c==="compute"||c==="vertex"||c==="fragment")return!0;continue}break}}return!1}moduleFallback(i,r){this.moduleFallbackReasons.push(`${i} at token ${r}`)}functionFallback(i,r,s){i.skipped=!0,i.fallbackReasons.push(`${r} at token ${s}`)}};u(_m,"ScopeWalker");let Yd=_m;function gT(n,i){for(let r=n.length-1;r>=0;r--)if(i(n[r]))return n[r]}u(gT,"findLast");function Hn(n){return n.kind==="lineComment"||n.kind==="blockComment"}u(Hn,"isTrivia");const bT=new Set(["textureSample","textureSampleBias","textureSampleLevel","textureSampleGrad","textureGather","textureSampleBaseClampToEdge"]),vT=new Set(["textureSampleCompare","textureSampleCompareLevel","textureGatherCompare"]);function yT(n,i,r){const s=new Map;for(let c=0;c<n.length;c++){const d=n[c],h=i[c],m=Xy(d.tokens),g=new Map;for(const _ of h.vars){const x=qt(_.attrs,"group"),A=qt(_.attrs,"binding"),C=m.declarations.find(L=>L.kind==="global"&&L.name===_.name);x!==void 0&&A!==void 0&&C&&g.set(C.id,{group:x,binding:A})}const b=new Map;for(const _ of m.declarations){if(_.kind!=="function")continue;const x=m.functions.find(A=>A.nameTokenIndex===_.tokenIndex);x&&b.set(_.id,x.id)}for(const _ of h.entries){const x=m.functions.find(H=>H.name===_.name),A=[];let C=m.fallback.wholeModule||!x;!C&&x&&(C=!Qy(x.id,new Map,new Set,m,g,b,A));const L=x?ET(x.id,m,g,b):r.map(Id);s.set(_,C?TT(r,L):AT(A))}}return s}u(yT,"entrySamplingPairs");function Qy(n,i,r,s,c,d,h){var x,A;const m=s.functions[n];if(!m||m.skipped)return!1;const g=`${n}|${[...i].map(([C,L])=>`${C}:${L.group}:${L.binding}`).join(",")}`;if(r.has(g))return!0;r.add(g);const b=s.references.filter(C=>C.functionId===n),_=new Map(b.map(C=>[C.tokenIndex,C]));for(let C=m.bodyStartToken+1;C<m.bodyEndToken;C++){const L=(x=s.tokens[C])==null?void 0:x.text,H=bT.has(L??"")?"filtering":vT.has(L??"")?"comparison":void 0,P=_.get(C),J=P&&d.get(P.declarationId);if(!H&&J===void 0)continue;const te=wT(s,C);if(te===void 0||((A=s.tokens[te])==null?void 0:A.text)!=="(")continue;const ce=xT(s,te);if(!ce)return!1;const Ae=ce.map(([se,xe])=>_T(se,xe,s,c,i));if(H){const se=L==="textureGather"&&!ST(ce[0],s,c,i)?1:0,xe=Ae[se],_e=Ae[se+1];if(!xe||!_e)return!1;h.push({texture:xe,sampler:_e,mode:H})}else{const se=s.declarations.filter(_e=>_e.kind==="param"&&_e.functionId===J).sort((_e,O)=>_e.tokenIndex-O.tokenIndex),xe=new Map;for(let _e=0;_e<se.length;_e++)Ae[_e]&&xe.set(se[_e].id,Ae[_e]);if(!Qy(J,xe,r,s,c,d,h))return!1}}return!0}u(Qy,"walk");function _T(n,i,r,s,c){for(const d of r.references){if(d.tokenIndex<n||d.tokenIndex>i)continue;const h=s.get(d.declarationId)??c.get(d.declarationId);if(h)return h}}u(_T,"resolveOrigin");function ST(n,i,r,s){const c=i.references.find(d=>d.tokenIndex>=n[0]&&d.tokenIndex<=n[1]);return(c==null?void 0:c.tokenIndex)===n[0]?r.get(c.declarationId)??s.get(c.declarationId):void 0}u(ST,"directOrigin");function xT(n,i){const r=[];let s=1,c=0,d=0,h=0,m=i+1;for(let g=i+1;g<n.tokens.length;g++){const b=n.tokens[g].text;if(b==="(")s++;else if(b===")"){if(s--,s===0)return r.push([m,g-1]),r}else b==="["?c++:b==="]"?c--:b==="{"?d++:b==="}"?d--:b==="<"?h++:b===">"?h--:b===","&&s===1&&c===0&&d===0&&h===0&&(r.push([m,g-1]),m=g+1)}}u(xT,"argumentRanges");function wT(n,i){for(let r=i+1;r<n.tokens.length;r++)if(n.tokens[r].kind!=="lineComment"&&n.tokens[r].kind!=="blockComment")return r}u(wT,"nextSignificant");function ET(n,i,r,s){const c=[n],d=new Set,h=new Map;for(;c.length;){const m=c.pop();if(!d.has(m)){d.add(m);for(const g of i.references){if(g.functionId!==m)continue;const b=r.get(g.declarationId);b&&h.set(`${b.group}:${b.binding}`,b);const _=s.get(g.declarationId);_!==void 0&&c.push(_)}}}return[...h.values()]}u(ET,"staticallyUsedBindings");function TT(n,i){const r=new Set(i.map(h=>`${h.group}:${h.binding}`)),s=n.filter(h=>r.has(`${h.group}:${h.binding}`)),c=s.filter(h=>{var m;return((m=h.bindingLayout)==null?void 0:m.kind)==="texture"&&h.bindingLayout.texture.sampleType==="unfilterable-float"&&!h.bindingLayout.texture.multisampled}),d=s.filter(h=>{var m;return((m=h.bindingLayout)==null?void 0:m.kind)==="sampler"&&h.bindingLayout.sampler.type==="filtering"});return c.flatMap(h=>d.map(m=>({texture:Id(h),sampler:Id(m),mode:"filtering"})))}u(TT,"conservativePairs");function Id(n){return{group:n.group,binding:n.binding}}u(Id,"ref");function AT(n){const i=new Set;return n.filter(r=>{const s=`${r.texture.group}:${r.texture.binding}:${r.sampler.group}:${r.sampler.binding}:${r.mode}`;return i.has(s)?!1:(i.add(s),!0)})}u(AT,"dedupe");function RT(n,i){const r=n.map(_E),s=zE(n,r),c=NE(r,s),d=[],h=[];for(const b of r)for(const _ of b.vars){const x=qt(_.attrs,"group"),A=qt(_.attrs,"binding");if(x===void 0||A===void 0)continue;const C=Ga(_.type,_.path,s),L=Z3(C,_.addressSpace),H=_.addressSpace==="uniform"||_.addressSpace==="storage"?Zs(C,_.addressSpace,_.name,_.mangledName,c):void 0;H&&h.push(H),d.push({group:x,binding:A,name:_.name,mangledName:_.mangledName,type:C,kind:L,addressSpace:_.addressSpace,access:_.access,struct:C.kind==="identifier"?c.structs.get(C.mangledName??C.name):void 0,layout:H,bindingLayout:W3(L,_.addressSpace,_.access,C,H)})}d.sort((b,_)=>b.group-_.group||b.binding-_.binding);const m=DT(n,r,d),g=yT(n,r,d);return{bindings:d,entryPoints:r.flatMap(b=>b.entries.map(_=>MT(_,r.flatMap(x=>x.structs),s,c,m.get(_)??d,g.get(_)??[]))),overrides:r.flatMap(b=>b.overrides),featuresRequired:[...new Set(r.flatMap(b=>b.features))],aliases:[...c.aliases.values()],structs:[...c.structs.values()],hostShareableLayouts:h}}u(RT,"reflect");function DT(n,i,r){const s=new Map;for(let c=0;c<n.length;c++){const d=n[c],h=i[c],m=Xy(d.tokens),g=m.fallback.wholeModule,b=new Map;for(const x of m.declarations){if(x.kind!=="function")continue;const A=m.functions.find(C=>C.nameTokenIndex===x.tokenIndex);A&&b.set(x.id,A.id)}const _=new Map;for(const x of h.vars){const A=qt(x.attrs,"group"),C=qt(x.attrs,"binding");if(A===void 0||C===void 0)continue;const L=m.declarations.find(H=>H.kind==="global"&&H.name===x.name);L&&_.set(L.id,{group:A,binding:C})}for(const x of h.entries){const A=m.functions.find(P=>P.name===x.name);if(g||!A){s.set(x,r);continue}const C=[A.id],L=new Set,H=new Map;for(;C.length;){const P=C.pop();if(!L.has(P)&&(L.add(P),!!m.functions[P]))for(const J of m.references){if(J.functionId!==P)continue;const te=_.get(J.declarationId);te&&H.set(`${te.group}:${te.binding}`,te);const ce=b.get(J.declarationId);ce!==void 0&&C.push(ce)}}s.set(x,[...H.values()].sort((P,J)=>P.group-J.group||P.binding-J.binding))}}return s}u(DT,"entryBindingUses");function MT(n,i,r,s,c,d){return{name:n.name,mangledName:n.mangledName,stage:n.stage,...n.workgroupSize?{workgroupSize:n.workgroupSize}:{},bindings:c.map(({group:h,binding:m})=>({group:h,binding:m})),samplingPairs:d,...n.stage==="vertex"?{inputs:OT(n,i,r,s)}:{}}}u(MT,"publicEntryPoint");function OT(n,i,r,s){var d;const c=[];for(const h of n.params){if(wv(h.attrs,"builtin"))continue;const m=Ga(h.type,n.path,r),g=qt(h.attrs,"location");if(g!==void 0){c.push({name:h.name,location:g,type:m});continue}const b=ml(m,s);if(b.kind!=="identifier")continue;const _=i.find(A=>A.mangledName===(b.mangledName??b.name)),x=s.structs.get(b.mangledName??b.name);if(_)for(let A=0;A<_.members.length;A++){const C=_.members[A];if(wv(C.attrs,"builtin"))continue;const L=qt(C.attrs,"location");L!==void 0&&c.push({name:C.name,location:L,type:((d=x==null?void 0:x.members[A])==null?void 0:d.type)??Ga(C.type,_.path,r)})}}return c}u(OT,"vertexInputs");function wv(n,i){return n.some(r=>r.name===i)}u(wv,"hasAttr");function Fh(n,i="<runtime>"){const r=fT(n,i),s=I3(r);if(s.imports.length>0)throw Ie("VGPU-WGSL-REFLECT-SOURCE-IMPORT","reflectSource() accepts a single raw WGSL string; use resolveShader() for WGSL import graphs.");return RT([{path:i,source:n,tokens:r,parsed:s}])}u(Fh,"reflectSource");function Hh(){const n=new Map;return{getOrCreate(i,r,s,c){const d=s.map(Lo),h=`${i}:${r}:${d.join("|")}`,m=n.get(h);if(m)return m.bindGroup;const g=c();return n.set(h,{identities:d,bindGroup:g}),g},evictIdentity(i){const r=Lo(i);for(const[s,c]of n)c.identities.includes(r)&&n.delete(s)},clearDraw(i){const r=`${i}:`;for(const s of n.keys())s.startsWith(r)&&n.delete(s)},dispose(){n.clear()}}}u(Hh,"createBindGroupCache");function Lo(n){return typeof n=="string"||typeof n=="number"?String(n):`${n.kind}:${n.id}`}u(Lo,"identityKey");function As(n,i,r){const s=n[i];if(!s)throw new I({code:"VGPU-REFLECT-ENTRY-METADATA-MISSING",message:`Entry point '${n.name}' has no reflected ${i}.`,fix:"Pass the reflection from reflectSource()/resolveShader().",where:r});return s}u(As,"entryMetadata");const ko=new WeakMap;function ws(n,i){if(!n.gpu.pushErrorScope||!n.gpu.popErrorScope)return;n.gpu.pushErrorScope("validation");const r=ko.get(n.gpu);r?r.push(i):ko.set(n.gpu,[i])}u(ws,"pushClaimedGroupValidationScope");function an(n){const i=ko.get(n.gpu);if(!(i!=null&&i.length)||!n.gpu.popErrorScope)return;const r=i.pop();return i.length||ko.delete(n.gpu),{context:r,error:n.gpu.popErrorScope()}}u(an,"popLastClaimedGroupValidationScope");function Ky(n){const i=[];let r=an(n);for(;r;)i.push(r),r=an(n);return i}u(Ky,"popClaimedGroupValidationScopes");function UT(n){const i=an(n);i&&Ph(i)}u(UT,"discardLastClaimedGroupValidationScope");function Zy(n){for(const i of Ky(n))Ph(i)}u(Zy,"discardClaimedGroupValidationScopes");function Vt(n){for(const i of n)Ph(i)}u(Vt,"discardClaimedGroupValidationResults");function jh(n){var i,r;return((r=(i=n.gpu.queue).onSubmittedWorkDone)==null?void 0:r.call(i))??Promise.resolve()}u(jh,"submittedWorkDone");function Wy(n,i=[],r={}){return CT(n,i,r.errorSink??NT)}u(Wy,"claimedGroupValidationDone");function Go(n,i){return{context:n.context,error:zT(n.error,i.error)}}u(Go,"preferClaimedGroupValidationResult");async function zT(n,i){const r=await Promise.allSettled([n,i]);for(const c of r)if(c.status==="fulfilled"&&c.value)return c.value;const s=r.find(c=>c.status==="rejected");if((s==null?void 0:s.status)==="rejected")throw s.reason;return null}u(zT,"preferValidationError");async function CT(n,i,r){await jh(n);for(const s of i)try{const c=await s.error;c&&await r(ul(s.context.label,s.context.group,c))}catch(c){await r(ul(s.context.label,s.context.group,c))}}u(CT,"settleClaimedGroupValidations");function Ph(n){n.error.catch(()=>{})}u(Ph,"suppressClaimedGroupValidationResult");function NT(n){console.error(n)}u(NT,"defaultErrorSink");function Jy(n,i,r,s){var c;try{i.end()}catch(d){const h=Ky(n);Vt(r),Vt(h),r.length=0;const m=((c=h[0])==null?void 0:c.context)??s;throw m?ul(m.label,m.group,d):d}}u(Jy,"endRenderPassWithClaimValidation");let LT=1;const Ev=new WeakMap;function kT(n){return n===null||typeof n!="object"||ArrayBuffer.isView(n)||n instanceof ArrayBuffer||Array.isArray(n)?!0:n instanceof ln||n instanceof ei?!1:!t_(n)}u(kT,"isPlainValue");function Xd(n){return typeof n!="object"||n===null||Array.isArray(n)||ArrayBuffer.isView(n)||n instanceof ArrayBuffer||n instanceof ln||n instanceof ei?!1:!t_(n)}u(Xd,"isPlainObject$1");function Tv(n,i,r){var s;switch((s=n.bindingLayout)==null?void 0:s.kind){case"buffer":return GT(n,i,r);case"texture":return BT(n,i,r);case"sampler":return $T(n,i);case"storageTexture":throw Jn(n,"storage texture","Pass a storage-compatible texture.");case"externalTexture":throw Jn(n,"external texture","Pass a compatible GPUExternalTexture.");default:throw Jn(n,"reflected resource","Fix shader reflection bindingLayout.")}}u(Tv,"normalizeResource");function GT(n,i,r){const s=U3(i);if(s)return s[Gh](n,r.sourceHint);if(i instanceof ln)return Vd(i,`${r.sourceHint}.set`),qT(n,i.options.usage),{resource:{buffer:i.gpu},identity:i.resourceIdentity,unsubscribe:u(c=>i.onDestroy(c),"unsubscribe")};if(HT(i))return Vd(i.buffer,`${r.sourceHint}.set`),{resource:{buffer:i.gpu,offset:0,size:i.size},identity:i.buffer.resourceIdentity,unsubscribe:u(c=>i.buffer.onDestroy(c),"unsubscribe")};if(i_(i))return{resource:i,identity:Rs(i.buffer)};if(Yh(i))return{resource:{buffer:i},identity:Rs(i)};throw Jn(n,"buffer",`Pass a compatible Buffer/Uniform: ${n.name}.set({ ${n.name}: gpu.device.createBuffer(...) }).`)}u(GT,"normalizeBufferResource");function BT(n,i,r){var c;const s=e_(i);if(s){const d=s.color;Av(n,d,r);const h=(c=s.onTexturesRecreated)==null?void 0:c.bind(s);return{resource:d.createView(),identity:d.resourceIdentity,unsubscribe:u(m=>s.onDestroy(m),"unsubscribe"),onRecreate:h?m=>h(m):void 0}}if(i instanceof ei)return FT(n,i.usage),Av(n,i,r),{resource:i.createView(),identity:i.resourceIdentity,unsubscribe:u(d=>i.onDestroy(d),"unsubscribe")};if(n_(i))return{resource:i.createView(),identity:i.resourceIdentity??Rs(i)};if(typeof i=="object"&&i!==null)return{resource:i,identity:Rs(i)};throw Jn(n,"texture/target",`Pass a Texture or Target: ${n.name}.set({ ${n.name}: scene.color }) or set({ ${n.name}: scene }).`)}u(BT,"normalizeTextureResource");function $T(n,i){if(VT(i))return{resource:i,identity:Rs(i)};throw Jn(n,"sampler",`Use the cached sampler: set({ ${n.name}: sampler(gpu) }).`)}u($T,"normalizeSamplerResource");function VT(n){return typeof n!="object"||n===null||n instanceof ln||n instanceof ei?!1:!Yh(n)&&!i_(n)&&!n_(n)&&!e_(n)}u(VT,"isSamplerLike");function qT(n,i){var s;const r=((s=n.bindingLayout)==null?void 0:s.kind)==="buffer"?n.bindingLayout.buffer.type:void 0;if(r==="uniform"&&!i.includes("uniform"))throw Jn(n,"uniform buffer","Create with usage: ['uniform','copy_dst'].");if((r==="storage"||r==="read-only-storage")&&!i.includes("storage"))throw Jn(n,"storage buffer","Create with usage: ['storage','copy_dst'].")}u(qT,"validateBufferUsage");function FT(n,i){if(!i.includes("texture_binding")&&!i.includes("render_attachment"))throw Jn(n,"sampled texture","Use texture_binding usage or a sampleable Target.")}u(FT,"validateTextureUsage");function Av(n,i,r){if(!(!r.filterableTexture||r.float32Filterable)&&(i.format==="r32float"||i.format==="rg32float"||i.format==="rgba32float"))throw kw(r.sourceHint,n,i.format,i.label??"texture",r.pairedSampler)}u(Av,"validateTextureFilterability");function e_(n){if(typeof n!="object"||n===null)return;const i=n;if(!(!i.resourceIdentity||!i.color||typeof i.onDestroy!="function"))return i}u(e_,"asTarget");function t_(n){const i=n;return"gpu"in i||"bindGroup"in i||"createView"in i||"resourceIdentity"in i}u(t_,"hasAnyResourceShape");function Rs(n){if(typeof n!="object"||n===null)return`value:${String(n)}`;let i=Ev.get(n);return i||(i={kind:"external",id:LT++},Ev.set(n,i)),i}u(Rs,"syntheticIdentity");function HT(n){return typeof n=="object"&&n!==null&&"gpu"in n&&"size"in n&&"buffer"in n&&n.buffer instanceof ln}u(HT,"isUniformLike");function n_(n){return typeof n=="object"&&n!==null&&typeof n.createView=="function"}u(n_,"isTextureLike");function i_(n){return typeof n=="object"&&n!==null&&"buffer"in n&&Yh(n.buffer)}u(i_,"isGPUBufferBinding");function Yh(n){return typeof n=="object"&&n!==null&&"size"in n&&"usage"in n&&typeof n.destroy=="function"}u(Yh,"isRawGPUBuffer");function a_(n,i){jT(n);const r=new ArrayBuffer(n.size);return Ih(new DataView(r),n,0,i),r}u(a_,"writeLayoutValue");function jT(n){if(n.size===void 0)throw et("set",`No se puede inferir byteLength para layout runtime-sized '${n.name}'.`)}u(jT,"ensureStaticLayoutSize");function Ih(n,i,r,s){if(i.members)return PT(n,i.members,r,s);YT(n,i,r,s)}u(Ih,"writeValue");function PT(n,i,r,s){const c=s;for(const d of i)Ih(n,d.layout,r+d.offset,c==null?void 0:c[d.name])}u(PT,"writeStruct");function YT(n,i,r,s){switch(i.type.kind){case"scalar":return Xh(n,r,i.type.name,s);case"vector":return IT(n,r,i.type,s);case"matrix":return XT(n,i,r,s);case"array":return QT(n,i,r,s);default:throw et("set",`No hay writer para layout ${i.type.kind}.`)}}u(YT,"writeLeafValue");function Xh(n,i,r,s){r==="f32"?n.setFloat32(i,Number(s??0),!0):r==="i32"?n.setInt32(i,Number(s??0),!0):r==="u32"||r==="bool"?n.setUint32(i,r==="bool"?s?1:0:Number(s??0),!0):n.setUint16(i,KT(Number(s??0)),!0)}u(Xh,"writeScalar");function IT(n,i,r,s){const c=s,d=r_(r.element);for(let h=0;h<r.width;h++)Xh(n,i+h*d,Qh(r.element),(c==null?void 0:c[h])??0)}u(IT,"writeVector");function XT(n,i,r,s){const c=i.type,d=s,h=r_(c.element),m=i.stride??16;for(let g=0;g<c.columns;g++)for(let b=0;b<c.rows;b++)Xh(n,r+g*m+b*h,Qh(c.element),(d==null?void 0:d[g*c.rows+b])??0)}u(XT,"writeMatrix");function QT(n,i,r,s){var h;const c=s,d=i.stride??((h=i.element)==null?void 0:h.size)??0;if(!i.element)throw et("set","Array layout sin element layout.");for(let m=0;m<((c==null?void 0:c.length)??0);m++)Ih(n,i.element,r+m*d,c[m])}u(QT,"writeArray");function r_(n){return Qh(n)==="f16"?2:4}u(r_,"scalarByteSize");function Qh(n){if(n.kind!=="scalar")throw et("set",`Expected scalar, got ${n.kind}`);return n.name}u(Qh,"scalarName");function KT(n){const i=new Float32Array(1),r=new Uint32Array(i.buffer);i[0]=n;const s=r[0],c=s>>16&32768,d=s&8388607,h=s>>23&255;if(h===255)return c|(d?32256:31744);const m=h-127+15;return m>=31?c|31744:m<=0?m<-10?c:c|(d|8388608)>>1-m+13:c|m<<10|d>>13}u(KT,"float32ToFloat16");const Rv=new WeakMap;function l_(n,i){const r=new Map,s=new Set;for(const d of i){const h=d.stage==="vertex"?1:d.stage==="fragment"?2:4;for(const m of As(d,"bindings","visibility")){const g=`${m.group}:${m.binding}`;r.set(g,(r.get(g)??0)|h)}for(const m of As(d,"samplingPairs","visibility"))m.mode==="filtering"&&s.add(`${m.texture.group}:${m.texture.binding}`)}const c=u(d=>r.get(`${d.group}:${d.binding}`)??0,"policy");return Object.defineProperty(c,"filterable",{value:s}),c}u(l_,"visibilityForEntries");function s_(n,i,r=Kh){return n.flatMap(s=>{var d;if(s.group!==i)return[];const c=r(s);return c===0?[]:[{binding:s.binding,visibility:c,...tA(s,((d=r.filterable)==null?void 0:d.has(`${s.group}:${s.binding}`))??!1)}]})}u(s_,"bindGroupLayoutEntriesForGroup");function u_(n,i,r,s=Kh){const c=new Map,d=r.bindings.filter(m=>s(m)!==0).map(m=>m.group),h=Math.max(-1,...d);for(let m=0;m<=h;m++)c.set(m,WT(n,i,r,m,s));return c}u(u_,"bindGroupLayoutsForReflection");function ZT(n,i){return n.gpu.createPipelineLayout({bindGroupLayouts:JT(i)})}u(ZT,"pipelineLayoutFor");function WT(n,i,r,s,c=Kh){return o_(n,`${i}.group${s}.bgl`,s_(r.bindings,s,c))}u(WT,"createBindGroupLayout");function o_(n,i,r){let s=Rv.get(n.gpu);s||(s=new Map,Rv.set(n.gpu,s));const c=JSON.stringify(r),d=s.get(c);if(d)return d;const h=wy(n.gpu.createBindGroupLayout({label:i,entries:r}),{entries:r});return s.set(c,h),h}u(o_,"cachedBindGroupLayout");function JT(n){const i=Math.max(-1,...n.keys()),r=[];for(let s=0;s<=i;s++)r.push(eA(n,s));return r}u(JT,"contiguousLayouts$1");function eA(n,i){const r=n.get(i);if(!r)throw et("pipelineLayout",`Bind groups must be contiguous for pipeline layout; missing group(${i}).`);return r}u(eA,"requiredLayout$1");function tA(n,i){const r=n.bindingLayout;if(!r)throw et("bindGroupLayout",`Binding '${n.name}' does not have a reflected bindingLayout.`);return i&&r.kind==="texture"&&r.texture.sampleType==="unfilterable-float"&&!r.texture.multisampled?{texture:{...r.texture,sampleType:"float"}}:nA(r)}u(tA,"layoutEntry");function nA(n){switch(n.kind){case"buffer":return{buffer:{...n.buffer}};case"sampler":return{sampler:{...n.sampler}};case"texture":return{texture:{...n.texture}};case"storageTexture":return{storageTexture:{...n.storageTexture}};case"externalTexture":return{externalTexture:{}}}}u(nA,"reflectedToWebGPU");function Kh(n){const i=globalThis.GPUShaderStage,r=(i==null?void 0:i.VERTEX)??1,s=(i==null?void 0:i.FRAGMENT)??2,c=(i==null?void 0:i.COMPUTE)??4;return n.kind==="buffer"?r|s|c:s|c}u(Kh,"defaultVisibility");function c_(n){const i=iA(n.reflection),r=[...n.bindGroupLayouts.keys()].sort((O,j)=>O-j),s=new Map;function c(O){const j=[];for(const[ne,ae]of Object.entries(O))j.push(...h(ne,ae));return j}u(c,"set");function d(O){var ne;const j=n.bindGroupLayouts.get(O.info.group);return!!j&&!!((ne=zr(j))!=null&&ne.entries.some(ae=>ae.binding===O.info.binding))}u(d,"bindingIsActive");function h(O,j){const ne=i.get(O);if(ne)return m(ne,O,j);const ae=aA(O,i,n.label);if(!ae)throw et(`${n.label}.set`,`Binding '${O}' does not exist in '${n.label}'.`);return g(ae,O,j)}u(h,"setNamedValue");function m(O,j,ne){se(O.info.group);const ae=Dv(O.info,ne);Mv(O,j,ae);const pe=Eo(O.identity);return ae==="lib"?b(O,uA(O.libValue,ne)):x(O,ne),d(O)?Dd(O,pe):[]}u(m,"setBinding");function g(O,j,ne){se(O.info.group);const ae=Dv(O.info,ne);if(Mv(O,j,ae),rA(O,j,ae),ae!=="lib")throw et(`${n.label}.set`,`Member '${j}' needs a JS value; set resource '${O.info.name}' instead.`);const pe=Eo(O.identity);return b(O,{...oA(O.libValue),[j]:ne}),d(O)?Dd(O,pe):[]}u(g,"setBindingMember");function b(O,j){const ne=_e(O);O.libValue=j;const ae=a_(ne,j);O.buffer||xe(O,ne.size),O.bytes=ae,O.buffer.write(ae,0)}u(b,"setLibOwned");function _(O){var pe,qe;const j=(pe=zr(n.bindGroupLayouts.get(O.group)))==null?void 0:pe.entries.find(Ee=>Ee.binding===O.binding),ne=n.reflection.entryPoints.flatMap(Ee=>As(Ee,"samplingPairs",n.label)).find(Ee=>Ee.mode==="filtering"&&Ee.texture.group===O.group&&Ee.texture.binding===O.binding),ae=ne&&n.reflection.bindings.find(Ee=>Ee.group===ne.sampler.group&&Ee.binding===ne.sampler.binding);return{sourceHint:n.label,filterableTexture:((qe=j==null?void 0:j.texture)==null?void 0:qe.sampleType)==="float",float32Filterable:n.device.features.has("float32-filterable"),pairedSampler:ae}}u(_,"resourceContext");function x(O,j){var ae,pe,qe,Ee;const ne=Tv(O.info,j,_(O.info));(ae=O.unsubscribe)==null||ae.call(O),(pe=O.unsubscribeRecreate)==null||pe.call(O),O.resource=ne.resource,O.identity=ne.identity,O.unsubscribe=(qe=ne.unsubscribe)==null?void 0:qe.call(ne,()=>{O.identity&&n.cache.evictIdentity(O.identity)}),O.unsubscribeRecreate=(Ee=ne.onRecreate)==null?void 0:Ee.call(ne,()=>A(O,j))}u(x,"setUserOwned");function A(O,j){var pe,qe,Ee,Oe,N;const ne=Eo(O.identity);O.identity&&n.cache.evictIdentity(O.identity);const ae=Tv(O.info,j,_(O.info));if((pe=O.unsubscribe)==null||pe.call(O),(qe=O.unsubscribeRecreate)==null||qe.call(O),O.resource=ae.resource,O.identity=ae.identity,O.unsubscribe=(Ee=ae.unsubscribe)==null?void 0:Ee.call(ae,()=>{O.identity&&n.cache.evictIdentity(O.identity)}),O.unsubscribeRecreate=(Oe=ae.onRecreate)==null?void 0:Oe.call(ae,()=>A(O,j)),d(O))for(const Y of Dd(O,ne))(N=n.onIdentityChange)==null||N.call(n,Y)}u(A,"rebindRecreatedResource");function C(O,j,ne){L(O),lA(n.label,O,j,ne);const ae=s.has(O)?`claimed-group:${O}`:void 0;return s.set(O,j),ae}u(C,"claimGroup");function L(O){const j=n.bindGroupLayouts.get(O);if(!j)throw et(`${n.label}.layout`,`@group(${O}) does not exist in '${n.label}'.`);return j}u(L,"layout");function H(){return r.map(P)}u(H,"bindGroups");function P(O){var Oe;const j=s.get(O);if(j)return{group:O,bindGroup:j,offsets:[],claimValidation:J(j,O)};const ne=new Set((Oe=zr(L(O)))==null?void 0:Oe.entries.map(N=>N.binding)),ae=n.reflection.bindings.filter(N=>N.group===O&&ne.has(N.binding)),pe=te(ae),qe=ce(ae),Ee=n.cache.getOrCreate(n.drawId,O,qe,()=>n.device.gpu.createBindGroup({label:`${n.label}.group${O}`,layout:L(O),entries:pe}));return{group:O,bindGroup:Ee,offsets:[]}}u(P,"bindGroupFor");function J(O,j){return Ey(O)?void 0:{label:n.label,group:j}}u(J,"rawClaimValidation");function te(O){return O.map(j=>{const ne=Ae(j);return{binding:j.binding,resource:ne.resource}})}u(te,"bindGroupEntries");function ce(O){return O.map(j=>Ae(j).identity)}u(ce,"identitiesFor");function Ae(O){const j=i.get(O.name);if(!(j!=null&&j.resource)||!j.identity)throw Gw(n.label,O);return j}u(Ae,"requiredState");function se(O){if(s.has(O))throw Bw(n.label,O)}u(se,"ensureGroupSettable");function xe(O,j){O.buffer=n.device.createBuffer({size:j,usage:["uniform","copy_dst"],label:`${n.label}.${O.info.name}`}),O.resource={buffer:O.buffer.gpu,offset:0,size:j},O.identity=O.buffer.resourceIdentity,O.unsubscribe=O.buffer.onDestroy(()=>n.cache.evictIdentity(O.buffer.resourceIdentity))}u(xe,"createLibBuffer");function _e(O){var j;if(O.info.kind!=="buffer"||!((j=O.info.layout)!=null&&j.size))throw et(`${n.label}.set`,`Binding '${O.info.name}' needs a compatible resource, not JS.`);return O.info.layout}return u(_e,"requiredLibLayout"),{get groups(){return r},set:c,claimGroup:C,layout:L,bindGroups:H,bindingState(O){const j=i.get(O);if(!(!(j!=null&&j.ownership)||!j.resource||!j.identity))return{info:j.info,ownership:j.ownership,resource:j.resource,identity:j.identity}}}}u(c_,"createSetCore");function iA(n){return new Map(n.bindings.map(i=>[i.name,{info:i,memberOwnership:new Map}]))}u(iA,"initializeBindings");function aA(n,i,r){var c,d;let s;for(const h of i.values())if((d=(c=h.info.layout)==null?void 0:c.members)!=null&&d.some(m=>m.name===n)){if(s)throw et(`${r}.set`,`Binding member '${n}' is ambiguous in '${r}'; set the complete binding.`);s=h}return s}u(aA,"findMemberBinding");function Dv(n,i){var r;return((r=n.bindingLayout)==null?void 0:r.kind)==="buffer"&&kT(i)?"lib":"user"}u(Dv,"ownershipFor");function Mv(n,i,r){if(n.ownership&&n.ownership!==r)throw Ry(i,n.ownership);n.ownership??(n.ownership=r)}u(Mv,"latchBindingOwnership");function rA(n,i,r){const s=n.memberOwnership.get(i);if(s&&s!==r)throw Ry(i,s);n.memberOwnership.set(i,r)}u(rA,"latchMemberOwnership");function lA(n,i,r,s){const c=Ey(r);if(!c)return;const d=zr(s);if(!d)return;const h=sA(d.entries,c.layout.entries);if(h)throw $w(n,i,h)}u(lA,"validateClaimedGroup");function sA(n,i){if(n.length!==i.length)return`expected ${n.length} bindings and received ${i.length}`;const r=Ov(n),s=Ov(i);for(const[c,d]of r){const h=s.get(c);if(!h)return`missing @binding(${c})`;if(Uv(d)!==Uv(h))return`@binding(${c}) does not match the reflected layout`}}u(sA,"layoutMismatchReason");function Ov(n){return new Map(n.map(i=>[i.binding,i]))}u(Ov,"entriesByBinding");function Uv(n){return JSON.stringify({binding:n.binding,visibility:n.visibility,buffer:n.buffer,sampler:n.sampler,texture:n.texture,storageTexture:n.storageTexture,externalTexture:n.externalTexture?{}:void 0})}u(Uv,"entrySignature");function Dd(n,i){const r=Eo(n.identity);return!r||i===r?[]:[{group:n.info.group,binding:n.info.binding,bindingName:n.info.name,bindingKind:n.info.kind,previousIdentity:i,newIdentity:r}]}u(Dd,"identityChangeFor");function Eo(n){return n===void 0?void 0:Lo(n)}u(Eo,"identityString");function uA(n,i){return Xd(n)&&Xd(i)?{...n,...i}:i}u(uA,"mergeLibValue");function oA(n){return Xd(n)?n:{}}u(oA,"objectValue");const cA="rgba8unorm",Zh=Object.freeze([0,0,0,1]);function Bo(n,i){const r=n,s=Array.isArray(n)?n:[r==null?void 0:r.r,r==null?void 0:r.g,r==null?void 0:r.b,r==null?void 0:r.a];if(s.length!==4||!s.every(c=>typeof c=="number"&&Number.isFinite(c)))throw h3(i);return Wh(n)}u(Bo,"validateClearColor");function Wh(n){const i=n;return Array.isArray(n)?[n[0],n[1],n[2],n[3]]:{r:i.r,g:i.g,b:i.b,a:i.a}}u(Wh,"copyClearColor");function To(n){return n.colors??[{format:n.format??cA}]}u(To,"colorSpecsFor");function f_(n){return n.depth===!0?"depth24plus":n.depth||void 0}u(f_,"depthFormatFor");function d_(n){const i=n.msaa;if(i===!0||i===4)return 4;if(i===void 0||i===!1)return 1;const r=My();throw r.code="VGPU-TARGET-MSAA-INVALID",r.message=`msaa received ${i}; WebGPU 1|4; use true`,r}u(d_,"sampleCountFor");function fA(n,i){if(!(n!=null&&n.size))throw My();const r=f_(n);if(r==="stencil8")throw s3(r);if(d_(n)===4)for(const s of To(n))dA(s.format,i)}u(fA,"validateTargetOptions");function dA(n,i){if(i.isCompatibilityMode&&n==="rgba16float")throw et("target","Dawn compatibility mode does not support rgba16float+msaa.","Use rgba8unorm for MSAA here, or disable msaa.")}u(dA,"validateMsaaFormat");function hA(n,i,r,s){const c={view:(i??n).createView(),resolveTarget:i?n.createView():void 0,loadOp:s?"load":"clear",storeOp:i?"discard":"store"};return s||(c.clearValue=h_(r)),c}u(hA,"colorAttachment");function mA(n,i,r,s,c){if(c){const h={view:n.createView(),depthReadOnly:!0};return Ds(n.format)&&(h.stencilReadOnly=!0),h}const d={view:n.createView(),depthLoadOp:i?"load":"clear",depthStoreOp:n.sampleCount>1?"discard":"store"};return i||(d.depthClearValue=r??1),n.format&&Ds(n.format)&&(d.stencilLoadOp=i?"load":"clear",d.stencilStoreOp=n.sampleCount>1?"discard":"store",i||(d.stencilClearValue=s??0)),d}u(mA,"depthAttachment");function Ds(n){return!!n&&n.includes("stencil")}u(Ds,"hasStencilAspect");function h_(n){return Array.isArray(n)?{r:n[0],g:n[1],b:n[2],a:n[3]}:n}u(h_,"colorValue");function m_(n,i){return n[0]===i[0]&&n[1]===i[1]}u(m_,"sameSize");function Wo(n){return typeof n=="object"&&n!==null&&typeof n.renderPassDescriptor=="function"}u(Wo,"isTarget");let pA=1,gA=1;const bA=new WeakMap,vA=new WeakMap;function p_(n){var i;return Wo(n)?{colors:n.colors.map(r=>r.format),depth:(i=n.depth)==null?void 0:i.format,sampleCount:n.sampleCount}:typeof n!="object"||n===null?{colors:[]}:{colors:Array.isArray(n.colors)?[...n.colors]:n.colors??[],depth:n.depth,sampleCount:n.sampleCount??1}}u(p_,"normalizeSignature");function $o(n){return`${n.colors.join(",")}:${n.depth??"none"}:${n.sampleCount??1}`}u($o,"signatureKeyOf");function g_(n,i){if(!Array.isArray(n.colors)||n.colors.length===0)throw go(i,"colors must be a non-empty array.");const r=n.colors.find(c=>typeof c!="string"||c.length===0);if(r!==void 0)throw go(i,`colors must contain only GPUTextureFormat strings; received ${String(r)}.`);if(n.depth!==void 0&&(typeof n.depth!="string"||n.depth.length===0))throw go(i,"depth must be a GPUTextureFormat string.");const s=n.sampleCount??1;if(s!==1&&s!==4)throw go(i,`sampleCount must be 1 or 4; received ${String(s)}.`)}u(g_,"validateTargetSignature");function yA(n){const i=`${Nv(bA,n.module,()=>pA++)}|${Nv(vA,n.pipelineLayout,()=>gA++)}|${wA(n.vertexBufferLayouts??[])}|${$o(n.signature)}`,r=n.topology||n.stripIndexFormat?`${i}|${n.topology??"triangle-list"}|${n.stripIndexFormat??"none"}`:i,s=n.cullMode||n.frontFace?`${r}|${n.cullMode??"none"}|${n.frontFace??"ccw"}`:r,c=n.unclippedDepth?`${s}|unclipped`:s,d=n.depthKey?`${c}|${n.depthKey}`:c,h=n.stencilKey?`${d}|${n.stencilKey}`:d,m=n.multisampleKey?`${h}|${n.multisampleKey}`:h,g=n.constantsKey?`${m}|${n.constantsKey}`:m,b=n.entryKey?`${g}|${n.entryKey}`:g;return n.fragmentKey?`${b}|${n.fragmentKey}`:b}u(yA,"pipelineKeyOf");function Qd(n,i,r,s,c){if(s===void 0)return i.find(h=>h.stage===r);if(typeof s!="string")throw So(n,`${r} received ${Kd(s)}; expected an entry point name string.`,c);const d=i.find(h=>h.name===s);if(!d)throw So(n,`"${s}" matches no entry point in the shader; available entry points: ${zv(i)}.`,c);if(d.stage!==r)throw So(n,`"${s}" is a @${d.stage} entry point, not @${r}; available entry points: ${zv(i)}.`,c);return d}u(Qd,"selectEntryPoint");function zv(n){return n.length?n.map(i=>`"${i.name}" (@${i.stage})`).join(", "):"none"}u(zv,"availableEntryPoints");function b_(n,i,r,s){if(i!==void 0&&(typeof i!="object"||i===null||Array.isArray(i)))throw po(n,`received ${Kd(i)}; expected { overrideNameOrId: number | boolean }.`,s);const c=new Map(r.map(h=>[Cv(h),h])),d={};for(const[h,m]of Object.entries(i??{})){if(!c.has(h))throw po(n,`"${h}" matches no override in the shader; available overrides: ${_A(r)}.`,s);if(typeof m=="boolean"){d[h]=m?1:0;continue}if(typeof m!="number"||!Number.isFinite(m))throw po(n,`"${h}" received ${Kd(m)}; use a finite number or a boolean (WebGPU converts the value to the override's WGSL type, and NaN/Infinity fail that conversion).`,s);d[h]=m}for(const h of r){const m=Cv(h);if(h.defaultValue===void 0&&!(m in d))throw po(n,`override '${h.name}' has no default value and must be provided; add constants: { "${m}": value }.`,s)}return Object.keys(d).length===0?{}:{constants:d,constantsKey:SA(d)}}u(b_,"normalizeConstantsOptions");function Cv(n){return n.id!==void 0?String(n.id):n.name}u(Cv,"overrideIdentifierOf");function _A(n){return n.length?n.map(i=>i.id!==void 0?`"${i.id}" (@id of ${i.name})`:`"${i.name}"`).join(", "):"none"}u(_A,"availableOverrides");function SA(n){return`cn~${Object.entries(n).sort(([i],[r])=>i<r?-1:i>r?1:0).map(([i,r])=>`${i}=${r}`).join("~")}`}u(SA,"constantsKeyFor");function Kd(n){if(typeof n=="string")return`"${n}"`;try{return JSON.stringify(n)??String(n)}catch{return String(n)}}u(Kd,"previewConstant");function v_(n){const i=new Map;return{get(r,s){let c=i.get(r);return c||(c=n.gpu.createShaderModule({label:s,code:r}),i.set(r,c)),c},dispose(){i.clear()}}}u(v_,"createShaderModuleCache");function y_(n){const i=new Map;return{get(r){const s=EA(r);let c=i.get(s);return c||(c=n.gpu.createPipelineLayout({bindGroupLayouts:TA(r)}),i.set(s,c)),c},dispose(){i.clear()}}}u(y_,"createPipelineLayoutCache");function __(n,i={}){return new Zd(n,i)}u(__,"createPipelineStore");var it,Ui,_a,Ns,qr,Mt,S_,x_,w_,Wd,Jd;const Sm=class Sm{constructor(i,r){V(this,Mt);M(this,"device");V(this,it,new Map);V(this,Ui,new Set);V(this,_a);V(this,Ns);V(this,qr,!1);var s;this.device=i,q(this,_a,r.errorSink??(()=>{})),q(this,Ns,(s=r.registerSettledSource)==null?void 0:s.call(r,()=>[...y(this,Ui)]))}getReady(i){var r;return(r=y(this,it).get(i))==null?void 0:r.pipeline}getSync(i,r,s){var m;B(this,Mt,Wd).call(this,s.where);const c=y(this,it).get(i);if(c!=null&&c.pipeline)return c.pipeline;const d=c??{};c||y(this,it).set(i,d);const h=B(this,Mt,S_).call(this,i,d,r,s);if(!h){d.pending||y(this,it).delete(i);return}return d.pipeline=h,(m=d.pending)==null||m.resolve(h),d.pending=void 0,h}getAsync(i,r,s){B(this,Mt,Wd).call(this,s.where);const c=y(this,it).get(i);if(c!=null&&c.pipeline)return Promise.resolve(c.pipeline);if(c!=null&&c.pending)return c.pending.promise;const d={},h=xA();d.pending=h,y(this,it).set(i,d);let m;try{m=r()}catch(g){const b=ps(s.where,g,s.signature);return h.reject(b),y(this,it).delete(i),h.promise}return B(this,Mt,Jd).call(this,m),m.then(g=>{y(this,it).get(i)!==d||d.pipeline||d.pending!==h||(d.pipeline=g,d.pending=void 0,h.resolve(g))},g=>{y(this,it).get(i)!==d||d.pipeline||d.pending!==h||(d.pending=void 0,y(this,it).delete(i),h.reject(ps(s.where,g,s.signature)))}),h.promise}dispose(){var r,s;if(y(this,qr))return;q(this,qr,!0);const i=hv("gpu.dispose");for(const c of y(this,it).values())(r=c.pending)==null||r.reject(i);y(this,it).clear(),y(this,Ui).clear(),(s=y(this,Ns))==null||s.call(this)}};it=new WeakMap,Ui=new WeakMap,_a=new WeakMap,Ns=new WeakMap,qr=new WeakMap,Mt=new WeakSet,S_=u(function(i,r,s,c){const d=this.device.gpu,h=typeof d.pushErrorScope=="function"&&typeof d.popErrorScope=="function";h&&d.pushErrorScope("validation");try{const m=s();return h&&B(this,Mt,x_).call(this,i,r,c),m}catch(m){h&&B(this,Mt,w_).call(this);const g=ps(c.where,m,c.signature);y(this,_a).call(this,g);return}},"#createSyncPipeline"),x_=u(function(i,r,s){const c=this.device.gpu.popErrorScope().then(d=>{if(!d)return;const h=ps(s.where,d,s.signature);return y(this,it).get(i)===r&&y(this,it).delete(i),y(this,_a).call(this,h)},d=>{const h=ps(s.where,d,s.signature);return y(this,it).get(i)===r&&y(this,it).delete(i),y(this,_a).call(this,h)});B(this,Mt,Jd).call(this,c)},"#trackSyncErrorScope"),w_=u(function(){var r,s;const i=(s=(r=this.device.gpu).popErrorScope)==null?void 0:s.call(r);i&&i.catch(()=>{})},"#suppressSyncErrorScopePop"),Wd=u(function(i){if(y(this,qr))throw hv(i)},"#assertUsable"),Jd=u(function(i){y(this,Ui).add(i),i.catch(()=>{}).then(()=>y(this,Ui).delete(i),()=>y(this,Ui).delete(i))},"#track"),u(Sm,"DevicePipelineStore");let Zd=Sm;function xA(){let n,i;const r=new Promise((s,c)=>{n=s,i=c});return r.catch(()=>{}),{promise:r,resolve:n,reject:i}}u(xA,"createDeferred");function Nv(n,i,r){let s=n.get(i);return s||(s=r(),n.set(i,s)),s}u(Nv,"idFor");function wA(n){return JSON.stringify(n.map(i=>({arrayStride:i.arrayStride,stepMode:i.stepMode??"vertex",attributes:[...i.attributes].map(r=>({shaderLocation:r.shaderLocation,offset:r.offset,format:r.format}))})))}u(wA,"vertexLayoutHash");function EA(n){return JSON.stringify([...n.entries()].map(([i,r])=>({group:i,entries:RA(r)})))}u(EA,"pipelineLayoutKeyOf");function TA(n){const i=Math.max(-1,...n.keys()),r=[];for(let s=0;s<=i;s++)r.push(AA(n,s));return r}u(TA,"contiguousLayouts");function AA(n,i){const r=n.get(i);if(!r)throw l3(i);return r}u(AA,"requiredLayout");function RA(n){var i;return(((i=zr(n))==null?void 0:i.entries)??[]).map(r=>({binding:r.binding,visibility:r.visibility,buffer:r.buffer?{...r.buffer}:void 0,sampler:r.sampler?{...r.sampler}:void 0,texture:r.texture?{...r.texture}:void 0,storageTexture:r.storageTexture?{...r.storageTexture}:void 0,externalTexture:r.externalTexture?{...r.externalTexture}:void 0}))}u(RA,"layoutEntries");const DA=Qs("frame-state");function Jo(n){return n.service(DA,MA)}u(Jo,"frameState");function MA(){const n=new Set;let i=Lv(),r=!1,s=!1;const c={time:0,deltaTime:0,frameCount:0,advanceBy(d){c.deltaTime=d,c.time+=d,s=!0},tick(){if(r)throw Oy();r=!0;try{const d=Lv();s?s=!1:(c.deltaTime=Math.max(0,(d-i)/1e3),c.time+=c.deltaTime),i=d,c.frameCount+=1;for(const h of[...n])h()}finally{r=!1}},onAdvance(d){return n.add(d),()=>{n.delete(d)}}};return c}u(MA,"createFrameState");function Lv(){var n,i;return((i=(n=globalThis.performance)==null?void 0:n.now)==null?void 0:i.call(n))??Date.now()}u(Lv,"nowMs");function OA(n,i,r={}){const s=mt(n,"surface"),c=zA(s),d=c.get(i);if(d&&!d.disposed)throw o3(d.label);const h=new Vo(s.device,i,r,b=>{c.get(b.canvas)===b&&c.delete(b.canvas),m(),g()}),m=Jo(s).onAdvance(()=>h.applyAutoResize()),g=s.own("resource",()=>h.dispose());return c.set(i,h),h}u(OA,"surface");const UA=Qs("surfaces");function zA(n){return n.service(UA,()=>new Map)}u(zA,"openSurfaces");let ys=0,Jh=0;function CA(){return ys>0}u(CA,"isSurfaceResizeCallbackActive");function E_(){return Jh>0}u(E_,"isFrameActive");function NA(){Jh+=1}u(NA,"enterFrame");function LA(){Jh-=1}u(LA,"leaveFrame");function em(n){return n instanceof Vo}u(em,"isSurface");var Ls,Sa,xa,jn,Fr,zi,Ci,Ve,eh,T_,A_,th,en;const xm=class xm{constructor(i,r,s,c){V(this,Ve);M(this,"device");M(this,"canvas");M(this,"options");M(this,"unregister");M(this,"resourceIdentity",Qo("render-target"));M(this,"label");M(this,"context");M(this,"autoResize");M(this,"layoutBacked");M(this,"format");V(this,Ls,new sl);V(this,Sa,new Set);V(this,xa,new Set);V(this,jn);V(this,Fr);V(this,zi,!1);V(this,Ci,!1);this.device=i,this.canvas=r,this.options=s,this.unregister=c,this.label=s.label,q(this,Fr,s.clearColor===void 0?Zh:Bo(s.clearColor,"surface.clearColor"));const d=r.getContext("webgpu");if(!d)throw u3();if(this.context=d,this.layoutBacked=kA(r),s.autoResize===!0&&!this.layoutBacked)throw f3();this.autoResize=s.autoResize??(s.size?!1:this.layoutBacked),q(this,jn,Gv(s.dpr)),this.format=s.format??BA();const h=GA(r,s,this.layoutBacked,y(this,jn));(s.size||this.layoutBacked)&&kv(r,h),d.configure({device:i.gpu,format:this.format,alphaMode:s.alphaMode??"premultiplied",colorSpace:s.colorSpace??"srgb",usage:$A()})}get gpu(){return this.context}get size(){return B(this,Ve,en).call(this),Ao(this.canvas)}get texelSize(){const i=this.size;return[1/i[0],1/i[1]]}get color(){return B(this,Ve,en).call(this),new ei(this.device,this.context.getCurrentTexture(),{size:this.size,format:this.format,usage:["render_attachment","texture_binding","copy_src"],label:this.options.label?`${this.options.label}.color`:"surface.color"},"external")}get colors(){return[this.color]}get depth(){B(this,Ve,en).call(this)}get sampleCount(){return B(this,Ve,en).call(this),1}get dpr(){return y(this,jn)}get clearColor(){return Wh(y(this,Fr))}set clearColor(i){q(this,Fr,Bo(i,"surface.clearColor"))}get disposed(){return y(this,zi)}resize(i){if(B(this,Ve,en).call(this),y(this,Ci))throw d3(this.options.label);B(this,Ve,eh).call(this,qo(i),y(this,jn),!0)}applyAutoResize(){if(y(this,zi)||!this.autoResize||!this.layoutBacked)return;const i=Gv(this.options.dpr),r=R_(this.canvas,i);B(this,Ve,eh).call(this,r,i,!0)}onResize(i){B(this,Ve,en).call(this),y(this,Sa).add(i),q(this,Ci,!0),ys+=1;try{i(B(this,Ve,th).call(this))}finally{ys-=1,q(this,Ci,!1)}return()=>{y(this,Sa).delete(i)}}async read(){return B(this,Ve,en).call(this),this.color.read()}async readFloats(){return B(this,Ve,en).call(this),this.color.readFloats()}onDestroy(i){return B(this,Ve,en).call(this),y(this,Ls).onDestroy(this,i)}onTexturesRecreated(i){return B(this,Ve,en).call(this),y(this,xa).add(i),()=>{y(this,xa).delete(i)}}renderPassDescriptor(i={}){const{clear:r=[0,0,0,1],preserve:s}=i;B(this,Ve,en).call(this);const c={view:this.context.getCurrentTexture().createView(),loadOp:s?"load":"clear",storeOp:"store"};return s||(c.clearValue=h_(r)),{colorAttachments:[c]}}dispose(){var i,r;if(!y(this,zi)){q(this,zi,!0);try{(r=(i=this.context).unconfigure)==null||r.call(i)}catch{}this.unregister(this),y(this,Sa).clear(),y(this,xa).clear(),y(this,Ls).emit(this)}}};Ls=new WeakMap,Sa=new WeakMap,xa=new WeakMap,jn=new WeakMap,Fr=new WeakMap,zi=new WeakMap,Ci=new WeakMap,Ve=new WeakSet,eh=u(function(i,r,s){const c=!m_(Ao(this.canvas),i);q(this,jn,r),c&&(kv(this.canvas,i),B(this,Ve,T_).call(this),s&&B(this,Ve,A_).call(this))},"#applyResize"),T_=u(function(){for(const i of[...y(this,xa)])i()},"#emitTexturesRecreated"),A_=u(function(){q(this,Ci,!0),ys+=1;try{const i=B(this,Ve,th).call(this);for(const r of[...y(this,Sa)])r(i)}finally{ys-=1,q(this,Ci,!1)}},"#notify"),th=u(function(){const i=Ao(this.canvas);return{width:i[0],height:i[1],dpr:y(this,jn),surface:this}},"#event"),en=u(function(){if(y(this,zi))throw c3(this.options.label)},"#assertLive"),u(xm,"CanvasSurface");let Vo=xm;function kA(n){return typeof n.clientWidth=="number"}u(kA,"isLayoutBacked");function GA(n,i,r,s){return i.size?qo(i.size):r?R_(n,s):qo(Ao(n))}u(GA,"initialCanvasSize");function R_(n,i){const r=n;return qo([Math.round(r.clientWidth*i),Math.round(r.clientHeight*i)])}u(R_,"layoutCanvasSize");function Ao(n){const i=n;return[i.width,i.height]}u(Ao,"canvasSize");function kv(n,i){const r=n;r.width=i[0],r.height=i[1]}u(kv,"setCanvasSize");function qo(n){return[Math.max(1,Math.floor(n[0])),Math.max(1,Math.floor(n[1]))]}u(qo,"sanitizeSize");function Gv(n){const i=globalThis.devicePixelRatio??1;return Array.isArray(n)?Math.min(n[1],Math.max(n[0],i)):typeof n=="number"?n:i}u(Gv,"effectiveDpr");function BA(){var n,i,r;return((r=(i=(n=globalThis.navigator)==null?void 0:n.gpu)==null?void 0:i.getPreferredCanvasFormat)==null?void 0:r.call(i))??"bgra8unorm"}u(BA,"preferredCanvasFormat");function $A(){const n=globalThis.GPUTextureUsage;return n?n.RENDER_ATTACHMENT|n.TEXTURE_BINDING|n.COPY_SRC:void 0}u($A,"canvasTextureUsage");const VA={drawIndirect:{bytes:16,args:"4 u32 values: vertexCount, instanceCount, firstVertex, firstInstance"},drawIndexedIndirect:{bytes:20,args:"5 32-bit values: indexCount, instanceCount, firstIndex, baseVertex (signed), firstInstance"},dispatchWorkgroupsIndirect:{bytes:12,args:"3 u32 values: workgroupCountX, workgroupCountY, workgroupCountZ"}};function D_(n,i,r,s){const c=typeof r=="object"&&r!==null?r.buffer:void 0,d=Bv(r)?r:Bv(c)?c:void 0;if(!d)throw ca(n,`received ${$v(r)}; expected a StorageBuffer or { buffer, offset? }.`,i);const h=d===r?0:r.offset??0;if(typeof h!="number"||!Number.isInteger(h)||h<0)throw ca(n,`offset must be an integer >= 0; received ${$v(h)}.`,i);if(h%4!==0)throw ca(n,`offset must be a multiple of 4 (WebGPU requires "indirectOffset is a multiple of 4"); received ${h}.`,i);if(!d.buffer.options.usage.includes("indirect"))throw ca(n,`the buffer lacks the "indirect" usage (WebGPU requires "indirectBuffer.usage contains INDIRECT"); create it with storage(gpu, ${d.size}, { indirect: true }).`,i);const{bytes:m,args:g}=VA[s];if(h+m>d.size)throw ca(n,`${s} reads ${m} bytes (${g}) at offset ${h}, but offset + ${m} = ${h+m} exceeds the buffer size ${d.size}.`,i);return{buffer:d.gpu,offset:h}}u(D_,"resolveIndirect");function Bv(n){return typeof n=="object"&&n!==null&&"gpu"in n&&"size"in n&&n.buffer instanceof ln}u(Bv,"isStorageBufferFacade");function $v(n){if(typeof n=="string")return`"${n}"`;try{return JSON.stringify(n)??String(n)}catch{return String(n)}}u($v,"previewIndirect");const Fo=Symbol("vgpu.frame.drawable");function qA(n){return n==null?void 0:n[Fo]}u(qA,"frameDrawableOf");const M_=Symbol("vgpu.frame.bundle");function FA(n){return n==null?void 0:n[M_]}u(FA,"frameBundleOf");const ec=Symbol("vgpu.frame.passAttachment");function HA(n){return typeof(n==null?void 0:n[ec])=="function"?n:void 0}u(HA,"framePassAttachmentOf");function jA(n,i){return tc(mt(n,"sampler")).sampler(i)}u(jA,"sampler");let Vv=1;function PA(n){const i=new Map,r=new WeakMap;return{sampler(s={}){const c=nh(s);let d=i.get(c);return d||(d=n.gpu.createSampler(s),i.set(c,d),r.set(d,{kind:"sampler",id:Vv++})),d},identity(s){let c=r.get(s);return c||(c={kind:"sampler",id:Vv++},r.set(s,c)),c}}}u(PA,"createSamplerCache");function nh(n){if(n===null||typeof n!="object")return JSON.stringify(n);if(Array.isArray(n))return`[${n.map(nh).join(",")}]`;const i=n;return`{${Object.keys(i).sort().map(r=>`${JSON.stringify(r)}:${nh(i[r])}`).join(",")}}`}u(nh,"stableKey");const YA=Qs("render-service");function tc(n){return n.service(YA,IA)}u(tc,"renderService");function IA(n){const i=n.device,r=Hh(),s=__(i,{errorSink:u(m=>n.reportError(m),"errorSink"),registerSettledSource:u(m=>n.registerSettledSource(m),"registerSettledSource")}),c=v_(i),d=y_(i),h=PA(i);return n.own("service",()=>{s.dispose(),c.dispose(),d.dispose(),r.dispose()}),{binds:r,pipelines:s,shaderModules:c,pipelineLayouts:d,sampler:u(m=>h.sampler(m),"sampler")}}u(IA,"createRenderService");function tm(n){if(typeof n=="string")return n;if(!XA(n)||!("version"in n)||n.version!==1)throw bo(n);const r=n.wgsl;if(typeof r!="string")throw bo(n);return r}u(tm,"toWgsl");function XA(n){return typeof n=="object"&&n!==null}u(XA,"isObject");function QA(n,i){const r=mt(n,"draw"),s=tc(r),c=tm(i.shader);return new Ho(r.device,c,{...i,shader:c},s.binds,void 0,s.pipelines,s.shaderModules,s.pipelineLayouts,d=>r.reportError(d),d=>{r.trackDelivery(d)})}u(QA,"draw");let KA=1;const O_=new WeakMap;var Hr,Be,U_,z_,_s,C_,N_,L_,k_,ih,ah;const wm=class wm{constructor(i,r,s,c=Hh(),d,h=__(i),m=v_(i),g=y_(i),b,_){V(this,Be);M(this,"source");M(this,"label");V(this,Hr,new Map);this.source=r,He(i,"Draw.constructor"),this.label=s.label??"draw";const x=KA++,A=Fh(r,`${this.label}.wgsl`),C=rR(this.label,s.entry),L=Qd(this.label,A.entryPoints,"vertex",C.vertex,"draw"),H=Qd(this.label,A.entryPoints,"fragment",C.fragment,"draw"),P=lR(A,L,H),J=[L,H].filter(Z=>!!Z),te=l_(A.bindings,J);ZA(i,this.label,A.bindings,J,te);const ce=s.geometry,Ae=L?As(L,"inputs",this.label):[],se=ce&&cl in ce?ce[cl](Ae,`${this.label}.geometry`):ce==null?void 0:ce.vertexBufferLayouts,xe=new Map(u_(i,this.label,A,te)),_e=g.get(xe),O=m.get(r,`${this.label}.shader`),j=TR(),ne=eR(this.label,s),ae=nR(this.label,s,ne),pe=sR(i,this.label,s),qe=fR(i,this.label,s),Ee=pR(this.label,s),Oe=bR(this.label,s),N=b_(this.label,s.constants,A.overrides,"draw"),Y=c_({device:i,label:this.label,drawId:x,reflection:A,bindGroupLayouts:xe,cache:c,onIdentityChange:u(Z=>j.markStale({kind:"binding-identity",drawLabel:this.label,...Z}),"onIdentityChange")});O_.set(this,{id:x,device:i,opts:s,vertexBufferLayouts:se,cache:c,defaultTarget:d,reflection:A,visibility:te,vertexEntry:(L==null?void 0:L.name)??"vs_main",fragmentEntry:(H==null?void 0:H.name)??"fs_main",entryKey:P,setCore:Y,bindGroupLayouts:xe,pipelineLayout:_e,shaderModule:O,pipelineStore:h,pipelineLayouts:g,errorSink:b,trackSettled:_,resolvedPipelineKeys:new Set,recordedIn:j,...ne,...ae,...pe,...qe,...Ee,...Oe,...N}),s.set&&this.set(s.set);for(const Z of s.targets??[])this.compileSync(Z)}get gpu(){const i=de(this);for(const r of i.resolvedPipelineKeys){const s=i.pipelineStore.getReady(r);if(s)return s}}get targets(){return de(this).opts.targets}get[Fo](){return this}writesDepth(){return wR(this)}stencilWritingOps(){return ER(this)}set(i){const r=de(this);He(r.device,`${this.label}.set`);for(const s of r.setCore.set(i))r.recordedIn.markStale({kind:"binding-identity",drawLabel:this.label,...s});return this}group(i,r){const s=de(this);He(s.device,`${this.label}.group`);const c=y(this,Hr).get(i)??this.layout(i),d=s.setCore.claimGroup(i,r,c);return s.recordedIn.markStale({kind:"group-claim",drawLabel:this.label,group:i,previousIdentity:d,newIdentity:`claimed-group:${i}`}),this}layout(i,r={}){return He(de(this).device,`${this.label}.layout`),r.dynamicOffsets?B(this,Be,U_).call(this,i):de(this).setCore.layout(i)}draw(i={}){var x,A,C,L;He(de(this).device,`${this.label}.draw`);const r=Wo(i)?{target:i}:i,s=de(this),c=r.target??s.defaultTarget;if(!c)throw Bd(`${this.label}.draw`);ey(c,`${this.label}.draw`);const d=s.device.gpu.createCommandEncoder(),h=d.beginRenderPass(c.renderPassDescriptor()),m=[];try{this.encode(h,c,r,H=>m.push(H))}catch(H){Vt(m),Zy(s.device);try{h.end()}catch{}throw H}Jy(s.device,h,m,(x=m[0])==null?void 0:x.context);let g;const b=(A=m[0])==null?void 0:A.context;b&&ws(s.device,b);try{g=d.finish()}catch(H){const P=b?an(s.device):void 0;Vt(m),P&&Vt([P]);const J=(P==null?void 0:P.context)??b;if(J){Jv(s,J.label,J.group,H);return}throw H}if(b){const H=an(s.device);H&&(m[0]=m[0]?Go(H,m[0]):H)}const _=(C=m[0])==null?void 0:C.context;_&&ws(s.device,_);try{s.device.gpu.queue.submit([g])}catch(H){const P=_?an(s.device):void 0;Vt(m),P&&Vt([P]);const J=(P==null?void 0:P.context)??_;if(J){Jv(s,J.label,J.group,H);return}throw H}if(_){const H=an(s.device);H&&(m[0]=m[0]?Go(H,m[0]):H)}if(m.length){const H=Wy(s.device,m,{errorSink:s.errorSink});(L=s.trackSettled)==null||L.call(s,H)}}encode(i,r,s={},c){He(de(this).device,`${this.label}.encode`);const d=this.pipelineFor(r,!0);if(!d)return;i.setPipeline(d);const h=de(this);h.blendConstant&&i.setBlendConstant(h.blendConstant),h.stencilRef!==void 0&&i.setStencilReference(h.stencilRef);for(const m of h.setCore.bindGroups())B(this,Be,z_).call(this,i,m,s,c);B(this,Be,L_).call(this,i,s)}compile(i){He(de(this).device,`${this.label}.compile`);const{key:r,signature:s,signatureKey:c}=B(this,Be,_s).call(this,i,`${this.label}.compile`);return de(this).pipelineStore.getAsync(r,()=>B(this,Be,ah).call(this,s),{where:`${this.label}.compile`,signature:c}).then(()=>(He(de(this).device,`${this.label}.compile`),de(this).resolvedPipelineKeys.add(r),this))}compileSync(i){He(de(this).device,`${this.label}.compileSync`);const{key:r,signature:s,signatureKey:c}=B(this,Be,_s).call(this,i,`${this.label}.compileSync`);return de(this).pipelineStore.getSync(r,()=>B(this,Be,ih).call(this,s),{where:`${this.label}.compileSync`,signature:c})&&de(this).resolvedPipelineKeys.add(r),this}pipelineFor(i,r=!1){He(de(this).device,`${this.label}.pipelineFor`);const{key:s,signature:c,signatureKey:d}=B(this,Be,_s).call(this,i,`${this.label}.pipelineFor`,r),h=de(this).pipelineStore.getSync(s,()=>B(this,Be,ih).call(this,c),{where:`${this.label}.pipelineFor`,signature:d});return h&&de(this).resolvedPipelineKeys.add(s),h}pipelineForAsync(i){He(de(this).device,`${this.label}.pipelineForAsync`);const{key:r,signature:s,signatureKey:c}=B(this,Be,_s).call(this,i,`${this.label}.pipelineForAsync`);return de(this).pipelineStore.getAsync(r,()=>B(this,Be,ah).call(this,s),{where:`${this.label}.pipelineForAsync`,signature:c}).then(h=>(He(de(this).device,`${this.label}.pipelineForAsync`),de(this).resolvedPipelineKeys.add(r),h))}};Hr=new WeakMap,Be=new WeakSet,U_=u(function(i){const r=de(this);r.setCore.layout(i);const s=y(this,Hr).get(i);if(s)return s;const c=RR(this,i),d=o_(r.device,`${this.label}.group${i}.dynamic.bgl`,c);return y(this,Hr).set(i,d),r.bindGroupLayouts.set(i,d),r.pipelineLayout=r.pipelineLayouts.get(r.bindGroupLayouts),d},"#dynamicLayout"),z_=u(function(i,r,s,c){const d=AR(s.offsets,r.group,r.offsets);if(!r.claimValidation||!c){i.setBindGroup(r.group,r.bindGroup,d);return}ws(de(this).device,r.claimValidation);try{i.setBindGroup(r.group,r.bindGroup,d)}catch(m){throw UT(de(this).device),ul(r.claimValidation.label,r.claimValidation.group,m)}const h=an(de(this).device);h&&c(h)},"#setBindGroup"),_s=u(function(i,r,s=!1){const c=B(this,Be,C_).call(this,i,r,s),d=$o(c);return{signature:c,signatureKey:d,key:B(this,Be,N_).call(this,c)}},"#compileKey"),C_=u(function(i,r,s=!1){var m;const c=de(this),d=i??c.defaultTarget;if(!d)throw Bd(r);s||ey(d,r);const h=p_(d);if(g_(h,r),c.colorStates&&c.colorStates.length!==h.colors.length)throw kd(this.label,`expected one entry per color attachment; colors has ${c.colorStates.length}, but the target signature has ${h.colors.length}.`,r);if((m=c.multisampleState)!=null&&m.alphaToCoverageEnabled&&(h.sampleCount??1)<=1)throw _o(this.label,`alphaToCoverage requires a multisampled target, but the target signature has sampleCount ${h.sampleCount??1}; create the target with msaa: true.`,r);if((c.stencilState||c.stencilRef!==void 0)&&!Ds(h.depth))throw Cr(this.label,`stencil requires a depth format with a stencil aspect, but the target signature has ${h.depth?`"${h.depth}"`:"no depth"}; create the target with depth: "depth24plus-stencil8".`,r);return h},"#signatureForKeyTarget"),N_=u(function(i){const r=de(this),s=r.opts.geometry;return yA({module:r.shaderModule,pipelineLayout:r.pipelineLayout,vertexBufferLayouts:r.vertexBufferLayouts,signature:i,fragmentKey:r.fragmentKey,topology:s==null?void 0:s.topology,stripIndexFormat:G_(s),cullMode:r.cullMode,frontFace:r.frontFace,unclippedDepth:r.unclippedDepth,depthKey:r.depthKey,stencilKey:r.stencilKey,multisampleKey:r.multisampleKey,constantsKey:r.constantsKey,entryKey:r.entryKey})},"#pipelineKey"),L_=u(function(i,r={}){const s=de(this).opts.geometry;if(s!=null&&s.vertexBuffers&&s.vertexBuffers.forEach((d,h)=>i.setVertexBuffer(h,d)),r.indirect!==void 0)return B(this,Be,k_).call(this,i,s,r);const c=JA(this.label,s,de(this).opts,r);if(!(s!=null&&s.indexBuffer))return i.draw(c.vertexCount,c.instanceCount,c.firstVertex,c.firstInstance);i.setIndexBuffer(s.indexBuffer,s.indexFormat??"uint32"),i.drawIndexed(c.indexCount,c.instanceCount,c.firstIndex,c.baseVertex,c.firstInstance)},"#encodeGeometry"),k_=u(function(i,r,s){const c=`${this.label}.draw`,d=WA.find(b=>s[b]!==void 0);if(d!==void 0)throw ca(this.label,`indirect cannot be combined with ${d} in the same call; the GPU reads the draw arguments from the buffer, so the CPU-side value would be ignored.`,c);const h=!!(r!=null&&r.indexBuffer),{buffer:m,offset:g}=D_(this.label,c,s.indirect,h?"drawIndexedIndirect":"drawIndirect");if(!h)return i.drawIndirect(m,g);i.setIndexBuffer(r.indexBuffer,r.indexFormat??"uint32"),i.drawIndexedIndirect(m,g)},"#encodeIndirect"),ih=u(function(i){const r=de(this);return r.device.gpu.createRenderPipeline({label:`${this.label}.pipeline`,layout:r.pipelineLayout,vertex:{module:r.shaderModule,entryPoint:r.vertexEntry,buffers:[...r.vertexBufferLayouts??[]],...r.constants?{constants:r.constants}:{}},fragment:{module:r.shaderModule,entryPoint:r.fragmentEntry,targets:qv(i,r),...r.constants?{constants:r.constants}:{}},primitive:Fv(r.opts.geometry,r.cullMode,r.frontFace,r.unclippedDepth),depthStencil:Xv(i,r),multisample:Zv(i,r)})},"#createPipeline"),ah=u(function(i){const r=de(this);return r.device.gpu.createRenderPipelineAsync({label:`${this.label}.pipeline`,layout:r.pipelineLayout,vertex:{module:r.shaderModule,entryPoint:r.vertexEntry,buffers:[...r.vertexBufferLayouts??[]],...r.constants?{constants:r.constants}:{}},fragment:{module:r.shaderModule,entryPoint:r.fragmentEntry,targets:qv(i,r),...r.constants?{constants:r.constants}:{}},primitive:Fv(r.opts.geometry,r.cullMode,r.frontFace,r.unclippedDepth),depthStencil:Xv(i,r),multisample:Zv(i,r)})},"#createPipelineAsync"),u(wm,"InternalDraw");let Ho=wm;function ZA(n,i,r,s,c){const d=n.limits;for(const[h,m,g]of[["vertex",1,"maxStorageBuffersInVertexStage"],["fragment",2,"maxStorageBuffersInFragmentStage"]]){const b=s.find(A=>A.stage===h);if(!b)continue;const _=r.filter(A=>{var C;return((C=A.bindingLayout)==null?void 0:C.kind)==="buffer"&&A.bindingLayout.buffer.type!=="uniform"&&c(A)&m}),x=d[g]??d.maxStorageBuffersPerShaderStage;if(x!==void 0&&_.length>x)throw Lw(i,h,b.name,_.length,x,_)}}u(ZA,"validateStorageStageLimits");const WA=["vertices","indices","instances","firstVertex","firstIndex","baseVertex","firstInstance"];function qv(n,i){return n.colors.map((r,s)=>{var g;const c=(g=i.colorStates)==null?void 0:g[s],d=(c==null?void 0:c.blendState)??i.blendState,h=(c==null?void 0:c.writeMask)??i.writeMask,m={format:r};return d&&(m.blend=d),h!==void 0&&(m.writeMask=h),m})}u(qv,"fragmentTargets");function JA(n,i,r,s){Ai(n,"DrawOptions.instances",r.instances),Ai(n,"DrawOptions.vertices",r.vertices),Ai(n,"DrawOptions.firstInstance",r.firstInstance),Ai(n,"DrawCallOptions.instances",s.instances),Ti(n,"DrawCallOptions.vertices",s.vertices),Ti(n,"DrawCallOptions.indices",s.indices),Ti(n,"DrawCallOptions.firstVertex",s.firstVertex),Ti(n,"DrawCallOptions.firstIndex",s.firstIndex),Ti(n,"DrawCallOptions.baseVertex",s.baseVertex),Ai(n,"DrawCallOptions.firstInstance",s.firstInstance),Ai(n,"GeometryLike.vertexCount",i==null?void 0:i.vertexCount),Ai(n,"GeometryLike.indexCount",i==null?void 0:i.indexCount),Ai(n,"GeometryLike.instanceCount",i==null?void 0:i.instanceCount),Ti(n,"GeometryLike.firstVertex",i==null?void 0:i.firstVertex),Ti(n,"GeometryLike.firstIndex",i==null?void 0:i.firstIndex),Ti(n,"GeometryLike.baseVertex",i==null?void 0:i.baseVertex);const c=!!(i!=null&&i.indexBuffer),h=(i==null?void 0:i.geometry)??(i&&cl in i?i:void 0),m=s.firstVertex??(i==null?void 0:i.firstVertex)??0,g=s.vertices??(i==null?void 0:i.vertexCount)??r.vertices??3,b=s.firstIndex??(i==null?void 0:i.firstIndex)??0,_=s.indices??(i==null?void 0:i.indexCount)??0,x=s.baseVertex??(i==null?void 0:i.baseVertex)??0;if(c)Hv(n,"index",b,_,h==null?void 0:h.indexCount);else if(s.indices!==void 0||s.firstIndex!==void 0||s.baseVertex!==void 0)throw ol(`${n}.draw`,"Index range needs an indexed geometry.");return c||Hv(n,"vertex",m,g,h==null?void 0:h.vertexCount),{instanceCount:s.instances??r.instances??(i==null?void 0:i.instanceCount)??1,firstInstance:s.firstInstance??r.firstInstance??0,vertexCount:g,firstVertex:m,indexCount:_,firstIndex:b,baseVertex:x}}u(JA,"resolveDrawCounts");function G_(n){const i=(n==null?void 0:n.topology)??"triangle-list";return(n==null?void 0:n.stripIndexFormat)??(i.endsWith("strip")?n==null?void 0:n.indexFormat:void 0)}u(G_,"stripIndexFormatFor");function Fv(n,i,r,s){const c=(n==null?void 0:n.topology)??"triangle-list",d=G_(n),h=d?{topology:c,stripIndexFormat:d}:{topology:c};return i!==void 0&&(h.cullMode=i),r!==void 0&&(h.frontFace=r),s&&(h.unclippedDepth=!0),h}u(Fv,"primitiveState");function Hv(n,i,r,s,c){if(!(c===void 0||r+s<=c))throw ol(`${n}.draw`,`${i} range [${r}, ${r+s}) exceeds parent geometry ${i} count ${c}.`)}u(Hv,"validateDrawInterval");function Ti(n,i,r){if(!(r===void 0||Number.isInteger(r)&&r>=0))throw ol(`${n}.draw`,`${i} must be an integer >= 0; received ${String(r)}.`)}u(Ti,"validateOptionalGeometryRange");function Ai(n,i,r){if(r!==void 0&&!(Number.isInteger(r)&&r>=0))throw new I({code:"VGPU-R1-DRAW-COUNT",message:`${i} of '${n}' must be an integer >= 0; received ${String(r)}. Use 0 only when you want to issue a valid draw with no vertices/instances.`,where:`${n}.draw`})}u(Ai,"validateOptionalDrawCount");function eR(n,i){const r=i.blend===void 0?void 0:B_(n,i.blend),s=i.writeMask===void 0?void 0:q_(n,i.writeMask),c=i.colors===void 0?void 0:tR(n,i.colors),d=c?`${Wv(r,s)}@${c.map(yR).join("@")}`:r||s!==void 0?Wv(r,s):void 0;return{blendState:r,writeMask:s,colorStates:c,fragmentKey:d}}u(eR,"normalizeFragmentState");function tR(n,i){if(!Array.isArray(i))throw kd(n,`colors must be an array; received ${je(i)}.`);return i.map((r,s)=>{if(r==null)return null;if(typeof r!="object"||Array.isArray(r))throw kd(n,`colors[${s}] must be null or { blend?, writeMask? }; received ${je(r)}.`);const c=r.blend===void 0?void 0:B_(`${n}.colors[${s}]`,r.blend),d=r.writeMask===void 0?void 0:q_(`${n}.colors[${s}]`,r.writeMask);return!c&&d===void 0?null:{blendState:c,writeMask:d}})}u(tR,"normalizeColorStates");function B_(n,i){if(i==="alpha")return yo({src:"src-alpha",dst:"one-minus-src-alpha"},{src:"one",dst:"one-minus-src-alpha"});if(i==="premultiplied")return yo({src:"one",dst:"one-minus-src-alpha"},{src:"one",dst:"one-minus-src-alpha"});if(i==="additive")return yo({src:"one",dst:"one"},{src:"one",dst:"one"});if(typeof i!="object"||i===null||!jv(i.color))throw rv(n,i);const r=i.color,s=i.alpha;if(s!==void 0&&!jv(s))throw rv(n,i);return yo(r,s??r)}u(B_,"normalizeBlend");function jv(n){return typeof n=="object"&&n!==null&&typeof n.src=="string"&&typeof n.dst=="string"}u(jv,"validBlendComponent");function yo(n,i){return{color:Pv(n),alpha:Pv(i)}}u(yo,"blendState");function Pv(n){return{srcFactor:n.src,dstFactor:n.dst,operation:n.op??"add"}}u(Pv,"blendComponent");function nR(n,i,r){if(i.blendConstant===void 0)return{};const s=i.blendConstant;if(!Array.isArray(s)||s.length!==4||s.some(c=>typeof c!="number"||!Number.isFinite(c)))throw lv(n,`received ${je(s)}; expected [r, g, b, a] finite numbers.`);if(!iR(r).some(c=>c&&aR(c)))throw lv(n,`no color target's effective blend uses a "constant"/"one-minus-constant" factor (colors[i].blend replaces the top-level blend for that target), so blendConstant would have no effect.`);return{blendConstant:{r:s[0],g:s[1],b:s[2],a:s[3]}}}u(nR,"normalizeBlendConstantOptions");function iR(n){return n.colorStates?n.colorStates.map(i=>(i==null?void 0:i.blendState)??n.blendState):[n.blendState]}u(iR,"effectiveBlendStates");function aR(n){return[n.color.srcFactor,n.color.dstFactor,n.alpha.srcFactor,n.alpha.dstFactor].some(i=>i==="constant"||i==="one-minus-constant")}u(aR,"usesConstantBlendFactor");function rR(n,i){if(i===void 0)return{};if(typeof i!="object"||i===null||Array.isArray(i))throw So(n,`received ${je(i)}; expected { vertex?, fragment? } entry point names.`);return i}u(rR,"normalizeEntryOptions");function lR(n,i,r){const s=n.entryPoints.find(d=>d.stage==="vertex"),c=n.entryPoints.find(d=>d.stage==="fragment");if(!(i===s&&r===c))return`en~${(i==null?void 0:i.name)??""}~${(r==null?void 0:r.name)??""}`}u(lR,"entryKeyFor");function sR(n,i,r){const s=r.cull===void 0?void 0:oR(i,r.cull),c=r.frontFace===void 0?void 0:cR(i,r.frontFace),d=r.unclippedDepth===void 0?void 0:uR(n,i,r.unclippedDepth);return{cullMode:s,frontFace:c,unclippedDepth:d}}u(sR,"normalizePrimitiveOptions");function uR(n,i,r){if(typeof r!="boolean")throw uv(i,`received ${je(r)}; expected a boolean.`);if(r){if(!n.features.has("depth-clip-control"))throw uv(i,'the device lacks the "depth-clip-control" feature; request it at init: init({ requiredFeatures: ["depth-clip-control"] }) on an adapter that supports it.');return!0}}u(uR,"normalizeUnclippedDepth");function oR(n,i){if(i==="none"||i==="front"||i==="back")return i;throw qw(n,i)}u(oR,"normalizeCull");function cR(n,i){if(i==="ccw"||i==="cw")return i;throw Fw(n,i)}u(cR,"normalizeFrontFace");const $_={depthWriteEnabled:!0,depthCompare:"less-equal"},V_=["never","less","equal","less-equal","greater","not-equal","greater-equal","always"],Yv=-2147483648,Iv=2147483647;function Xv(n,i){if(n.depth)return{format:n.depth,...i.depthState??$_,...i.stencilState??{}}}u(Xv,"depthStencilState");function fR(n,i,r){var c;if(r.depth===void 0)return{};const s=dR(n,i,r.depth,((c=r.geometry)==null?void 0:c.topology)??"triangle-list");return{depthState:s,depthKey:hR(s)}}u(fR,"normalizeDepthOptions");function dR(n,i,r,s){if(r===!1)return{depthWriteEnabled:!1,depthCompare:"always"};if(typeof r!="object"||r===null)throw qn(i,`received ${je(r)}.`);if(r.write!==void 0&&typeof r.write!="boolean")throw qn(i,`write must be a boolean; received ${je(r.write)}.`);if(r.compare!==void 0&&!V_.includes(r.compare))throw qn(i,`compare must be a GPUCompareFunction; received ${je(r.compare)}.`);if(r.bias!==void 0&&!Number.isInteger(r.bias))throw qn(i,`bias must be an integer (WebGPU depthBias is i32); received ${je(r.bias)}.`);if(r.bias!==void 0&&(r.bias<Yv||r.bias>Iv))throw qn(i,`bias must fit in the i32 range [${Yv}, ${Iv}] (WebGPU depthBias is i32); received ${je(r.bias)}.`);if(r.biasSlopeScale!==void 0&&!Number.isFinite(r.biasSlopeScale))throw qn(i,`biasSlopeScale must be a finite number; received ${je(r.biasSlopeScale)}.`);if(r.biasClamp!==void 0&&!Number.isFinite(r.biasClamp))throw qn(i,`biasClamp must be a finite number; received ${je(r.biasClamp)}.`);const c=r.bias??0,d=r.biasSlopeScale??0,h=r.biasClamp??0;if((c!==0||d!==0||h!==0)&&!s.startsWith("triangle"))throw qn(i,`bias, biasSlopeScale, and biasClamp must be 0 for "${s}" topology.`);if(h!==0&&n.isCompatibilityMode)throw qn(i,`biasClamp must be 0 on a compatibility-mode device; received ${je(r.biasClamp)}.`);return{depthWriteEnabled:r.write??!0,depthCompare:r.compare??"less-equal",...c!==0?{depthBias:c}:{},...d!==0?{depthBiasSlopeScale:d}:{},...h!==0?{depthBiasClamp:h}:{}}}u(dR,"normalizeDepth");function hR(n){return`${n.depthWriteEnabled?1:0}~${n.depthCompare}~${n.depthBias??0}~${n.depthBiasSlopeScale??0}~${n.depthBiasClamp??0}`}u(hR,"depthKeyFor");const mR=["keep","zero","replace","invert","increment-clamp","decrement-clamp","increment-wrap","decrement-wrap"];function pR(n,i){if(i.stencil===void 0)return{};const r=i.stencil;if(typeof r!="object"||r===null||Array.isArray(r))throw Cr(n,`received ${je(r)}; expected { front?, back?, readMask?, writeMask?, ref? }.`);const s=r.front===void 0?void 0:Qv(n,"front",r.front),c=r.back===void 0?void 0:Qv(n,"back",r.back);Md(n,"readMask",r.readMask),Md(n,"writeMask",r.writeMask),Md(n,"ref",r.ref);const d={...s?{stencilFront:s}:{},...c??s?{stencilBack:c??{...s}}:{},...r.readMask!==void 0?{stencilReadMask:r.readMask}:{},...r.writeMask!==void 0?{stencilWriteMask:r.writeMask}:{}},h=d.stencilFront!==void 0||d.stencilBack!==void 0||d.stencilReadMask!==void 0||d.stencilWriteMask!==void 0;return!h&&r.ref===void 0?{}:{...h?{stencilState:d,stencilKey:gR(d)}:{},...r.ref!==void 0?{stencilRef:r.ref}:{}}}u(pR,"normalizeStencilOptions");function Qv(n,i,r){if(typeof r!="object"||r===null||Array.isArray(r))throw Cr(n,`${i} must be a { compare?, fail?, depthFail?, pass? } object; received ${je(r)}.`);if(r.compare!==void 0&&!V_.includes(r.compare))throw Cr(n,`${i}.compare must be a GPUCompareFunction; received ${je(r.compare)}.`);for(const[s,c]of[["fail",r.fail],["depthFail",r.depthFail],["pass",r.pass]])if(c!==void 0&&!mR.includes(c))throw Cr(n,`${i}.${s} must be a GPUStencilOperation; received ${je(c)}.`);return{compare:r.compare??"always",failOp:r.fail??"keep",depthFailOp:r.depthFail??"keep",passOp:r.pass??"keep"}}u(Qv,"normalizeStencilFace");function Md(n,i,r){if(r!==void 0&&(typeof r!="number"||!Number.isInteger(r)||r<0||r>4294967295))throw Cr(n,`${i} must be an integer in [0, 0xFFFFFFFF] (WebGPU GPUStencilValue is u32); received ${je(r)}.`)}u(Md,"validateStencilValue");function gR(n){return`st~${Kv(n.stencilFront)}~${Kv(n.stencilBack)}~${n.stencilReadMask??4294967295}~${n.stencilWriteMask??4294967295}`}u(gR,"stencilKeyFor");function Kv(n){return n?`${n.compare},${n.failOp},${n.depthFailOp},${n.passOp}`:"default"}u(Kv,"stencilFaceKeyFor");function Zv(n,i){return{count:n.sampleCount??1,...i.multisampleState??{}}}u(Zv,"multisampleStateFor");function bR(n,i){if(i.multisample===void 0)return{};const r=i.multisample;if(typeof r!="object"||r===null||Array.isArray(r))throw _o(n,`received ${je(r)}; expected { alphaToCoverage?, mask? }.`);if(r.alphaToCoverage!==void 0&&typeof r.alphaToCoverage!="boolean")throw _o(n,`alphaToCoverage must be a boolean; received ${je(r.alphaToCoverage)}.`);if(r.mask!==void 0&&(typeof r.mask!="number"||!Number.isInteger(r.mask)||r.mask<0||r.mask>4294967295))throw _o(n,`mask must be an integer in [0, 0xFFFFFFFF] (WebGPU GPUSampleMask is u32); received ${je(r.mask)}.`);const s={...r.alphaToCoverage!==void 0?{alphaToCoverageEnabled:r.alphaToCoverage}:{},...r.mask!==void 0?{mask:r.mask}:{}};return s.alphaToCoverageEnabled===void 0&&s.mask===void 0?{}:{multisampleState:s,multisampleKey:vR(s)}}u(bR,"normalizeMultisampleOptions");function vR(n){return`ms~${n.alphaToCoverageEnabled?1:0}~${n.mask??4294967295}`}u(vR,"multisampleKeyFor");function q_(n,i){if(!Array.isArray(i))throw sv(n,je(i));let r=0;for(const s of i)if(s==="r")r|=1;else if(s==="g")r|=2;else if(s==="b")r|=4;else if(s==="a")r|=8;else throw sv(n,je(s));return r}u(q_,"normalizeWriteMask");function Wv(n,i){return`${F_(n)};${i??15}`}u(Wv,"fragmentKeyFor");function F_(n){if(!n)return"none;none";const i=n.color,r=n.alpha;return`${i.srcFactor},${i.dstFactor},${i.operation};${r.srcFactor},${r.dstFactor},${r.operation}`}u(F_,"blendKeyFor");function yR(n){return n?`${n.blendState?F_(n.blendState):"inherit"};${n.writeMask??"inherit"}`:"inherit"}u(yR,"colorStateKeyFor");function je(n){if(typeof n=="string")return`"${n}"`;try{return JSON.stringify(n)??String(n)}catch{return String(n)}}u(je,"preview");function _R(n,i){de(n).recordedIn.add(i)}u(_R,"registerDrawBundle");function SR(n){return de(n).blendConstant!==void 0}u(SR,"drawUsesBlendConstant");function xR(n){return de(n).stencilRef!==void 0}u(xR,"drawUsesStencilReference");function wR(n){return(de(n).depthState??$_).depthWriteEnabled}u(wR,"drawWritesDepth");function ER(n){const i=de(n),r=i.stencilState;if(!r||r.stencilWriteMask===0)return[];const s=i.cullMode??"none",c=[],d=u((h,m)=>{if(m)for(const[g,b]of[["fail",m.failOp],["depthFail",m.depthFailOp],["pass",m.passOp]])b!==void 0&&b!=="keep"&&c.push(`${h}.${g}: "${b}"`)},"collect");return s!=="front"&&d("front",r.stencilFront),s!=="back"&&d("back",r.stencilBack),c}u(ER,"drawStencilWritingOps");function H_(n,i,r,s={},c){n.encode(i,r,s,c)}u(H_,"encodeDraw");function de(n){const i=O_.get(n);if(!i)throw new TypeError("Invalid Draw instance");return i}u(de,"drawState");function Jv(n,i,r,s){var d;const c=(async()=>{await jh(n.device),He(n.device,`${i}.validation`);const h=ul(i,r,s);n.errorSink?await n.errorSink(h):console.error(h)})();return(d=n.trackSettled)==null||d.call(n,c),c}u(Jv,"reportDrawValidationError");function TR(){const n=new Set;return{add(i){n.add(i)},delete(i){n.delete(i)},list(){return[...n]},markStale(i){for(const r of n)r.markStale(i)}}}u(TR,"createBundleRegistry");function AR(n,i,r){return n?Array.isArray(n)?n:n[i]??r:r}u(AR,"offsetsForGroup");function RR(n,i){const r=de(n);return s_(r.reflection.bindings,i,r.visibility).map(DR)}u(RR,"dynamicEntries");function DR(n){return n.buffer?{...n,buffer:{...n.buffer,hasDynamicOffset:!0}}:n}u(DR,"dynamicEntry");function ey(n,i){if(em(n)&&!E_())throw kh(i)}u(ey,"assertSurfaceTargetInFrame");function MR(n,i,r={}){if("geometry"in r)throw et("effect","effect() never accepts vertex buffers; use draw(gpu, { shader, geometry: geometry(gpu, descriptor) }).");const s=mt(n,"effect"),c=tc(s);return new jo(s.device,tm(i),r,c.binds,void 0,c.pipelines,c.shaderModules,c.pipelineLayouts,d=>s.reportError(d),d=>{s.trackDelivery(d)})}u(MR,"effect");const j_=new WeakMap,Em=class Em{get gpu(){return Di(this).gpu}constructor(i,r,s={},c,d,h,m,g,b,_){const x=UR(r),A=new Ho(i,x,{shader:x,set:s.set,label:s.label??"effect",blend:s.blend,writeMask:s.writeMask},c,d,h,m,g,b,_);j_.set(this,A)}set(i){return Di(this).set(i),this}draw(i={}){Di(this).draw(Wo(i)?{target:i}:i)}compile(i){return Di(this).compile(i).then(()=>this)}compileSync(i){return Di(this).compileSync(i),this}encode(i,r,s={},c){H_(Di(this),i,r,s,c)}get[Fo](){return Di(this)[Fo]}};u(Em,"InternalEffect");let jo=Em;function OR(n){return Di(n)}u(OR,"effectDraw");function Di(n){const i=j_.get(n);if(!i)throw new TypeError("Invalid Effect instance");return i}u(Di,"effectImpl");function UR(n){return zR(n)?n:`
struct VgpuFullscreenVertexOut {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
};
@vertex fn vgpu_fullscreen_vs(@builtin(vertex_index) vi: u32) -> VgpuFullscreenVertexOut {
  var pos = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  var uv = array<vec2f, 3>(vec2f(0.0, 1.0), vec2f(2.0, 1.0), vec2f(0.0, -1.0));
  var out: VgpuFullscreenVertexOut;
  out.position = vec4f(pos[vi], 0.0, 1.0);
  out.uv = uv[vi];
  return out;
}
${n}`}u(UR,"fullscreenSource");function zR(n){return Fh(n,"effect.wgsl").entryPoints.some(i=>i.stage==="vertex")}u(zR,"hasVertexEntry");function CR(n,i,r){return LR(mt(n,"bundle").device,i,r)}u(CR,"bundle");let NR=1,Od=0;function LR(n,i,r){const s=i.label??`bundle${NR++}`;if(em(i.target)&&!E_())throw kh("bundle");const c=Y_(i.target),d=new rh(n,s,c);return d.record(r),d}u(LR,"createBundle");var jr,Pr,ks,Io,P_;const Tm=class Tm{constructor(i,r,s){V(this,Io);M(this,"device");M(this,"id");M(this,"signature");M(this,"gpu");V(this,jr);V(this,Pr);V(this,ks,new Set);this.device=i,this.id=r,this.signature=s,q(this,Pr,$o(s))}record(i){this.gpu=H3(this.device,{label:this.id,colorFormats:this.signature.colors,depthStencilFormat:this.signature.depth,sampleCount:this.signature.sampleCount??1,record:u(r=>B(this,Io,P_).call(this,i,r.gpu),"record")});for(const r of y(this,ks))_R(r,this)}get[M_](){return this}markStale(i){Od>0||(y(this,jr)??q(this,jr,i))}assertReplayable(i){const r=Y_(i),s=$o(r);if(y(this,Pr)!==s)throw ty(this.id,kR(this.id,y(this,Pr),s));if(y(this,jr))throw ty(this.id,GR(this.id,y(this,jr)))}remember(i){y(this,ks).add(i)}};jr=new WeakMap,Pr=new WeakMap,ks=new WeakMap,Io=new WeakSet,P_=u(function(i,r){Od+=1;try{i(new lh(this,r))}finally{Od-=1}},"#recordCommands"),u(Tm,"RecordedBundle");let rh=Tm;const Am=class Am{constructor(i,r){M(this,"bundle");M(this,"encoder");this.bundle=i,this.encoder=r}draw(i,r={}){const s=i instanceof jo?OR(i):i;if(SR(s))throw Vw(this.bundle.id,s.label);if(xR(s))throw Hw(this.bundle.id,s.label);this.bundle.remember(s),H_(s,this.encoder,this.bundle.signature,r)}};u(Am,"ExplicitBundleRecorder");let lh=Am;function Y_(n){const i=p_(n);return g_(i,"bundle"),i}u(Y_,"normalizeBundleSignature");function kR(n,i,r){return`bundle '${n}' is stale: the replay target signature does not match the recorded signature. Bundles freeze format/depth/sampleCount and bind groups.
  Recorded signature: ${i}
  Actual signature: ${r}
  Fix: re-record the bundle for this target → ${n} = bundle(gpu, { target: scene }, ...)
  (re-recording is always your responsibility; the library only detects this).`}u(kR,"targetSignatureStaleMessage");function GR(n,i){return i.kind==="group-claim"?`bundle '${n}' is stale: group ${i.group} of draw
  '${i.drawLabel}' changed bind group after recording. Bundles freeze commands and bind groups.
  Fix: re-record it → ${n} = bundle(gpu, { target: scene }, ...)
  (re-recording is always your responsibility; the library only detects this).`:`bundle '${n}' is stale: binding \`${i.bindingName}\` (@group(${i.group}) @binding(${i.binding})) of draw
  '${i.drawLabel}' changed resource after recording. Bundles freeze commands and bind groups.
  Fix: re-record it → ${n} = bundle(gpu, { target: scene }, ...)
  (re-recording is always your responsibility; the library only detects this).`}u(GR,"staleEventMessage");function ty(n,i){return new I({code:"VGPU-R3-BUNDLE-STALE",message:i,where:`bundle '${n}' replay`})}u(ty,"bundleStaleError");const BR=Qs("clock");function $R(n){return VR(mt(n,"clock"))}u($R,"clock");function VR(n){return n.service(BR,i=>{const r=Jo(i),s=u(c=>{if(i.disposed)throw Cy(c);He(i.device,c)},"assertLive");return{get time(){return s("clock.time"),r.time},get deltaTime(){return s("clock.deltaTime"),r.deltaTime},get frameCount(){return s("clock.frameCount"),r.frameCount},advance(c){if(s("clock.advance"),typeof c!="number"||!Number.isFinite(c)||c<0)throw m3(c);r.advanceBy(c)}}})}u(VR,"createClock");function qR(n,i,r={}){const s=mt(n,"compute");return new sh(s.device,tm(i),r,tc(s).binds)}u(qR,"compute");let FR=1;var Yr,fl,I_,X_;const Rm=class Rm{constructor(i,r,s={},c=Hh()){V(this,fl);M(this,"device");M(this,"source");M(this,"opts");M(this,"cache");M(this,"id",FR++);M(this,"label");M(this,"reflection");M(this,"entryPoint");M(this,"setCore");M(this,"bindGroupLayouts");M(this,"pipelineLayout");M(this,"shaderModule");M(this,"pipeline");V(this,Yr);this.device=i,this.source=r,this.opts=s,this.cache=c,He(i,"Compute.constructor"),this.label=s.label??"compute",this.reflection=Fh(r,`${this.label}.wgsl`);const d=HR(this.reflection,this.label,s.entry);this.entryPoint=d.name;const{constants:h}=b_(this.label,s.constants,this.reflection.overrides,"compute");this.bindGroupLayouts=u_(i,this.label,this.reflection,l_(this.reflection.bindings,[d])),this.pipelineLayout=ZT(i,this.bindGroupLayouts),this.shaderModule=i.gpu.createShaderModule({label:`${this.label}.shader`,code:r}),this.pipeline=i.gpu.createComputePipeline({label:`${this.label}.pipeline`,layout:this.pipelineLayout,compute:{module:this.shaderModule,entryPoint:this.entryPoint,...h?{constants:h}:{}}}),this.setCore=c_({device:i,label:this.label,drawId:this.id,reflection:this.reflection,bindGroupLayouts:this.bindGroupLayouts,cache:this.cache});const m=new Set(As(d,"bindings",this.label).map(g=>`${g.group}:${g.binding}`));q(this,Yr,this.reflection.bindings.filter(g=>g.kind==="buffer"&&g.addressSpace==="storage"&&m.has(`${g.group}:${g.binding}`))),s.set&&this.set(s.set)}set(i){return He(this.device,`${this.label}.set`),this.setCore.set(i),this}dispatch(i,r,s){He(this.device,`${this.label}.dispatch`);const c=typeof i=="object"&&i!==null?B(this,fl,I_).call(this,i,r,s):void 0;B(this,fl,X_).call(this);const d=this.device.gpu.createCommandEncoder({label:`${this.label}.encoder`}),h=d.beginComputePass({label:`${this.label}.pass`});h.setPipeline(this.pipeline);for(const m of this.setCore.bindGroups())h.setBindGroup(m.group,m.bindGroup,m.offsets);c?h.dispatchWorkgroupsIndirect(c.buffer,c.offset):h.dispatchWorkgroups(i,r??1,s??1),h.end(),this.device.gpu.queue.submit([d.finish()])}};Yr=new WeakMap,fl=new WeakSet,I_=u(function(i,r,s){const c=`${this.label}.dispatch`;if(r!==void 0||s!==void 0)throw ca(this.label,"indirect cannot be combined with explicit workgroup counts in the same call; the GPU reads the counts from the buffer, so the CPU-side values would be ignored.",c);return D_(this.label,c,i.indirect,"dispatchWorkgroupsIndirect")},"#resolveIndirectDispatch"),X_=u(function(){if(!y(this,Yr).length)return;const i=new Map;for(const r of y(this,Yr)){const s=this.setCore.bindingState(r.name);if(!s)continue;const c=Lo(s.identity);i.has(c)||i.set(c,[]),i.get(c).push({identity:s.identity,writable:r.access!=="read"})}for(const r of i.values())if(!(r.length<2)&&r.some(s=>s.writable))throw v3(`${this.label}.dispatch`)},"#preflightAliasing"),u(Rm,"ComputePipeline");let sh=Rm;function HR(n,i,r){const s=Qd(i,n.entryPoints,"compute",r,"compute");if(!s)throw et(`${i}.compute`,"The compute shader requires a @compute entry point.");return s}u(HR,"computeEntryPoint");function jR(n,i){return Q_(mt(n,"frame")).frame(i)}u(jR,"frame");function PR(n,i,r={}){return Q_(mt(n,"frameLoop")).loop(i,r)}u(PR,"frameLoop");const YR=Qs("frame-runner");function Q_(n){return n.service(YR,i=>{const r=Jo(i);return new mh(()=>{let s=u(()=>{},"release");const c=new uh(i.device,void 0,d=>i.reportError(d),d=>{i.trackDelivery(d)},()=>s());return s=i.own("scheduler",()=>c.cancel()),c},()=>r.tick(),s=>i.own("scheduler",()=>s.stop()))})}u(Q_,"frameRunner");var wa,Je,Pn,Ni,Ea,Li,Ir,Le,Ss,Ro,oh,ch,fh,dh,Do;const Dm=class Dm{constructor(i,r,s,c,d){V(this,Le);M(this,"device");M(this,"defaultTarget");M(this,"errorSink");M(this,"trackSettled");M(this,"releaseLifecycle");M(this,"done",Promise.resolve());V(this,wa);V(this,Je,[]);V(this,Pn,new Set);V(this,Ni,new Set);V(this,Ea,!1);V(this,Li,!1);V(this,Ir,!1);this.device=i,this.defaultTarget=r,this.errorSink=s,this.trackSettled=c,this.releaseLifecycle=d,He(i,"Frame.constructor"),q(this,wa,i.gpu.createCommandEncoder({label:"vgpu.frame"}))}pass(i,r){var H;if(y(this,Li))throw mv("Frame.pass");He(this.device,"Frame.pass");const s=Wo(i),c=typeof r=="function"?r:P=>P.draw(r),d=s?i:i.target??this.defaultTarget;if(!d)throw Bd("Frame.pass");if(em(d)&&y(this,Ea))throw kh("Frame.pass");const h=s?void 0:i.clear,m=h===!1;if(m&&d.sampleCount===4)throw jw();const g=s?void 0:i.clearDepth;if(g!==void 0){if(typeof g!="number"||!(g>=0&&g<=1))throw ov(g);if(m)throw Pw();if(!d.depth)throw ov(g,"but the target has no depth attachment, so clearDepth would have no effect.","Create the target with depth: true (or a depth format), or drop clearDepth.")}const b=s?void 0:i.clearStencil;if(b!==void 0){if(typeof b!="number"||!Number.isInteger(b)||b<0||b>4294967295)throw cv(`received ${String(b)}; expected an integer in [0, 0xFFFFFFFF] (WebGPU GPUStencilValue).`);if(m)throw Yw();const P=(H=d.depth)==null?void 0:H.format;if(!Ds(P))throw cv(`received ${String(b)}, but the target's depth format ${P?`"${P}"`:"(none)"} has no stencil aspect, so clearStencil would have no effect.`)}const _=s?void 0:i.depthReadOnly;if(_!==void 0&&typeof _!="boolean")throw da(`received ${ji(_)}; expected a boolean.`,"Pass depthReadOnly: true to open the pass with a read-only depth attachment, or omit it.");if(_){if(!d.depth)throw da("is set, but the target has no depth attachment, so there is nothing to make read-only.","Create the target with depth: true (or a depth format), or drop depthReadOnly.");if(d.sampleCount===4)throw Iw();if(g!==void 0)throw da("cannot be combined with clearDepth; a read-only depth aspect omits its load/store ops and is never cleared.","Remove clearDepth, or drop depthReadOnly.");if(b!==void 0)throw da("cannot be combined with clearStencil; a read-only stencil aspect omits its load/store ops and is never cleared.","Remove clearStencil, or drop depthReadOnly.")}const x=s?void 0:WR(i.viewport,this.device.gpu.limits,d.size),A=s?void 0:JR(i.scissor,d.size),C=[];let L;try{const P=s||i.timer===void 0?void 0:B(this,Le,fh).call(this,i.timer,d,C,KR),J=s||i.visibility===void 0?void 0:B(this,Le,fh).call(this,i.visibility,d,C,ZR),te=J==null?void 0:J.occlusion;let ce=d.renderPassDescriptor({clear:h===void 0||h===!0||h===!1?d.clearColor??Zh:h,preserve:m,clearDepth:g,clearStencil:b,depthReadOnly:_});P!=null&&P.timestampWrites&&(ce={...ce,timestampWrites:P.timestampWrites}),te&&(ce={...ce,occlusionQuerySet:te.querySet}),L=y(this,wa).beginRenderPass(ce),x&&L.setViewport(x.x,x.y,x.width,x.height,x.minDepth,x.maxDepth),A&&L.setScissorRect(A[0],A[1],A[2],A[3]),q(this,Ir,!0);try{c(new hh(L,d,y(this,Je),_===!0,te,this,Ae=>{if(He(this.device,Ae),y(this,Li))throw mv(Ae)}))}finally{q(this,Ir,!1)}}catch(P){B(this,Le,oh).call(this,C),Vt(y(this,Je)),y(this,Je).length=0,Zy(this.device);try{L==null||L.end()}catch{}throw P}Jy(this.device,L,y(this,Je))}submit(){var c,d,h;if(y(this,Ea)||y(this,Li))return;He(this.device,"Frame.submit"),q(this,Ea,!0),(c=this.releaseLifecycle)==null||c.call(this);for(const m of B(this,Le,ch).call(this))m.finalizeFrame(this,y(this,wa));let i;const r=(d=y(this,Je)[0])==null?void 0:d.context;r&&ws(this.device,r);try{i=y(this,wa).finish()}catch(m){B(this,Le,Ss).call(this,B(this,Le,Ro).call(this));const g=r?an(this.device):void 0;Vt(y(this,Je)),g&&Vt([g]);const b=(g==null?void 0:g.context)??r;if(!b)throw m;this.done=B(this,Le,Do).call(this,B(this,Le,dh).call(this,b.label,b.group,m));return}if(r){const m=an(this.device);m&&(y(this,Je)[0]=y(this,Je)[0]?Go(m,y(this,Je)[0]):m)}const s=(h=y(this,Je)[0])==null?void 0:h.context;s&&ws(this.device,s);try{this.device.gpu.queue.submit([i])}catch(m){B(this,Le,Ss).call(this,B(this,Le,Ro).call(this));const g=s?an(this.device):void 0;Vt(y(this,Je)),g&&Vt([g]);const b=(g==null?void 0:g.context)??s;if(!b)throw m;this.done=B(this,Le,Do).call(this,B(this,Le,dh).call(this,b.label,b.group,m));return}if(s){const m=an(this.device);m&&(y(this,Je)[0]=y(this,Je)[0]?Go(m,y(this,Je)[0]):m)}for(const m of B(this,Le,ch).call(this))m.frameSubmitted(this);B(this,Le,Ss).call(this,y(this,Ni)),this.done=B(this,Le,Do).call(this,Wy(this.device,y(this,Je),{errorSink:this.errorSink}))}cancel(){var i;if(!y(this,Li)){if(y(this,Ea))throw b3("Frame.cancel");if(y(this,Ir))throw g3("Frame.cancel");q(this,Li,!0),(i=this.releaseLifecycle)==null||i.call(this),B(this,Le,Ss).call(this,B(this,Le,Ro).call(this)),y(this,Pn).clear(),y(this,Ni).clear(),Vt(y(this,Je)),y(this,Je).length=0}}};wa=new WeakMap,Je=new WeakMap,Pn=new WeakMap,Ni=new WeakMap,Ea=new WeakMap,Li=new WeakMap,Ir=new WeakMap,Le=new WeakSet,Ss=u(function(i){for(const r of[...i])r.frameAbandoned(this)},"#abandonOwners"),Ro=u(function(){return[...y(this,Pn),...y(this,Ni)]},"#frameOwners"),oh=u(function(i){for(const r of[...i])y(this,Pn).delete(r),y(this,Ni).add(r)},"#discardOwners"),ch=u(function(){return[...y(this,Pn)].filter(i=>!y(this,Ni).has(i))},"#liveOwners"),fh=u(function(i,r,s,c){const d=HA(i);if(!d)throw c(i);let h;try{h=d[ec]({frame:this,device:this.device,target:r})}catch(m){throw B(this,Le,oh).call(this,y(this,Pn)),m}return y(this,Pn).add(h.owner),s.push(h.owner),h},"#attach"),dh=u(async function(i,r,s){await jh(this.device),He(this.device,"Frame.validation");const c=ul(i,r,s);this.errorSink?await this.errorSink(c):console.error(c)},"#deliverValidationError"),Do=u(function(i){var r;return(r=this.trackSettled)==null||r.call(this,i),i},"#trackDone"),u(Dm,"Frame");let uh=Dm;var Xr;const Mm=class Mm{constructor(i,r,s,c=!1,d,h,m){M(this,"encoder");M(this,"target");M(this,"validations");M(this,"depthReadOnly");M(this,"occlusionSource");M(this,"frame");M(this,"assertFrameOpen");V(this,Xr,!1);this.encoder=i,this.target=r,this.validations=s,this.depthReadOnly=c,this.occlusionSource=d,this.frame=h,this.assertFrameOpen=m}draw(i,r={}){var c;(c=this.assertFrameOpen)==null||c.call(this,"FramePass.draw");const s=XR(i);this.depthReadOnly&&IR(s,this.target),s.encode(this.encoder,this.target,r,d=>this.validations.push(d))}occlusion(i,r){var c;if((c=this.assertFrameOpen)==null||c.call(this,"FramePass.occlusion"),!this.occlusionSource)throw Jw();if(y(this,Xr))throw e3();const s=this.occlusionSource.beginQuery(i,this.frame);this.encoder.beginOcclusionQuery(s),q(this,Xr,!0);try{typeof r=="function"?r():this.draw(r)}finally{q(this,Xr,!1),this.encoder.endOcclusionQuery()}}bundles(...i){var s;if((s=this.assertFrameOpen)==null||s.call(this,"FramePass.bundles"),this.depthReadOnly)throw da("pass cannot replay bundles: bundle records bundles with writable depth/stencil, and WebGPU only executes read-only-recorded bundles in a read-only pass.","Encode the draws directly with pass.draw(...) inside the depthReadOnly pass.","FramePass.bundles");const r=i.map(c=>FA(c)??QR());for(const c of r)c.assertReplayable(this.target);this.encoder.executeBundles(r.map(c=>c.gpu))}};Xr=new WeakMap,u(Mm,"FramePass");let hh=Mm;function IR(n,i){var r;if(n.writesDepth())throw da(`pass cannot encode draw '${n.label}': its depth state writes depth (the default is write: true). Give the draw depth: { write: false } (or depth: false to disable depth testing).`,"Use depth: { write: false } on the draw, or open the pass without depthReadOnly.","FramePass.draw");if(Ds((r=i.depth)==null?void 0:r.format)){const s=n.stencilWritingOps();if(s.length)throw da(`pass cannot encode draw '${n.label}': its stencil ops can write (${s.join(", ")}), and the pass's stencil aspect is read-only too.`,'Use "keep" for those ops or stencil writeMask: 0, or open the pass without depthReadOnly.',"FramePass.draw")}}u(IR,"assertDrawableAllowedInReadOnlyPass");function XR(n){const i=qA(n);if(!i)throw new TypeError("Invalid Effect instance: pass.draw() expects a Draw or an Effect created by this library.");return i}u(XR,"frameDrawable");function QR(){throw new I({code:"VGPU-R3-BUNDLE-INVALID",message:"p.bundles() expected bundles created by bundle(gpu, { target }, cb).",where:"FramePass.bundles"})}u(QR,"invalidBundle");function KR(n){return Dr(`FramePassOptions.timer received ${ji(n)}; expected a TimerSpan from timer.span(name).`,'Create const passTimer = timer(gpu) once, then pass passTimer.span("name") per pass.',"Frame.pass")}u(KR,"timerAttachmentInvalidError");function ZR(n){return Mr(`FramePassOptions.visibility received ${ji(n)}; expected a Visibility from visibility(gpu).`,"Create const vis = visibility(gpu) once, then pass { target, visibility: vis } per pass.","Frame.pass")}u(ZR,"visibilityAttachmentInvalidError");function WR(n,i,r){if(n===void 0)return;if(typeof n!="object"||n===null||Array.isArray(n))throw Fn(`received ${ji(n)}; expected { x?, y?, width, height, minDepth?, maxDepth? }.`);const{x:s=0,y:c=0,width:d,height:h,minDepth:m=0,maxDepth:g=1}=n;for(const[A,C]of[["x",s],["y",c],["width",d],["height",h],["minDepth",m],["maxDepth",g]])if(typeof C!="number"||!Number.isFinite(C))throw Fn(`${A} received ${ji(C)}; expected a finite number.`);const b=i.maxTextureDimension2D,_=b*2,x=`target is ${r[0]}x${r[1]}px, device maxTextureDimension2D is ${b}`;if(!(d>=0&&d<=b))throw Fn(`width ${d} is outside [0, ${b}] (${x}).`);if(!(h>=0&&h<=b))throw Fn(`height ${h} is outside [0, ${b}] (${x}).`);if(!(s>=-_&&s+d<=_-1))throw Fn(`x ${s} with width ${d} is outside [${-_}, ${_-1}] (${x}).`);if(!(c>=-_&&c+h<=_-1))throw Fn(`y ${c} with height ${h} is outside [${-_}, ${_-1}] (${x}).`);if(!(m>=0&&m<=1))throw Fn(`minDepth ${m} is outside [0, 1].`);if(!(g>=0&&g<=1))throw Fn(`maxDepth ${g} is outside [0, 1].`);if(!(m<=g))throw Fn(`minDepth ${m} exceeds maxDepth ${g}.`);return{x:s,y:c,width:d,height:h,minDepth:m,maxDepth:g}}u(WR,"validatedViewport");function JR(n,i){if(n===void 0)return;if(!Array.isArray(n)||n.length!==4)throw Ed(`received ${ji(n)}; expected [x, y, width, height].`);const[r,s,c,d]=n;for(const[g,b]of[["x",r],["y",s],["width",c],["height",d]])if(typeof b!="number"||!Number.isInteger(b)||b<0)throw Ed(`${g} received ${ji(b)}; expected a non-negative integer.`);const[h,m]=i;if(r+c>h||s+d>m)throw Ed(`[${r}, ${s}, ${c}, ${d}] exceeds the target's current size ${h}x${m}px (x + width <= ${h}, y + height <= ${m}).`);return[r,s,c,d]}u(JR,"validatedScissor");function ji(n){return typeof n=="string"?`'${n}'`:Array.isArray(n)?`[${n.map(i=>ji(i)).join(", ")}]`:typeof n=="object"&&n!==null?"an object":String(n)}u(ji,"previewValue");function eD(n){const i=n==null?void 0:n.code;return i==="VGPU-DEVICE-DISPOSED"||i==="VGPU-DEVICE-LOST"}u(eD,"isDeviceGoneError");var Qr;const Om=class Om{constructor(i,r,s){M(this,"createFrame");M(this,"advance");M(this,"trackLoop");V(this,Qr,!1);this.createFrame=i,this.advance=r,this.trackLoop=s}frame(i){if(y(this,Qr)||CA())throw Oy();q(this,Qr,!0),NA();try{this.advance();const r=this.createFrame();if(i)try{i(r)}finally{try{r.submit()}catch(s){if(!eD(s))throw s}}return r}finally{LA(),q(this,Qr,!1)}}loop(i,r={}){var A;let s=!1;const c=globalThis.requestAnimationFrame??(C=>setTimeout(()=>C(performance.now()),16)),d=globalThis.cancelAnimationFrame??(C=>clearTimeout(C)),h=r.fps&&r.fps>0?1e3/r.fps:0;let m,g=0;const b=u(C=>{s||(tD(C,m,h)&&(m=C,this.frame(i)),s||(g=c(b)))},"tick");g=c(b);let _;const x={stop(){s=!0,d(g),_==null||_(),_=void 0}};return _=(A=this.trackLoop)==null?void 0:A.call(this,x),x}};Qr=new WeakMap,u(Om,"FrameRunner");let mh=Om;function tD(n,i,r){return i===void 0||r<=0?!0:n-i>=r}u(tD,"shouldRunFrame");function nD(n,i){return new Ms(mt(n,"target").device,i)}u(nD,"target");var Gs,Ta,tn,Yn,Aa,In,Kr,ot,K_,Z_,ph,gh,bh,vh;const Um=class Um{constructor(i,r){V(this,ot);M(this,"device");M(this,"options");M(this,"resourceIdentity",Qo("render-target"));V(this,Gs,new sl);V(this,Ta,new Set);V(this,tn);V(this,Yn);V(this,Aa);V(this,In);V(this,Kr);this.device=i,this.options=r,fA(r,i),q(this,Kr,r.clearColor===void 0?Zh:Bo(r.clearColor,"target.clearColor")),q(this,tn,r.size),q(this,Yn,B(this,ot,gh).call(this)),q(this,Aa,this.sampleCount===4?B(this,ot,bh).call(this):void 0),q(this,In,B(this,ot,vh).call(this))}get gpu(){return this.color.gpu}get size(){return y(this,tn)}get texelSize(){return[1/y(this,tn)[0],1/y(this,tn)[1]]}get color(){return y(this,Yn)[0]}get colors(){return y(this,Yn)}get depth(){return y(this,In)}get format(){var i;return((i=To(this.options)[0])==null?void 0:i.format)??"rgba8unorm"}get clearColor(){return Wh(y(this,Kr))}set clearColor(i){q(this,Kr,Bo(i,"target.clearColor"))}get sampleCount(){return d_(this.options)}resize(i){m_(y(this,tn),i)||B(this,ot,K_).call(this,i)}async read(){return this.color.read()}async readFloats(){return this.color.readFloats()}onDestroy(i){return y(this,Gs).onDestroy(this,i)}onTexturesRecreated(i){return y(this,Ta).add(i),()=>{y(this,Ta).delete(i)}}destroy(){y(this,Gs).emit(this),y(this,Ta).clear(),B(this,ot,ph).call(this)}renderPassDescriptor(i={}){const{clear:r=[0,0,0,1],preserve:s,clearDepth:c,clearStencil:d,depthReadOnly:h}=i;return{colorAttachments:y(this,Yn).map((m,g)=>{var b;return hA(m,(b=y(this,Aa))==null?void 0:b[g],r,s)}),depthStencilAttachment:y(this,In)?mA(y(this,In),s,c,d,h):void 0}}};Gs=new WeakMap,Ta=new WeakMap,tn=new WeakMap,Yn=new WeakMap,Aa=new WeakMap,In=new WeakMap,Kr=new WeakMap,ot=new WeakSet,K_=u(function(i){B(this,ot,ph).call(this),q(this,tn,[i[0],i[1]]),q(this,Yn,B(this,ot,gh).call(this)),q(this,Aa,this.sampleCount===4?B(this,ot,bh).call(this):void 0),q(this,In,B(this,ot,vh).call(this)),B(this,ot,Z_).call(this)},"#recreateTextures"),Z_=u(function(){for(const i of[...y(this,Ta)])i()},"#emitTexturesRecreated"),ph=u(function(){var i;for(const r of y(this,Yn))r.destroy();for(const r of y(this,Aa)??[])r.destroy();(i=y(this,In))==null||i.destroy()},"#destroyTextures"),gh=u(function(){return To(this.options).map((i,r)=>this.device.createTexture({size:y(this,tn),format:i.format,usage:["render_attachment","texture_binding","copy_src"],sampleCount:1,label:this.options.label?`${this.options.label}.color${r}.resolve`:void 0}))},"#createResolvedColors"),bh=u(function(){return To(this.options).map((i,r)=>this.device.createTexture({size:y(this,tn),format:i.format,usage:["render_attachment"],sampleCount:4,label:this.options.label?`${this.options.label}.color${r}`:void 0}))},"#createMsaaColors"),vh=u(function(){const i=f_(this.options);return i?this.device.createTexture({size:y(this,tn),format:i,usage:["render_attachment","texture_binding"],sampleCount:this.sampleCount,label:this.options.label?`${this.options.label}.depth`:void 0}):void 0},"#createDepth"),u(Um,"OffscreenTarget");let Ms=Um;function iD(n,i,r="read-write"){const s=mt(n,"storage"),c=typeof r=="string"?{access:r}:r,d=_h(s.device,i,c.access??"read-write",void 0,c.indirect??!1);return Ks(s,d,h=>h.destroy(),h=>{d.onDestroy(h)})}u(iD,"storage");const Xo=class Xo{constructor(i,r){M(this,"size");M(this,"access");M(this,"buffer");this.buffer=i,this.access=r,this.size=i.options.size}static create(i,r,s,c,d=!1){const h=d?["storage","copy_dst","copy_src","indirect"]:["storage","copy_dst","copy_src"],m=i.createBuffer({size:r,usage:h,label:c});return new Xo(m,s)}read(){return this.buffer.read(this.size)}write(i,r=0){this.buffer.write(aD(i),r)}get gpu(){return this.buffer.gpu}get resourceIdentity(){return this.buffer.resourceIdentity}onDestroy(i){return this.buffer.onDestroy(i)}destroy(){this.buffer.destroy()}};u(Xo,"RingStorageBuffer");let yh=Xo;function _h(n,i,r,s,c=!1){return yh.create(n,i,r,s,c)}u(_h,"createStorageBuffer");function aD(n){if(n instanceof ArrayBuffer||ArrayBuffer.isView(n))return n;throw new TypeError("StorageBuffer.write() requires ArrayBuffer or ArrayBufferView.")}u(aD,"asWriteData");function rD(n,i,r,s={}){const c=mt(n,"pingPong");return oD(c.device,i,r,s,d=>sD(c,d))}u(rD,"pingPong");function lD(n,i){const r=mt(n,"pingPongStorage");return cD(r.device,i,"read-write",s=>uD(r,s))}u(lD,"pingPongStorage");function sD(n,i){return Ks(n,i,r=>r.destroy(),r=>{i.onDestroy(r)})}u(sD,"ownTarget");function uD(n,i){return Ks(n,i,r=>r.destroy(),r=>{i.onDestroy(r)})}u(uD,"ownBuffer");function oD(n,i,r,s={},c=W_){const d=[ny(i),ny(r)],h={...s,size:d},m=c(new Ms(n,iy(h,s.label,"ping"))),g=c(new Ms(n,iy(h,s.label,"pong")));return new Sh([m,g])}u(oD,"createPingPongTargets");function cD(n,i,r="read-write",s=W_){const c=s(_h(n,i,r,void 0)),d=s(_h(n,i,r,void 0));return new xh([c,d])}u(cD,"createPingPongStorage");function W_(n){return n}u(W_,"identity");var Zr;const zm=class zm{constructor(i){M(this,"halves");V(this,Zr,0);this.halves=i}get read(){return this.halves[y(this,Zr)]}get write(){return this.halves[y(this,Zr)^1]}swap(){q(this,Zr,y(this,Zr)^1)}};Zr=new WeakMap,u(zm,"TargetPingPong");let Sh=zm;var Wr;const Cm=class Cm{constructor(i){M(this,"halves");V(this,Wr,0);this.halves=i}get read(){return this.halves[y(this,Wr)]}get write(){return this.halves[y(this,Wr)^1]}swap(){q(this,Wr,y(this,Wr)^1)}};Wr=new WeakMap,u(Cm,"StoragePingPong");let xh=Cm;function ny(n){return Math.max(1,Math.floor(n))}u(ny,"clampDimension");function iy(n,i,r){return i?{...n,label:`${i}.${r}`}:n}u(iy,"labelOption");const Ud=8;var hy;const fD=((hy=globalThis.GPUMapMode)==null?void 0:hy.READ)??1;function J_(n,i){return new wh(n,i)}u(J_,"createQueryRing");var Bs,Ra,ki,$s,Vs,Jr,qs,Fs,Gi,el,Da,Ma,Hs,Dt,e1,t1,n1,Mo,i1;const Nm=class Nm{constructor(i,r){V(this,Dt);M(this,"querySet");M(this,"capacity");V(this,Bs);V(this,Ra);V(this,ki);V(this,$s);V(this,Vs);V(this,Jr,0);V(this,qs,0);V(this,Fs,-1);V(this,Gi);V(this,el,0);V(this,Da,0);V(this,Ma,!1);V(this,Hs,!1);this.capacity=r.capacity;const s=r.label??"vgpu.query-ring";q(this,Bs,s);const c=r.capacity*Ud;this.querySet=i.gpu.createQuerySet({type:r.type,count:r.capacity,label:s}),q(this,Ra,i.createBuffer({size:c,usage:["query_resolve","copy_src"],label:`${s}.resolve`})),q(this,ki,Array.from({length:r.depth??3},(d,h)=>({buffer:i.createBuffer({size:c,usage:["map_read","copy_dst"],label:`${s}.staging${h}`}),mapPending:!1,retired:!1}))),q(this,$s,r.trackSettled),q(this,Vs,r.errorSink)}encodeResolve(i,r){if(q(this,Gi,void 0),y(this,Ma)||r<=0)return!1;const s=B(this,Dt,e1).call(this);if(!s)return!1;const c=Math.min(r,this.capacity);return i.resolveQuerySet(this.querySet,0,c,y(this,Ra).gpu,0),i.copyBufferToBuffer(y(this,Ra).gpu,0,s.buffer.gpu,0,c*Ud),q(this,Gi,{staging:s,usedCount:c,seq:y(this,qs)}),q(this,qs,y(this,qs)+1),q(this,Jr,y(this,Jr)+1),!0}onSubmitted(i){var c;const r=y(this,Gi);if(q(this,Gi,void 0),!r)return;r.staging.mapPending=!0,q(this,el,y(this,el)+1);const s=r.staging.buffer.gpu.mapAsync(fD).then(()=>{const d=B(this,Dt,t1).call(this,r);r.seq<=y(this,Fs)||(q(this,Fs,r.seq),i(d))}).catch(d=>{B(this,Dt,i1).call(this,d)}).finally(()=>{r.staging.mapPending=!1,q(this,el,y(this,el)-1),B(this,Dt,Mo).call(this)});(c=y(this,$s))==null||c.call(this,s)}retain(){q(this,Da,y(this,Da)+1)}release(){y(this,Da)>0&&q(this,Da,y(this,Da)-1),B(this,Dt,Mo).call(this)}dispose(){y(this,Ma)||(q(this,Ma,!0),q(this,Gi,void 0),B(this,Dt,Mo).call(this))}};Bs=new WeakMap,Ra=new WeakMap,ki=new WeakMap,$s=new WeakMap,Vs=new WeakMap,Jr=new WeakMap,qs=new WeakMap,Fs=new WeakMap,Gi=new WeakMap,el=new WeakMap,Da=new WeakMap,Ma=new WeakMap,Hs=new WeakMap,Dt=new WeakSet,e1=u(function(){for(let i=0;i<y(this,ki).length;i+=1){const r=y(this,ki)[y(this,Jr)%y(this,ki).length];if(!r.retired)return r.mapPending?void 0:r;q(this,Jr,y(this,Jr)+1)}},"#claimStaging"),t1=u(function(i){let r;try{r=new BigUint64Array(i.staging.buffer.gpu.getMappedRange().slice(0,i.usedCount*Ud))}catch(s){throw B(this,Dt,n1).call(this,i.staging),s}try{i.staging.buffer.gpu.unmap()}catch(s){throw i.staging.retired=!0,s}return r},"#decodeMapped"),n1=u(function(i){try{i.buffer.gpu.unmap()}catch{i.retired=!0}},"#unmapOrRetire"),Mo=u(function(){if(!(!y(this,Ma)||y(this,Hs)||y(this,el)>0||y(this,Da)>0)){q(this,Hs,!0),this.querySet.destroy(),y(this,Ra).dispose();for(const i of y(this,ki))i.buffer.dispose()}},"#destroyWhenIdle"),i1=u(function(i){const r=p3(y(this,Bs),i),s=y(this,Vs);if(!s){console.error(r);return}try{Promise.resolve(s(r)).catch(c=>{console.error(c)})}catch(c){console.error(c)}},"#reportDroppedReadback"),u(Nm,"InternalQueryRing");let wh=Nm;const ay=32,Eh=4096,ry=Eh/2,dD=1/1e6,Lm=class Lm{constructor(i,r){M(this,"name");M(this,"owner");this.name=i,this.owner=r}[ec](i){return{owner:this.owner,timestampWrites:this.owner.attachSpan(this,i.frame,i.device)}}};u(Lm,"InternalTimerSpan");let Th=Lm;function hD(n){const i=mt(n,"timer");return Ny(i,r=>new Ah(i.device,r))}u(hD,"timer");var tl,Oa,nl,Ua,At,il,Bi,$i,za,Xn,Ca,Qn,js,Ps,Na,Vi,ut,a1,r1,l1,Rh,Dh,Oo;const km=class km{constructor(i,r={}){V(this,ut);V(this,tl);V(this,Oa);V(this,nl,new Map);V(this,Ua,new Set);V(this,At);V(this,il,ay*2);V(this,Bi,ay*2);V(this,$i);V(this,za,[]);V(this,Xn,new Set);V(this,Ca,0);V(this,Qn);V(this,js,0);V(this,Ps,-1);V(this,Na,new Map);V(this,Vi,!1);if(!i.features.has("timestamp-query"))throw Dr('timer(gpu) needs the "timestamp-query" device feature — request it at init: init({ requiredFeatures: ["timestamp-query"] }).','Pass init({ requiredFeatures: ["timestamp-query"] }) on an adapter that supports it; gate optional timing on gpu.device.features.has("timestamp-query").');q(this,tl,i),q(this,Oa,r),q(this,At,B(this,ut,Dh).call(this))}span(i){if(B(this,ut,Oo).call(this,"Timer.span"),typeof i!="string"||i.length===0)throw Dr(`span name received ${pD(i)}; expected a non-empty string.`,'Name each timed pass, e.g. timer.span("shadows").',"Timer.span");let r=y(this,nl).get(i);return r||(r=new Th(i,this),y(this,nl).set(i,r)),r}onResults(i){return B(this,ut,Oo).call(this,"Timer.onResults"),y(this,Ua).add(i),()=>{y(this,Ua).delete(i)}}dispose(){var i,r;y(this,Vi)||(q(this,Vi,!0),y(this,Ua).clear(),y(this,nl).clear(),y(this,Xn).clear(),q(this,za,[]),q(this,Qn,void 0),y(this,At).dispose(),(r=(i=y(this,Oa)).onDispose)==null||r.call(i))}attachSpan(i,r,s){if(B(this,ut,Oo).call(this,"Frame.pass"),s!==y(this,tl))throw Dr(`span '${i.name}' belongs to a timer created on a different gpu; timestamp queries cannot cross devices.`,"Create one timer(gpu) per gpu and use its spans only with that gpu's frames.","Frame.pass");if(r!==y(this,$i)&&B(this,ut,a1).call(this,r),y(this,Xn).has(i.name))throw Dr(`duplicate span '${i.name}' in one frame; each result key holds a single begin/end pair per frame.`,`Use one timer.span(name) per pass per frame, e.g. timer.span("${i.name}-2") for the second pass.`,"Frame.pass");if(y(this,Xn).size>=ry)throw Xw(ry,Eh);y(this,Xn).add(i.name);const c=y(this,Xn).size*2-2;if(y(this,Bi)<c+2&&q(this,Bi,c+2),!(c+2>y(this,At).capacity))return q(this,Ca,c+2),y(this,za).push({name:i.name,begin:c}),B(this,ut,l1).call(this,r),{querySet:y(this,At).querySet,beginningOfPassWriteIndex:c,endOfPassWriteIndex:c+1}}finalizeFrame(i,r){q(this,Qn,void 0),!(y(this,Vi)||i!==y(this,$i)||y(this,Ca)===0)&&y(this,At).encodeResolve(r,y(this,Ca))&&q(this,Qn,[...y(this,za)])}frameSubmitted(i){if(B(this,ut,Rh).call(this,i),i!==y(this,$i)||y(this,Vi))return;const r=y(this,Qn);if(q(this,Qn,void 0),!r||r.length===0)return;const s=y(this,js);q(this,js,y(this,js)+1),y(this,At).onSubmitted(c=>{s<=y(this,Ps)||(q(this,Ps,s),B(this,ut,r1).call(this,r,c))})}frameAbandoned(i){i===y(this,$i)&&q(this,Qn,void 0),B(this,ut,Rh).call(this,i)}};tl=new WeakMap,Oa=new WeakMap,nl=new WeakMap,Ua=new WeakMap,At=new WeakMap,il=new WeakMap,Bi=new WeakMap,$i=new WeakMap,za=new WeakMap,Xn=new WeakMap,Ca=new WeakMap,Qn=new WeakMap,js=new WeakMap,Ps=new WeakMap,Na=new WeakMap,Vi=new WeakMap,ut=new WeakSet,a1=u(function(i){y(this,Bi)>y(this,At).capacity&&(y(this,At).dispose(),q(this,il,Math.min(Eh,mD(y(this,Bi)))),q(this,At,B(this,ut,Dh).call(this))),q(this,Bi,y(this,il)),q(this,$i,i),q(this,za,[]),y(this,Xn).clear(),q(this,Ca,0)},"#beginFrame"),r1=u(function(i,r){const s={};for(const{name:d,begin:h}of i){const m=r[h]??0n,g=r[h+1]??0n;s[d]=g>m?Number(g-m)*dD:0}const c=Object.freeze(s);for(const d of[...y(this,Ua)])try{d(c)}catch(h){console.error(h)}},"#dispatch"),l1=u(function(i){y(this,Na).has(i)||(y(this,Na).set(i,y(this,At)),y(this,At).retain())},"#retainRing"),Rh=u(function(i){const r=y(this,Na).get(i);r&&(y(this,Na).delete(i),r.release())},"#releaseRing"),Dh=u(function(){return J_(y(this,tl),{type:"timestamp",capacity:y(this,il),label:"vgpu.timer",trackSettled:y(this,Oa).trackSettled,errorSink:y(this,Oa).errorSink})},"#createRing"),Oo=u(function(i){if(y(this,Vi))throw Dr("the timer is disposed.","Create a new timer with timer(gpu).",i)},"#assertUsable"),u(km,"InternalTimer");let Ah=km;function mD(n){let i=1;for(;i<n;)i*=2;return i}u(mD,"nextPowerOfTwo");function pD(n){return typeof n=="string"?`'${n}'`:String(n)}u(pD,"previewName");function ly(n){return JSON.stringify(nm(n))}u(ly,"sharedUniformLayoutSignature");function Po(n,i={}){var r;return(r=n.members)!=null&&r.length?bD(n.members,i.abbreviated===!0):n.element?vD(n):im(n.type)}u(Po,"formatSharedUniformLayout");function nm(n){var i;return{type:Ur(n.type),align:n.align,size:n.size,stride:n.stride,members:(i=n.members)==null?void 0:i.map(gD),element:n.element?nm(n.element):void 0}}u(nm,"signatureNode");function gD(n){return{name:n.name,offset:n.offset,align:n.align,size:n.size,explicitAlign:n.explicitAlign,explicitSize:n.explicitSize,type:Ur(n.type),layout:nm(n.layout)}}u(gD,"memberSignature");function Ur(n){switch(n.kind){case"scalar":return{scalar:n.name};case"vector":return{vector:n.width,element:Ur(n.element)};case"matrix":return{matrix:[n.columns,n.rows],element:Ur(n.element)};case"array":return{array:Ur(n.element),count:n.count??n.countExpression};case"atomic":return{atomic:Ur(n.element)};default:return n.kind}}u(Ur,"typeSignature");function bD(n,i){const r=i?n.slice(0,1):n,s=i&&n.length>1?", ...":"";return`{ ${r.map(yD).join(", ")}${s} }`}u(bD,"formatStructLayout");function vD(n){const i=SD(n.type),r=i===void 0?"":`, ${i}`;return`array<${Po(n.element)}${r}>`}u(vD,"formatArrayLayout");function yD(n){return`${n.name}: ${Po(n.layout)}`}u(yD,"formatMember");function im(n){switch(n.kind){case"scalar":return n.name;case"vector":return`vec${n.width}${sy(n.element)}`;case"matrix":return`mat${n.columns}x${n.rows}${sy(n.element)}`;case"array":return _D(n);case"identifier":return n.name;case"atomic":return`atomic<${im(n.element)}>`;default:return n.kind}}u(im,"formatType");function _D(n){const i=n.count??n.countExpression,r=i===void 0?"":`, ${i}`;return`array<${im(n.element)}${r}>`}u(_D,"formatArrayType");function sy(n){return n.kind!=="scalar"?"":n.name==="bool"?"b":n.name.slice(0,1)}u(sy,"scalarSuffix");function SD(n){return n.kind==="array"?n.count??n.countExpression:void 0}u(SD,"arrayCount");var al,cn,fn,Ft,s1,u1,o1,Oh,c1;const Gm=class Gm{constructor(i,r){V(this,Ft);M(this,"device");V(this,al);V(this,cn);V(this,fn);this.device=i,q(this,al,d1(r))}get buffer(){return y(this,fn)}get gpu(){var i;return(i=y(this,fn))==null?void 0:i.gpu}get size(){var i;return(i=y(this,cn))==null?void 0:i.layout.size}set(i){f1(y(this,al),i),B(this,Ft,Oh).call(this)}[Gh](i,r){wD(i);const s=B(this,Ft,s1).call(this,i,r),c=B(this,Ft,c1).call(this);return Vd(c,`${r}.set`),{resource:{buffer:c.gpu,offset:0,size:s.layout.size},identity:c.resourceIdentity,unsubscribe:u(d=>c.onDestroy(d),"unsubscribe")}}destroy(){var i;(i=y(this,fn))==null||i.destroy()}};al=new WeakMap,cn=new WeakMap,fn=new WeakMap,Ft=new WeakSet,s1=u(function(i,r){const s=ED(i),c=AD(i.addressSpace);return y(this,cn)?(B(this,Ft,o1).call(this,i,s,c,r),y(this,cn)):B(this,Ft,u1).call(this,i,s,c,r)},"#ensureLayout"),u1=u(function(i,r,s,c){return q(this,cn,{layout:r,layoutSignature:ly(r),layoutText:Po(r),sourceHint:c,bindingName:i.name,addressSpace:s}),q(this,fn,this.device.createBuffer({size:r.size,usage:s==="storage"?["storage","copy_dst"]:["uniform","copy_dst"],label:`${i.name}.sharedUniform`})),B(this,Ft,Oh).call(this),y(this,cn)},"#adoptLayout"),o1=u(function(i,r,s,c){const d=y(this,cn);if(d.addressSpace!==s)throw et("uniforms",`shared uniforms '${d.bindingName}' already adopted address space ${d.addressSpace}; '${i.name}' uses ${s}.`);if(ly(r)!==d.layoutSignature)throw y3({bindingName:d.bindingName,adoptedLayout:d.layoutText,adoptedSource:d.sourceHint,incomingLayout:Po(r,{abbreviated:!0}),incomingSource:c})},"#assertCompatibleLayout"),Oh=u(function(){!y(this,cn)||!y(this,fn)||y(this,fn).write(a_(y(this,cn).layout,y(this,al)),0)},"#writeCurrentValues"),c1=u(function(){if(!y(this,fn))throw et("uniforms","shared uniforms have not adopted a layout yet.");return y(this,fn)},"#requiredBuffer"),u(Gm,"SharedUniformsImpl");let Mh=Gm;function xD(n,i){const r=mt(n,"uniforms");return Ks(r,new Mh(r.device,i),s=>s.destroy())}u(xD,"uniforms");function wD(n){var i,r;if(((i=n.bindingLayout)==null?void 0:i.kind)!=="buffer")throw et("uniforms",`Binding '${n.name}' does not accept shared uniforms; the shader reflected ${((r=n.bindingLayout)==null?void 0:r.kind)??"none"}.`)}u(wD,"ensureBufferBinding");function ED(n){if(!n.layout)throw et("uniforms",`Binding '${n.name}' does not expose a host-shareable layout.`);if(n.layout.size===void 0)throw et("uniforms",`Binding '${n.name}' has a runtime-sized layout; it cannot be shared.`);return n.layout}u(ED,"staticBindingLayout");function f1(n,i){for(const[r,s]of Object.entries(i))h1(r)||(Uh(s)&&Uh(n[r])?f1(n[r],s):n[r]=am(s))}u(f1,"mergeInto");function d1(n){const i={};for(const[r,s]of Object.entries(n))h1(r)||(i[r]=am(s));return i}u(d1,"cloneRecord");function h1(n){return n==="__proto__"||n==="constructor"||n==="prototype"}u(h1,"isUnsafeKey");function am(n){return Array.isArray(n)?n.map(am):ArrayBuffer.isView(n)?TD(n):Uh(n)?d1(n):n}u(am,"cloneValue");function TD(n){return n instanceof Float32Array||n instanceof Uint32Array||n instanceof Int32Array?n.slice():n}u(TD,"cloneTypedArray");function Uh(n){return typeof n=="object"&&n!==null&&!Array.isArray(n)&&!ArrayBuffer.isView(n)}u(Uh,"isPlainObject");function AD(n){return n==="storage"?"storage":"uniform"}u(AD,"normalizeAddressSpace");const uy=4096,RD=64;function DD(n,i={}){const r=mt(n,"visibility");return Ny(r,s=>new zh(r.device,i,()=>Jo(r).frameCount,s))}u(DD,"visibility");var qi,Fi,rl,Hi;const Bm=class Bm{constructor(i,r){M(this,"label");M(this,"owner");V(this,qi,"unknown");V(this,Fi);V(this,rl,0);V(this,Hi,!1);this.label=i,this.owner=r}get hidden(){return y(this,qi)==="hidden"}get state(){return y(this,qi)}get age(){return y(this,Fi)===void 0?1/0:this.owner.currentFrame()-y(this,Fi)}reset(){if(y(this,Hi))throw Gd("query handle","VisibilityQuery.reset");q(this,qi,"unknown"),q(this,Fi,void 0),q(this,rl,y(this,rl)+1)}dispose(){y(this,Hi)||(q(this,Hi,!0),q(this,qi,"unknown"),q(this,Fi,void 0),this.owner.releaseLabel(this))}get disposed(){return y(this,Hi)}get generation(){return y(this,rl)}applyResult(i,r,s){y(this,Hi)||r!==y(this,rl)||(q(this,qi,i!==0n?"visible":"hidden"),q(this,Fi,s))}};qi=new WeakMap,Fi=new WeakMap,rl=new WeakMap,Hi=new WeakMap,u(Bm,"InternalVisibilityQuery");let Yo=Bm;var Ys,ll,Is,yn,Kn,Zn,_n,La,Wn,ka,Sn,Rt,m1,p1,Ch,xs;const $m=class $m{constructor(i,r,s,c={}){V(this,Rt);V(this,Ys);V(this,ll);V(this,Is);V(this,yn);M(this,"capacity");V(this,Kn,new Map);V(this,Zn);V(this,_n,[]);V(this,La,new Set);V(this,Wn);V(this,ka,new Map);V(this,Sn,!1);const d=r.capacity??RD;if(typeof d!="number"||!Number.isInteger(d)||d<1||d>uy)throw Qw(d,uy);q(this,Ys,i),q(this,ll,s),q(this,Is,c),this.capacity=d,q(this,yn,J_(i,{type:"occlusion",capacity:d,label:"vgpu.visibility",trackSettled:c.trackSettled,errorSink:c.errorSink}))}query(i){if(B(this,Rt,xs).call(this,"Visibility.query"),typeof i!="string"||i.length===0)throw Mr(`query label received ${oy(i)}; expected a non-empty string.`,'Label each queried object, e.g. vis.query("statue").',"Visibility.query");if(y(this,Kn).has(i))throw Zw(i);const r=new Yo(i,this);return y(this,Kn).set(i,r),r}reset(){B(this,Rt,xs).call(this,"Visibility.reset");for(const i of y(this,Kn).values())i.reset()}dispose(){var i,r;y(this,Sn)||(q(this,Sn,!0),y(this,Kn).clear(),q(this,_n,[]),y(this,La).clear(),q(this,Wn,void 0),y(this,yn).dispose(),(r=(i=y(this,Is)).onDispose)==null||r.call(i))}get disposed(){return y(this,Sn)}currentFrame(){return y(this,ll).call(this)}releaseLabel(i){y(this,Kn).get(i.label)===i&&y(this,Kn).delete(i.label)}get querySet(){return y(this,yn).querySet}[ec](i){if(!i.target.depth)throw Ww();return this.attachFrame(i.frame,i.device),{owner:this,occlusion:{querySet:this.querySet,beginQuery:u((r,s)=>this.beginQuery(r,s),"beginQuery")}}}attachFrame(i,r){if(B(this,Rt,xs).call(this,"Frame.pass"),r!==y(this,Ys))throw Mr("the visibility instance belongs to a different gpu; occlusion queries cannot cross devices.","Create one visibility(gpu) per gpu and use it only with that gpu's frames.","Frame.pass");i!==y(this,Zn)&&B(this,Rt,m1).call(this,i),B(this,Rt,p1).call(this,i)}beginQuery(i,r){if(B(this,Rt,xs).call(this,"FramePass.occlusion"),!(i instanceof Yo))throw Mr(`occlusion() received ${oy(i)}; expected a VisibilityQuery from vis.query(label).`,`Create const q = vis.query("label") once from the pass's visibility instance, then p.occlusion(q, body).`,"FramePass.occlusion");if(i.owner!==this)throw Mr(`query '${i.label}' belongs to a different visibility instance than the one this pass was opened with.`,"Use handles from the same visibility(gpu) instance passed as the pass's visibility option.","FramePass.occlusion");if(i.disposed)throw Gd("query handle","FramePass.occlusion");if(r!==y(this,Zn))throw Mr("the pass is not part of the current frame; occlusion() must run inside the frame that opened the pass.","Encode occlusion scopes inside the pass callback of the current frame(gpu).","FramePass.occlusion");if(y(this,La).has(i))throw t3(i.label);const s=y(this,_n).length;if(s>=this.capacity)throw Kw(this.capacity);return y(this,La).add(i),y(this,_n).push({query:i,generation:i.generation}),s}finalizeFrame(i,r){q(this,Wn,void 0),!(y(this,Sn)||i!==y(this,Zn)||y(this,_n).length===0)&&y(this,yn).encodeResolve(r,y(this,_n).length)&&q(this,Wn,[...y(this,_n)])}frameSubmitted(i){if(B(this,Rt,Ch).call(this,i),i!==y(this,Zn)||y(this,Sn))return;const r=y(this,Wn);q(this,Wn,void 0),!(!r||r.length===0)&&y(this,yn).onSubmitted(s=>{if(y(this,Sn))return;const c=y(this,ll).call(this);for(let d=0;d<r.length;d++){const h=r[d],m=s[d];m!==void 0&&h.query.applyResult(m,h.generation,c)}})}frameAbandoned(i){i===y(this,Zn)&&q(this,Wn,void 0),B(this,Rt,Ch).call(this,i)}};Ys=new WeakMap,ll=new WeakMap,Is=new WeakMap,yn=new WeakMap,Kn=new WeakMap,Zn=new WeakMap,_n=new WeakMap,La=new WeakMap,Wn=new WeakMap,ka=new WeakMap,Sn=new WeakMap,Rt=new WeakSet,m1=u(function(i){q(this,Zn,i),q(this,_n,[]),y(this,La).clear()},"#beginFrame"),p1=u(function(i){y(this,ka).has(i)||(y(this,ka).set(i,y(this,yn)),y(this,yn).retain())},"#retainRing"),Ch=u(function(i){const r=y(this,ka).get(i);r&&(y(this,ka).delete(i),r.release())},"#releaseRing"),xs=u(function(i){if(y(this,Sn))throw Gd("visibility",i)},"#assertUsable"),u($m,"InternalVisibility");let zh=$m;function oy(n){return typeof n=="string"?`'${n}'`:String(n)}u(oy,"previewLabel");function MD(n){return T3("browser",n)}u(MD,"init");const OD=Object.freeze(Object.defineProperty({__proto__:null,Geometry:zo,Uniform:Hd,VGPUError:I,bundle:CR,clock:$R,compute:qR,draw:QA,effect:MR,frame:jR,frameLoop:PR,geometry:z3,init:MD,initFromDevice:D3,pingPong:rD,pingPongStorage:lD,sampler:jA,storage:iD,surface:OA,target:nD,timer:hD,uniforms:xD,visibility:DD},Symbol.toStringTag,{value:"Module"}));
export { Fx as mountOptimizedBlackHole };
