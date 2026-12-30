import * as THREE from 'three';
import * as shader from './asteroidShaders';

const inner = 1.22;
const outer = 2.45;
const thickness = .13;
const fieldOfView = 28;
const angularSpeed = .24;

function randomSequence(seed) {
  let state = Math.floor(seed * 9973 + 2654435769) >>> 0;
  return () => {
    state = (state + 1831565813) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function beltDensity(radius) {
  const fraction = (radius - inner) / (outer - inner);
  if (fraction < 0 || fraction > 1) return 0;
  return THREE.MathUtils.smoothstep(fraction, 0, .12)
    * (1 - THREE.MathUtils.smoothstep(fraction, .72, 1))
    * (1 - .45 * Math.exp(-(((fraction - .38) / .035) ** 2)))
    * (1 - .3 * Math.exp(-(((fraction - .63) / .02) ** 2)));
}

function valueNoise(seed) {
  function hash(x, y, z) {
    let value = (x * 374761393 + y * 668265263 + z * 1274126177 + seed * 69069) | 0;
    value = Math.imul(value ^ (value >>> 13), 1274126177);
    return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
  }
  const { lerp, smoothstep } = THREE.MathUtils;
  return (x, y, z) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const iz = Math.floor(z);
    const fx = smoothstep(x - ix, 0, 1);
    const fy = smoothstep(y - iy, 0, 1);
    const fz = smoothstep(z - iz, 0, 1);
    const sampleLayer = (layer) => lerp(
      lerp(hash(ix, iy, layer), hash(ix + 1, iy, layer), fx),
      lerp(hash(ix, iy + 1, layer), hash(ix + 1, iy + 1, layer), fx),
      fy,
    );
    return lerp(sampleLayer(iz), sampleLayer(iz + 1), fz);
  };
}

function rockGeometry(detail, seed) {
  const phi = (1 + Math.sqrt(5)) / 2;
  const vertices = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z).normalize());
  let faces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];
  for (let level = 0; level < detail; level++) {
    const edges = new Map();
    const midpoint = (a, b) => {
      const key = Math.min(a, b) + '_' + Math.max(a, b);
      if (!edges.has(key)) {
        edges.set(key, vertices.length);
        vertices.push(vertices[a].clone().add(vertices[b]).normalize());
      }
      return edges.get(key);
    };
    faces = faces.flatMap(([a, b, c]) => {
      const ab = midpoint(a, b);
      const bc = midpoint(b, c);
      const ca = midpoint(c, a);
      return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]];
    });
  }

  const noise = valueNoise(seed * 131 + 17);
  const random = randomSequence(seed * 7.31 + 3);
  const cuts = Array.from({ length: 4 + Math.floor(random() * 4) }, () => {
    const z = random() * 2 - 1;
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(1 - z * z);
    return [radius * Math.cos(angle), radius * Math.sin(angle), z, .62 + random() * .28];
  });
  const positions = [];
  for (const point of vertices) {
    const { x, y, z } = point;
    const sample = (scale, shift) => noise(x * scale + shift, y * scale + shift * 1.7, z * scale - shift);
    const roughness = .42 * (sample(1.1, 3) - .5) + .2 * (sample(2.6, 9) - .5) + .08 * (sample(6, 21) - .5);
    point.multiplyScalar(1 + roughness);
    for (const [nx, ny, nz, limit] of cuts) {
      const excess = point.x * nx + point.y * ny + point.z * nz - limit;
      if (excess <= 0) continue;
      point.x -= nx * excess * .92;
      point.y -= ny * excess * .92;
      point.z -= nz * excess * .92;
    }
    positions.push(point.x, point.y, point.z);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(faces.flat());
  geometry.computeVertexNormals();
  return geometry;
}

export function createAsteroidScene(renderer) {
  const resources = [];
  const keep = (resource) => {
    resources.push(resource);
    return resource;
  };
  const random = randomSequence(7);
  const gaussian = () => Math.sqrt(-2 * Math.log(Math.max(random(), 1e-6))) * Math.cos(2 * Math.PI * random());
  const sampleRadius = (min = inner, max = outer, floor = 0) => {
    let radius;
    for (let attempt = 0; attempt < 40; attempt++) {
      radius = min + random() * (max - min);
      if (random() < Math.max(beltDensity(radius), floor)) break;
    }
    return radius;
  };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fieldOfView, 1, .1, 400);
  const screenCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const screenGeometry = keep(new THREE.BufferGeometry());
  screenGeometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const sharedUniforms = {
    uLight: { value: new THREE.Vector3(-.6, .55, .6).normalize() },
    uIn: { value: inner },
    uOut: { value: outer },
    uTime: { value: 0 },
    uOmega: { value: angularSpeed },
  };
  const material = (vertex, fragment, uniforms, options = {}) => keep(new THREE.ShaderMaterial({
    vertexShader: shader.shared + vertex,
    fragmentShader: shader.shared + fragment,
    uniforms: { ...sharedUniforms, ...uniforms },
    ...options,
  }));

  const surface = keep(new THREE.WebGLRenderTarget(1536, 768, {
    type: THREE.HalfFloatType, wrapS: THREE.RepeatWrapping, depthBuffer: false,
  }));
  const surfaceScene = new THREE.Scene();
  const surfaceMaterial = material(shader.screenVertex, shader.surfaceFragment, {
    uSize: { value: new THREE.Vector2(1536, 768) },
    uSeed: { value: 7 * 1.618 },
    uCraters: { value: 1 },
    uMaria: { value: .6 },
  });
  const surfaceMesh = new THREE.Mesh(screenGeometry, surfaceMaterial);
  surfaceMesh.frustumCulled = false;
  surfaceScene.add(surfaceMesh);
  renderer.setRenderTarget(surface);
  renderer.render(surfaceScene, screenCamera);
  renderer.setRenderTarget(null);

  const planetMaterial = material(shader.planetVertex, shader.planetFragment, {
    uSurf: { value: surface.texture },
    uBeltN: { value: new THREE.Vector3(0, 1, 0) },
    uRelief: { value: 1 },
    uBeltShadow: { value: .85 },
    uRot: { value: new THREE.Matrix3() },
  });
  const planet = new THREE.Mesh(keep(new THREE.SphereGeometry(1, 192, 128)), planetMaterial);
  const planetAxis = new THREE.Group();
  planetAxis.rotation.set(-.25, 0, .38);
  planetAxis.add(planet);
  scene.add(planetAxis);

  const belt = new THREE.Group();
  belt.rotation.set(THREE.MathUtils.degToRad(22), 0, THREE.MathUtils.degToRad(30), 'ZXY');
  scene.add(belt);
  planetMaterial.uniforms.uBeltN.value.applyQuaternion(belt.quaternion);
  const clusters = Array.from({ length: 26 }, () => ({ radius: sampleRadius(), angle: random() * Math.PI * 2 }));
  const rocks = Array.from({ length: 5200 }, () => {
    let angle = random() * Math.PI * 2;
    let radius;
    if (random() < .3) {
      const cluster = clusters[Math.floor(random() * clusters.length)];
      radius = cluster.radius + gaussian() * .08;
      angle = cluster.angle + gaussian() * .22;
    } else {
      radius = sampleRadius();
    }
    const fraction = (radius - inner) / (outer - inner);
    const size = .006 * (1 - random() * (1 - (.13 / .006) ** -1.55)) ** (-1 / 1.55);
    const height = gaussian() * thickness * (.55 + .8 * fraction) * (size > .05 ? .5 : 1);
    return { radius, angle, size, height };
  });

  const rockMaterial = material(shader.rockVertex, shader.rockFragment, {});
  for (const [index, test] of [
    (size) => size < .016,
    (size) => size >= .016 && size < .045,
    (size) => size >= .045,
  ].entries()) {
    const sizeGroup = rocks.filter(({ size }) => test(size));
    for (let variant = 0; variant < 6; variant++) {
      const batch = sizeGroup.filter((_, rockIndex) => rockIndex % 6 === variant);
      if (!batch.length) continue;
      const base = keep(rockGeometry(index + 1, 70 + variant));
      const geometry = keep(new THREE.InstancedBufferGeometry());
      geometry.setIndex(base.index);
      geometry.setAttribute('position', base.getAttribute('position'));
      geometry.setAttribute('normal', base.getAttribute('normal'));
      const orbit = [];
      const spin = [];
      const shape = [];
      for (const { radius, angle, height, size } of batch) {
        orbit.push(radius, angle, height, size);
        const z = random() * 2 - 1;
        const azimuth = random() * Math.PI * 2;
        const axis = Math.sqrt(1 - z * z);
        const rate = (.15 + random() * .9) * (size > .05 ? .35 : 1) * (random() < .5 ? -1 : 1);
        spin.push(axis * Math.cos(azimuth), axis * Math.sin(azimuth), z, rate);
        const tone = .55 + random() * .45;
        shape.push(1 + random() * .6, tone, .75 + random() * .35, .5 + random() * .5);
      }
      for (const [name, values] of [['aOrbit', orbit], ['aSpin', spin], ['aShape', shape]]) {
        geometry.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(values), 4));
      }
      geometry.instanceCount = batch.length;
      const mesh = new THREE.Mesh(geometry, rockMaterial);
      mesh.frustumCulled = false;
      belt.add(mesh);
    }
  }

  const particleOptions = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const pointScale = { value: 500 };
  const dustGeometry = keep(new THREE.BufferGeometry());
  const dustCount = 42000;
  const dustOrbits = new Float32Array(dustCount * 4);
  const dustTones = new Float32Array(dustCount);
  for (let index = 0; index < dustCount; index++) {
    const radius = sampleRadius(inner * .97, outer * 1.06, .04);
    const fraction = (radius - inner) / (outer - inner);
    dustOrbits.set([radius, random() * Math.PI * 2, gaussian() * thickness * (.7 + .9 * fraction), .003 + random() * random() * .012], index * 4);
    dustTones[index] = .35 + random() * .65;
  }
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dustCount * 3), 3));
  dustGeometry.setAttribute('aOrbit', new THREE.BufferAttribute(dustOrbits, 4));
  dustGeometry.setAttribute('aTone', new THREE.BufferAttribute(dustTones, 1));
  const dust = new THREE.Points(dustGeometry, material(shader.dustVertex, shader.dustFragment, { uPx: pointScale }, particleOptions));
  dust.frustumCulled = false;
  belt.add(dust);

  const hazeGeometry = keep(new THREE.RingGeometry(inner * .95, outer * 1.04, 256, 16));
  hazeGeometry.rotateX(-Math.PI / 2);
  [-.55, 0, .55].forEach((layer, index) => {
    const haze = new THREE.Mesh(hazeGeometry, material(shader.hazeVertex, shader.hazeFragment, {
      uHaze: { value: 1 }, uLayer: { value: index * 3.7 },
    }, { ...particleOptions, side: THREE.DoubleSide }));
    haze.position.y = layer * thickness;
    belt.add(haze);
  });

  const starGeometry = keep(new THREE.BufferGeometry());
  const starPositions = [];
  const starSizes = [];
  for (let index = 0; index < 700; index++) {
    const y = random() * 2 - 1;
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(1 - y * y);
    starPositions.push(radius * Math.cos(angle) * 150, y * 150, radius * Math.sin(angle) * 150);
    const brightness = random() ** 3;
    starSizes.push(1 + brightness * 1.6, .12 + brightness * .75);
  }
  starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
  starGeometry.setAttribute('aStar', new THREE.Float32BufferAttribute(starSizes, 2));
  const starScale = { value: 1 };
  const stars = new THREE.Points(starGeometry, material(shader.starVertex, shader.starFragment, { uDpr: starScale }, particleOptions));
  stars.frustumCulled = false;
  scene.add(stars);

  const sceneTarget = keep(new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  const stipple = keep(new THREE.ShaderMaterial({
    vertexShader: shader.screenVertex,
    fragmentShader: shader.stippleFragment,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uScene: { value: sceneTarget.texture }, uRes: { value: new THREE.Vector2() },
      uCell: { value: 1 }, uMode: { value: 0 }, uLevels: { value: 4 },
      uExposure: { value: 1 }, uGrain: { value: 1 },
      uInk: { value: new THREE.Vector3(242, 240, 234).divideScalar(255) },
      uBg: { value: new THREE.Vector3() },
    },
  }));
  const screenScene = new THREE.Scene();
  const screen = new THREE.Mesh(screenGeometry, stipple);
  screen.frustumCulled = false;
  screenScene.add(screen);

  const fieldScale = Math.tan(THREE.MathUtils.degToRad(fieldOfView / 2));
  const lightAngle = THREE.MathUtils.degToRad(140);
  sharedUniforms.uLight.value.set(Math.cos(lightAngle) * .9, Math.sin(lightAngle) * .9, .22).normalize();

  return {
    resize(width, height, scale) {
      renderer.setSize(width, height, false);
      sceneTarget.setSize(width, height);
      stipple.uniforms.uRes.value.set(width, height);
      stipple.uniforms.uCell.value = Math.max(1, Math.round(scale));
      starScale.value = scale;
      pointScale.value = height / (2 * fieldScale);
      camera.aspect = width / height;
    },
    draw(elapsed, { x = 0, y = 0, scroll = 0 } = {}) {
      const time = 18 + elapsed;
      sharedUniforms.uTime.value = time;
      planet.rotation.y = time * .018;
      planet.updateWorldMatrix(true, false);
      planetMaterial.uniforms.uRot.value.setFromMatrix4(planet.matrixWorld);
      const distance = outer / (fieldScale * .94 * Math.min(camera.aspect, 1));
      const yaw = x * .13;
      const pitch = y * .08 + scroll * .075;
      camera.position.set(Math.sin(yaw) * Math.cos(pitch) * distance, Math.sin(pitch) * distance, Math.cos(yaw) * Math.cos(pitch) * distance);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      camera.projectionMatrix.elements[8] = -.32 * THREE.MathUtils.clamp((camera.aspect - .75) / .6, 0, 1);
      camera.projectionMatrix.elements[9] = -.06 - scroll * .12;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

      renderer.setRenderTarget(sceneTarget);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(screenScene, screenCamera);
    },
    dispose() {
      resources.forEach((resource) => resource.dispose());
    },
  };
}
