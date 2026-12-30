import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { createFrameBudget, hasLimitedGraphicsBudget, renderPixelRatio } from '../lib/render-budget';
import fragmentShader from './liquidGlassShader';
import './liquid-glass.css';

const padding = 14;

function createRenderer(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }'],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    const compiled = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
    if (compiled) gl.attachShader(program, shader);
    gl.deleteShader(shader);
    if (!compiled) {
      gl.deleteProgram(program);
      return null;
    }
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniforms = Object.fromEntries(
    ['uRes', 'uDpr', 'uTime', 'uPill', 'uBlob', 'uSy', 'uRip', 'uMouse', 'uDark', 'uAmb']
      .map((name) => [name, gl.getUniformLocation(program, name)]),
  );
  const blobs = new Float32Array(24);
  const scales = new Float32Array(6).fill(1);
  const ripples = new Float32Array(24);

  return {
    draw({ width, height, dpr, time, target, drops, halfWidth, scale, lead, droplets, waves, pointer, reduced }) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform2f(uniforms.uRes, width + padding * 2, height + padding * 2);
      gl.uniform1f(uniforms.uDpr, dpr);
      gl.uniform1f(uniforms.uTime, time);
      gl.uniform4f(uniforms.uPill, padding, padding, width, height);

      const stretch = Math.min(Math.abs(drops[0].x - drops[1].x) / (2 * (halfWidth + target.radius)), 1);
      blobs.fill(0);
      blobs.set([
        drops[lead].x, target.y, halfWidth * (1 - .25 * stretch), target.radius * (1 - .12 * stretch),
        drops[1 - lead].x, target.y, halfWidth * (1 - .8 * stretch), target.radius * (1 - .5 * stretch),
      ]);
      droplets.slice(0, 4).forEach(({ x, y, radius }, i) => blobs.set([x, y, 0, radius], 8 + i * 4));
      scales[0] = scales[1] = scale;
      gl.uniform4fv(uniforms.uBlob, blobs);
      gl.uniform1fv(uniforms.uSy, scales);

      ripples.fill(0);
      waves.forEach(({ x, y, age, amplitude }, i) => ripples.set([x, y, age, amplitude], i * 4));
      gl.uniform4fv(uniforms.uRip, ripples);
      gl.uniform3f(uniforms.uMouse, pointer.x, pointer.y, pointer.strength);
      gl.uniform1f(uniforms.uDark, 1);
      gl.uniform1f(uniforms.uAmb, reduced ? 0 : 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

export default function LiquidGlassNav({ items, active, onSelect }) {
  const nav = useRef(null);
  const canvas = useRef(null);
  const fallback = useRef(null);
  const links = useRef([]);
  const activeIndex = useRef(active);
  const effect = useRef(null);
  const [clicked, setClicked] = useState({ index: -1, sequence: 0 });

  useLayoutEffect(() => {
    activeIndex.current = active;
    effect.current?.measure();
  }, [active]);

  useEffect(() => {
    const element = nav.current;
    const surface = canvas.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const limited = hasLimitedGraphicsBudget();
    const shouldDraw = createFrameBudget(60);
    let renderer = createRenderer(surface);
    const state = {
      target: null,
      drops: [{ x: 0, velocity: 0 }, { x: 0, velocity: 0 }],
      droplets: [],
      waves: [],
      pointer: { x: 0, y: 0, strength: 0, inside: false },
      halfWidth: 0,
      scale: 1,
      scaleVelocity: 0,
      lead: 0,
      time: 0,
      split: false,
      moving: false,
    };
    let frame = 0;
    let lastTime = 0;
    let visible = true;

    function ripple(x, y, amplitude) {
      if (motion.matches) return;
      state.waves = [...state.waves.slice(-5), { x, y, amplitude, age: 0 }];
      start();
    }

    function tick(now) {
      frame = 0;
      const { target, drops, pointer } = state;
      if (!target) {
        lastTime = 0;
        return;
      }
      if (!state.reduced && !shouldDraw(now)) {
        start();
        return;
      }
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 1 / 30) : 1 / 60;
      lastTime = now;
      state.time += dt;
      state.halfWidth += (target.halfWidth - state.halfWidth) * Math.min(1, dt * 12);
      state.reduced = motion.matches;

      if (state.reduced) {
        drops.forEach((drop) => Object.assign(drop, { x: target.x, velocity: 0 }));
        state.halfWidth = target.halfWidth;
        state.scale = 1;
        state.scaleVelocity = 0;
        state.moving = false;
        state.droplets = [];
        state.waves = [];
        pointer.strength = 0;
      } else {
        const min = padding + 3 + state.halfWidth + target.radius;
        const max = padding + state.width - 3 - state.halfWidth - target.radius;
        drops.forEach((drop, index) => {
          const leading = index === state.lead;
          const damping = leading ? 25 : 13;
          const spring = leading ? 210 : 72;
          const step = !leading && now < state.lagUntil ? dt * .08 : dt;
          drop.velocity += (spring * (target.x - drop.x) - damping * drop.velocity) * step;
          drop.x += drop.velocity * dt;
          if (drop.x < min || drop.x > max) {
            state.scaleVelocity -= Math.min(Math.abs(drop.velocity), 900) * .0016;
            drop.x = Math.max(min, Math.min(max, drop.x));
            drop.velocity *= -.25;
          }
        });
        const leader = drops[state.lead];
        const trailer = drops[1 - state.lead];
        const scaleTarget = 1 - .2 * Math.min(Math.abs(leader.velocity) / 1500, 1);
        state.scaleVelocity += (280 * (scaleTarget - state.scale) - 9 * state.scaleVelocity) * dt;
        state.scale += state.scaleVelocity * dt;

        const distance = Math.abs(leader.x - trailer.x);
        const radius = target.radius * (1 - .3 * Math.min(distance / (2 * (target.halfWidth + target.radius)), 1));
        if (state.moving && !state.split && distance - 2 * target.halfWidth - 2 * radius > -6) {
          state.split = true;
          state.droplets = [.3, .5, .72].map((fraction, index) => ({
            x: trailer.x + (leader.x - trailer.x) * fraction + (Math.random() - .5) * 6,
            y: target.y + (Math.random() - .5) * 10,
            vx: (trailer.velocity + leader.velocity) * .45,
            vy: (Math.random() - .5) * 60,
            radius: 5 + Math.random() * 3 - index * .5,
            spring: 70 + Math.random() * 90,
          }));
        }
        for (const drop of state.droplets) {
          drop.vx += (drop.spring * (target.x - drop.x) - 9 * drop.vx) * dt;
          drop.vy += (90 * (target.y - drop.y) - 7 * drop.vy) * dt;
          drop.x = Math.max(padding + 8 + drop.radius, Math.min(padding + state.width - 8 - drop.radius, drop.x + drop.vx * dt));
          drop.y = Math.max(target.y - target.radius + drop.radius, Math.min(target.y + target.radius - drop.radius, drop.y + drop.vy * dt));
          if (Math.abs(target.x - drop.x) < target.halfWidth + target.radius * .5) drop.radius -= dt * 26;
        }
        state.droplets = state.droplets.filter((drop) => drop.radius > .6);
        const settled = drops.every(({ x, velocity }) => Math.abs(target.x - x) <= .3 && Math.abs(velocity) <= 3)
          && Math.abs(state.scale - 1) <= .002 && Math.abs(state.scaleVelocity) <= .02 && !state.droplets.length;
        if (state.moving && settled) {
          state.moving = false;
          ripple(target.x, target.y, state.split ? 1.2 : .7);
        }
        state.waves.forEach((wave) => { wave.age += dt; });
        state.waves = state.waves.filter(({ age }) => age < 2.4);
        pointer.strength += (Number(pointer.inside) - pointer.strength) * Math.min(1, dt * 7);
      }

      if (renderer) {
        renderer.draw(state);
      } else {
        const left = Math.min(drops[0].x, drops[1].x) - state.halfWidth - target.radius - padding;
        fallback.current.style.width = `${Math.abs(drops[0].x - drops[1].x) + 2 * (state.halfWidth + target.radius)}px`;
        fallback.current.style.transform = `translateX(${left}px) scaleY(${state.scale})`;
      }
      const rippleActive = renderer && (state.waves.length || Math.abs(Number(pointer.inside) - pointer.strength) > .02);
      if (!state.reduced && (state.moving || rippleActive)) start();
      else lastTime = 0;
    }

    function start() {
      if (frame || !visible || document.hidden || !state.target) return;
      frame = requestAnimationFrame(tick);
    }

    function measure() {
      const link = links.current[activeIndex.current];
      if (!link) {
        state.target = null;
        return;
      }
      const radius = link.offsetHeight / 2;
      const x = padding + link.offsetLeft + link.offsetWidth / 2;
      const width = element.offsetWidth;
      const height = element.offsetHeight;
      const dpr = renderPixelRatio(width + 2 * padding, height + 2 * padding, limited ? 1 : 1.5, 300000);
      const halfWidth = Math.max(0, link.offsetWidth / 2 - radius);

      if (!state.target || width !== state.width) {
        state.drops.forEach((drop) => Object.assign(drop, { x, velocity: 0 }));
        state.halfWidth = halfWidth;
        state.droplets = [];
      } else if (Math.abs(x - state.target.x) > .5) {
        state.lead = Math.abs(x - state.drops[0].x) <= Math.abs(x - state.drops[1].x) ? 0 : 1;
        state.lagUntil = performance.now() + 70;
        state.moving = true;
        state.split = false;
      }
      Object.assign(state, {
        target: { x, y: padding + link.offsetTop + radius, radius, halfWidth },
        width, height, dpr,
      });
      const surfaceWidth = width + padding * 2;
      const surfaceHeight = height + padding * 2;
      if (surface.width !== Math.round(surfaceWidth * dpr) || surface.height !== Math.round(surfaceHeight * dpr)) {
        surface.width = Math.round(surfaceWidth * dpr);
        surface.height = Math.round(surfaceHeight * dpr);
        surface.style.width = `${surfaceWidth}px`;
        surface.style.height = `${surfaceHeight}px`;
      }
      start();
    }

    function coordinates(event) {
      const bounds = element.getBoundingClientRect();
      return [event.clientX - bounds.left + padding, event.clientY - bounds.top + padding];
    }

    const move = (event) => {
      if (event.pointerType !== 'mouse') return;
      const [x, y] = coordinates(event);
      Object.assign(state.pointer, { x, y, inside: true });
      start();
    };
    const leave = () => {
      state.pointer.inside = false;
      start();
    };
    const press = (event) => ripple(...coordinates(event), .8);
    const lost = () => {
      renderer = null;
      element.dataset.gl = 'off';
      start();
    };
    element.dataset.gl = renderer ? 'on' : 'off';
    element.dataset.refract = !limited && /Chrome\/|Chromium\/|Edg\//.test(navigator.userAgent)
      && CSS.supports('backdrop-filter', 'url(#nimbus-refract)') ? 'on' : 'off';
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerleave', leave);
    element.addEventListener('pointerdown', press);
    surface.addEventListener('webglcontextlost', lost);
    document.addEventListener('visibilitychange', start);
    motion.addEventListener('change', start);

    const resize = new ResizeObserver(measure);
    resize.observe(element);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    intersection.observe(element);
    effect.current = { measure };
    measure();

    return () => {
      effect.current = null;
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerleave', leave);
      element.removeEventListener('pointerdown', press);
      surface.removeEventListener('webglcontextlost', lost);
      document.removeEventListener('visibilitychange', start);
      motion.removeEventListener('change', start);
      renderer?.dispose();
    };
  }, []);

  function handleArrowKey(event) {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    const index = links.current.indexOf(event.target);
    if (index < 0) return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const link = links.current[(index + step + items.length) % items.length];
    link.focus();
    link.click();
  }

  return (
    <nav ref={nav} className="nimbus-nav" data-tone="dark" data-active={active >= 0} aria-label="Main" onKeyDown={handleArrowKey}>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id="nimbus-refract" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.02" numOctaves="2" seed="7" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
          <feDisplacementMap in="SourceGraphic" in2="soft" scale="60" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <span className="nimbus-glass" aria-hidden="true" />
      <canvas ref={canvas} className="nimbus-water" aria-hidden="true" />
      <span ref={fallback} className="nimbus-drop" aria-hidden="true" />
      {items.map(({ name, href, icon: Icon, fx = 'pop', onIntent }, index) => (
        <Link
          key={name}
          ref={(node) => { links.current[index] = node; }}
          to={href}
          className="nimbus-item"
          aria-label={name}
          aria-current={active === index ? 'page' : undefined}
          onPointerEnter={onIntent}
          onFocus={onIntent}
          onClick={(event) => {
            if (event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
            setClicked(({ sequence }) => ({ index, sequence: sequence + 1 }));
            onSelect(event, items[index]);
          }}
        >
          <span className="nv-ico" data-fx={clicked.index === index ? fx : undefined} key={clicked.index === index ? clicked.sequence : 0}>
            <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <span className="nimbus-label">{name}</span>
        </Link>
      ))}
    </nav>
  );
}
