import { useEffect, useRef } from 'react';
import { Vector3 } from 'three';
import { createFrameBudget, hasLimitedGraphicsBudget, renderPixelRatio } from '../lib/render-budget';

const tau = Math.PI * 2;
const radians = Math.PI / 180;
const compression = .42;
const driftSpeed = 1.5;
const planets = [
  [.3871, .20563, 7.005, 48.331, 29.125, 174.796, '#fff0d0', 2.2],
  [.72333, .00677, 3.395, 76.68, 54.853, 50.115, '#ffc65a', 3.4],
  [1, .01671, 0, 348.739, 114.208, 357.517, '#5fd8ff', 3.8],
  [1.52371, .09339, 1.85, 49.558, 286.483, 19.373, '#ff4a32', 2.9],
  [5.2029, .04839, 1.303, 100.464, 273.867, 20.02, '#ffa62e', 5.4],
  [9.537, .05386, 2.485, 113.665, 339.392, 317.02, '#ffd884', 4.8],
  [19.1913, .04726, .773, 74.006, 98.999, 142.238, '#7fe6ff', 4.2],
  [30.069, .00859, 1.77, 131.784, 276.336, 256.228, '#3f7dff', 4.4],
];
const planeOffsets = [[58, 35], [27, 145], [71, 250], [40, 80], [84, 190], [33, 310], [62, 120], [15, 20]];
const eccentricities = [.52, .34, .63, .44, .3, .58, .4, .68];
const apex = new Vector3(
  Math.cos(53 * radians) * Math.cos(272 * radians),
  Math.cos(53 * radians) * Math.sin(272 * radians),
  Math.sin(53 * radians),
);

function orbitalPosition(orbit, elapsed, point) {
  const mean = ((orbit.phase + orbit.speed * elapsed) % tau + tau) % tau;
  const e = orbit.eccentricity;
  let anomaly = mean + e * Math.sin(mean) * (1 + e * Math.cos(mean));
  for (let step = 0; step < 8; step++) {
    const correction = (anomaly - e * Math.sin(anomaly) - mean) / (1 - e * Math.cos(anomaly));
    anomaly -= correction;
    if (Math.abs(correction) < 1e-10) break;
  }
  const x = orbit.radius * (Math.cos(anomaly) - e);
  const y = orbit.radius * Math.sqrt(1 - e * e) * Math.sin(anomaly);
  point.copy(orbit.axisX).multiplyScalar(x).addScaledVector(orbit.axisY, y);
  return point.multiplyScalar(point.length() ** (compression - 1));
}

function makeOrbits() {
  return planets.map(([radius, e, inclination, node, periapsis, phase, color, size], index) => {
    const i = (inclination + planeOffsets[index][0]) * radians;
    const n = (node + planeOffsets[index][1]) * radians;
    const first = new Vector3(Math.cos(n), Math.sin(n), 0);
    const second = new Vector3(-Math.sin(n) * Math.cos(i), Math.cos(n) * Math.cos(i), Math.sin(i));
    const normal = new Vector3().crossVectors(first, second);
    const aligned = apex.clone().multiplyScalar(normal.dot(apex) < 0 ? -1 : 1);
    const axis = new Vector3().crossVectors(normal, aligned).normalize();
    const angle = normal.angleTo(aligned);
    const peri = periapsis * radians;
    const period = radius ** (compression * 1.5);
    return {
      radius, phase: phase * radians, speed: tau / period, period, color, size,
      eccentricity: e + .25 * (eccentricities[index] - e),
      axisX: first.clone().multiplyScalar(Math.cos(peri)).addScaledVector(second, Math.sin(peri)).applyAxisAngle(axis, angle),
      axisY: second.multiplyScalar(Math.cos(peri)).addScaledVector(first, -Math.sin(peri)).applyAxisAngle(axis, angle),
    };
  });
}

export default function SpotlightOrbitalBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const surface = canvas.closest('section');
    const context = canvas.getContext('2d', { alpha: false });
    if (!context || !surface) return;

    const orbits = makeOrbits();
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const limited = hasLimitedGraphicsBudget();
    const shouldDraw = createFrameBudget(limited ? 30 : 60);
    const horizontal = new Vector3();
    const vertical = new Vector3();
    const forward = new Vector3();
    const point = new Vector3();
    const starShift = new Vector3();
    const stars = [];
    let width = 0;
    let height = 0;
    let scale = 1;
    let distance = 1;
    let centerX = 0;
    let centerY = 0;
    let cursorX = 0;
    let cursorY = 0;
    let panX = 0;
    let panY = 0;
    let elapsed = motion.matches ? 1.7 : 0;
    let frame = 0;
    let last = 0;
    let visible = false;
    let seed = 12648430;

    function random() {
      seed += 1831565813;
      let value = Math.imul(seed ^ (seed >>> 15), seed | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    }

    function camera() {
      const spin = (252 + panX * 7) * radians;
      const tilt = (45 + panY * 5) * radians;
      const roll = 13.5 * radians;
      horizontal.set(Math.cos(spin), Math.sin(spin), 0);
      vertical.set(-Math.sin(spin) * Math.cos(tilt), Math.cos(spin) * Math.cos(tilt), Math.sin(tilt));
      forward.crossVectors(horizontal, vertical);
      horizontal.applyAxisAngle(forward, roll);
      vertical.applyAxisAngle(forward, roll);
    }

    function project(vector) {
      const depth = distance - vector.dot(forward);
      if (depth < .6) return null;
      const zoom = distance / depth;
      return { x: centerX + vector.dot(horizontal) * scale * zoom, y: centerY - vector.dot(vertical) * scale * zoom, depth, zoom };
    }

    function seedStar(star, drift) {
      const depth = distance * 5 * 24 ** (random() ** .55);
      const spread = depth / (distance * scale);
      star.position.copy(forward).multiplyScalar(distance - depth)
        .addScaledVector(horizontal, (random() - .5) * width * 1.2 * spread)
        .addScaledVector(vertical, (random() - .5) * height * 1.2 * spread)
        .addScaledVector(apex, drift);
      star.brightness = random() ** 2.4;
      star.phase = random() * tau;
      const tone = random();
      star.color = tone > .9 ? '175,205,255' : tone < .08 ? '255,214,170' : '255,255,255';
    }

    function draw() {
      if (!width || !height) return;
      const narrow = width < 768;
      const unit = Math.min(width, height);
      panX += (cursorX - panX) * .04;
      panY += (cursorY - panY) * .04;
      camera();
      centerX = width * (narrow ? .5 : .74);
      centerY = height * (narrow ? .78 : .42);
      const direction = project(apex);
      if (direction) {
        const dx = direction.x - centerX;
        const dy = direction.y - centerY;
        const length = Math.hypot(dx, dy) || 1;
        const lead = unit * (narrow ? .05 : .12) / length;
        centerX += dx * lead;
        centerY += dy * lead;
      }
      const glow = narrow ? .5 : 1;
      const drift = driftSpeed * elapsed;
      context.globalCompositeOperation = 'source-over';
      context.fillStyle = '#000';
      context.fillRect(0, 0, width, height);
      context.globalCompositeOperation = 'lighter';

      for (const star of stars) {
        const projected = project(starShift.copy(star.position).addScaledVector(apex, -drift));
        if (!projected || projected.depth > distance * 150 || projected.x < -.12 * width
          || projected.x > width * 1.12 || projected.y < -.12 * height || projected.y > height * 1.12) {
          seedStar(star, drift);
          continue;
        }
        const { x, y, depth } = projected;
        const fadeNear = Math.max(0, Math.min(1, (depth - distance * 3.75) / (distance * 3)));
        const fadeFar = 1 - Math.max(0, (depth - distance * 93.6) / (distance * 38.4));
        const brightness = (.2 + star.brightness * 1.05) * (distance * 16.5 / depth) ** .8 * fadeNear * fadeFar;
        if (brightness < .012) continue;
        const size = Math.min(2.3, .55 + star.brightness * 1.5 * (distance * 16.5 / depth) ** .5);
        context.fillStyle = `rgba(${star.color},${Math.min(1, brightness * (.82 + .18 * Math.sin(elapsed * 9 + star.phase)))})`;
        context.fillRect(x, y, size, size);
      }

      const sunTail = project(point.copy(apex).multiplyScalar(-driftSpeed * 2.6 * 1.1));
      if (sunTail) {
        const gradient = context.createLinearGradient(centerX, centerY, sunTail.x, sunTail.y);
        gradient.addColorStop(0, `rgba(255,246,214,${glow})`);
        gradient.addColorStop(.45, `rgba(255,206,110,${glow * .55})`);
        gradient.addColorStop(1, 'transparent');
        context.strokeStyle = gradient;
        context.lineCap = 'round';
        context.beginPath();
        context.moveTo(centerX, centerY);
        context.lineTo(sunTail.x, sunTail.y);
        for (const [lineWidth, opacity] of [[11, .16], [4, .3], [1.8, 1]]) {
          context.lineWidth = lineWidth;
          context.globalAlpha = opacity;
          context.stroke();
        }
      }

      const bodies = [];
      for (const orbit of orbits) {
        const trail = Math.min(2.6, 3 * orbit.period);
        const samples = Math.max(48, Math.min(360, Math.ceil(trail / orbit.period * 46 * (1 + 2.2 * orbit.eccentricity)) + 48));
        let previous = null;
        const intensity = glow * (orbit.color === '#5fd8ff' ? 1.1 : 1);
        context.strokeStyle = orbit.color;
        context.lineWidth = 1.3;
        for (let index = 0; index <= samples; index++) {
          const age = trail * (1 - index / samples);
          orbitalPosition(orbit, elapsed - age, point).addScaledVector(apex, -driftSpeed * age);
          const projected = project(point);
          if (previous && projected) {
            context.globalAlpha = (index / samples) ** 2.6 * .95 * intensity;
            context.beginPath();
            context.moveTo(previous.x, previous.y);
            context.lineTo(projected.x, projected.y);
            context.stroke();
          }
          previous = projected;
        }
        if (previous) bodies.push({ ...previous, orbit, intensity });
      }
      context.globalAlpha = 1;
      bodies.sort((a, b) => b.depth - a.depth);

      function drawPlanet({ x, y, zoom, orbit, intensity }) {
        const radius = orbit.size * Math.max(.5, Math.min(zoom, 1.3)) * unit / 660;
        const bloom = context.createRadialGradient(x, y, 0, x, y, radius * 3.3);
        bloom.addColorStop(0, '#fff');
        bloom.addColorStop(.15, orbit.color);
        bloom.addColorStop(.36, `${orbit.color}42`);
        bloom.addColorStop(1, 'transparent');
        context.globalAlpha = Math.min(1, intensity * .9);
        context.fillStyle = bloom;
        context.fillRect(x - radius * 3.3, y - radius * 3.3, radius * 6.6, radius * 6.6);
        context.globalAlpha = 1;
        context.fillStyle = '#fffffff2';
        context.beginPath();
        context.arc(x, y, radius * .5, 0, tau);
        context.fill();
      }

      bodies.filter(({ depth }) => depth > distance).forEach(drawPlanet);
      const sunRadius = Math.max(5, unit * .013) * (1 + Math.sin(elapsed * 2.1) * .02);
      for (const [spread, core, mid] of [[14, .05, .014], [4.6, .34, .1], [2.3, 1, .22]]) {
        const radius = sunRadius * spread;
        const light = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        light.addColorStop(0, `rgba(255,242,204,${core * glow})`);
        light.addColorStop(.4, `rgba(255,208,133,${mid * glow})`);
        light.addColorStop(1, 'transparent');
        context.fillStyle = light;
        context.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);
      }
      context.fillStyle = '#fff';
      context.beginPath();
      context.arc(centerX, centerY, sunRadius, 0, tau);
      context.fill();
      bodies.filter(({ depth }) => depth <= distance).forEach(drawPlanet);
      context.globalCompositeOperation = 'source-over';

      const scrim = narrow ? context.createLinearGradient(0, 0, 0, height) : context.createLinearGradient(0, 0, width, 0);
      scrim.addColorStop(0, narrow ? '#000000ef' : '#000000eb');
      scrim.addColorStop(.5, '#0000002b');
      scrim.addColorStop(1, 'transparent');
      context.fillStyle = scrim;
      context.fillRect(0, 0, width, height);
    }

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      const dpr = renderPixelRatio(width, height, limited ? 1 : 1.5, limited ? 550000 : 1250000);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const viewRadius = width < 768 ? 2.1 : 3.1;
      scale = Math.min(width, height) * .5 / viewRadius;
      distance = viewRadius * 3.1;
      camera();
      seed = 12648430;
      stars.length = 0;
      const count = Math.max(60, Math.round((limited ? 750 : 1500) * Math.min(2, width * height / (1440 * 900))));
      for (let index = 0; index < count; index++) {
        const star = { position: new Vector3() };
        seedStar(star, driftSpeed * elapsed);
        stars.push(star);
      }
      if (visible || motion.matches) draw();
    }

    function tick(now) {
      frame = requestAnimationFrame(tick);
      if (!shouldDraw(now)) return;
      if (last) elapsed += Math.min(.05, (now - last) / 1000) / 16;
      last = now;
      draw();
    }

    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden) {
        if (motion.matches) draw();
        else frame = requestAnimationFrame(tick);
      }
    }

    function move(event) {
      if (event.pointerType !== 'mouse' || motion.matches) return;
      const rect = canvas.getBoundingClientRect();
      cursorX = ((event.clientX - rect.left) / rect.width - .5) * 2;
      cursorY = ((event.clientY - rect.top) / rect.height - .5) * 2;
    }

    function leave() {
      cursorX = 0;
      cursorY = 0;
    }

    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(canvas);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    visibilityObserver.observe(canvas);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    surface.addEventListener('pointermove', move);
    surface.addEventListener('pointerleave', leave);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      visibilityObserver.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      surface.removeEventListener('pointermove', move);
      surface.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 block h-full w-full"
      style={{ maskImage: 'linear-gradient(to bottom, #000 68%, transparent 100%)' }}
    />
  );
}
