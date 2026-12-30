import { useEffect, useRef } from 'react';
import * as shader from './asciiFieldShaders';
import { createFrameBudget, hasLimitedGraphicsBudget, renderPixelRatio } from '../lib/render-budget';

const glyphs = ' .:-+x*#%@';
const colors = [[41, 66, 255], [140, 92, 255], [219, 209, 255]];
const cell = 10;

function createField(canvas, limited) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false });
  if (!gl || gl.isContextLost() || !gl.getExtension('EXT_color_buffer_float')) return null;

  const shaders = [];
  const programs = [];
  const targets = [];

  function compile(type, source) {
    const item = gl.createShader(type);
    shaders.push(item);
    gl.shaderSource(item, source);
    gl.compileShader(item);
    return gl.getShaderParameter(item, gl.COMPILE_STATUS) ? item : null;
  }

  const vertex = compile(gl.VERTEX_SHADER, shader.vertex);
  function program(source) {
    const fragment = compile(gl.FRAGMENT_SHADER, source);
    if (!vertex || !fragment) return null;
    const id = gl.createProgram();
    programs.push(id);
    gl.attachShader(id, vertex);
    gl.attachShader(id, fragment);
    gl.bindAttribLocation(id, 0, 'aPos');
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS)) return null;
    const uniform = {};
    for (let index = 0; index < gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS); index++) {
      const { name } = gl.getActiveUniform(id, index);
      uniform[name] = gl.getUniformLocation(id, name);
    }
    return { id, uniform };
  }

  const copy = program(shader.copy);
  const blur = program(shader.blur);
  const paint = program(shader.paint);
  const text = program(shader.text);
  if (!copy || !blur || !paint || !text) {
    programs.forEach((id) => gl.deleteProgram(id));
    shaders.forEach((item) => gl.deleteShader(item));
    return null;
  }

  const vertexArray = gl.createVertexArray();
  gl.bindVertexArray(vertexArray);
  const vertices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(text.id);
  gl.uniform1f(text.uniform.uCount, glyphs.length);
  colors.forEach((color, index) => gl.uniform3fv(text.uniform[`uC${index}`], color.map((channel) => channel / 255)));

  const atlas = gl.createTexture();
  const glyphCanvas = document.createElement('canvas');
  const context = glyphCanvas.getContext('2d');
  function bind(texture, unit) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    return unit;
  }

  function textureSettings() {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  function clearTargets() {
    for (const { texture, framebuffer } of targets.splice(0)) {
      gl.deleteTexture(texture);
      gl.deleteFramebuffer(framebuffer);
    }
  }

  function makeTarget(width, height) {
    const texture = gl.createTexture();
    bind(texture, 0);
    textureSettings();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, width, height);
    gl.clearColor(.5, .5, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const target = { texture, framebuffer, width, height };
    targets.push(target);
    return target;
  }

  function draw(target) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    gl.viewport(0, 0, target.width, target.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  let width = 1;
  let height = 1;
  let current;
  let previous;
  let low;
  let scratch;
  let lastPosition = null;
  let lastMode = '';
  let stillTime = 0;
  let velocityX = 0;
  let velocityY = 0;

  return {
    resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      const dpr = renderPixelRatio(width, height, limited ? 1 : 1.5, limited ? 650000 : 1400000);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.useProgram(text.id);
      gl.uniform2f(text.uniform.uRes, canvas.width, canvas.height);
      gl.uniform2f(text.uniform.uCell, cell * dpr, cell * 1.6 * dpr);

      const glyphWidth = Math.round(cell * dpr * 2);
      const glyphHeight = Math.round(cell * 1.6 * dpr * 2);
      glyphCanvas.width = glyphWidth * glyphs.length;
      glyphCanvas.height = glyphHeight;
      context.fillStyle = '#fff';
      context.font = `500 ${glyphHeight * .62}px ui-monospace, monospace`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      [...glyphs].forEach((glyph, index) => context.fillText(glyph, glyphWidth * (index + .5), glyphHeight * .5));
      bind(atlas, 0);
      textureSettings();
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, glyphCanvas);
      clearTargets();
      current = makeTarget(Math.max(16, Math.round(width / 4)), Math.max(16, Math.round(height / 4)));
      previous = makeTarget(current.width, current.height);
      low = makeTarget(Math.max(8, Math.round(width / 8)), Math.max(8, Math.round(height / 8)));
      scratch = makeTarget(low.width, low.height);
      lastPosition = null;
      velocityX = 0;
      velocityY = 0;
    },
    render(time, dt, pointer) {
      if (!current) return;
      let mode = 'pointer';
      let x = pointer.x;
      let y = pointer.y;
      let minRadius = 0;
      if (!pointer.active && time < 2.4) {
        mode = 'sweep';
        const progress = time / 2.4;
        x = width * (-.1 + 1.2 * (1 - (1 - progress) ** 2));
        y = height * (.42 + .1 * Math.sin(progress * Math.PI * 2));
        minRadius = 40;
      } else if (!pointer.active) {
        mode = 'wander';
        const phase = time * 2.2;
        x = width * (.5 + .42 * Math.sin(phase * .21) * Math.cos(phase * .07));
        y = height * (.5 + .34 * Math.sin(phase * .29 + 1.3));
        minRadius = 34;
      }
      if (mode !== lastMode) lastPosition = null;
      lastMode = mode;
      const position = [x / width * current.width, (1 - y / height) * current.height];
      const speed = lastPosition
        ? Math.hypot((position[0] - lastPosition[0]) * width / current.width, (position[1] - lastPosition[1]) * height / current.height)
        : 0;
      stillTime = speed > .5 ? 0 : stillTime + dt;
      position.push(Math.max(70 * Math.min(speed / 90, 1), minRadius) / height * current.height, 1);
      const from = lastPosition ?? position;
      const decay = .8 ** (dt * 60);
      velocityX = velocityX * decay + (position[0] - from[0]) * dt * .8;
      velocityY = velocityY * decay + (position[1] - from[1]) * dt * .8;
      lastPosition = position;

      [current, previous] = [previous, current];
      gl.disable(gl.BLEND);
      gl.useProgram(paint.id);
      gl.uniform1i(paint.uniform.uPrev, bind(previous.texture, 0));
      gl.uniform1i(paint.uniform.uLow, bind(low.texture, 1));
      gl.uniform2f(paint.uniform.uTexel, 1 / current.width, 1 / current.height);
      gl.uniform4fv(paint.uniform.uFrom, from);
      gl.uniform4fv(paint.uniform.uTo, position);
      gl.uniform1f(paint.uniform.uPush, 22);
      const fade = Math.min(1, Math.max(0, (stillTime - .25) * 2));
      const rate = dt * 60;
      const weight = mode === 'pointer' ? rate : rate / 3;
      gl.uniform3f(paint.uniform.uFade, (.96 - fade * .06) ** rate, (.92 - fade * .1) ** weight, (.75 - fade * .1) ** weight);
      gl.uniform2f(paint.uniform.uVel, velocityX, velocityY);
      draw(current);

      gl.useProgram(copy.id);
      gl.uniform1i(copy.uniform.uTexture, bind(current.texture, 0));
      draw(low);
      gl.useProgram(blur.id);
      for (let pass = 0; pass < 2; pass++) {
        gl.uniform1i(blur.uniform.uTexture, bind(low.texture, 0));
        gl.uniform2f(blur.uniform.uDelta, 1 / low.width, 0);
        draw(scratch);
        gl.uniform1i(blur.uniform.uTexture, bind(scratch.texture, 0));
        gl.uniform2f(blur.uniform.uDelta, 0, 1 / low.height);
        draw(low);
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.useProgram(text.id);
      gl.uniform1f(text.uniform.uTime, time);
      gl.uniform1i(text.uniform.uPaint, bind(current.texture, 0));
      gl.uniform1i(text.uniform.uLow, bind(low.texture, 1));
      gl.uniform1i(text.uniform.uAtlas, bind(atlas, 2));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      clearTargets();
      gl.deleteTexture(atlas);
      gl.deleteBuffer(vertices);
      gl.deleteVertexArray(vertexArray);
      programs.forEach((id) => gl.deleteProgram(id));
      shaders.forEach((item) => gl.deleteShader(item));
    },
  };
}

export default function AsciiFieldBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas.parentElement;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const limited = hasLimitedGraphicsBudget();
    const shouldDraw = createFrameBudget(limited ? 30 : 60);
    let field;
    let unavailable = false;
    let visible = false;
    let frame = 0;
    let elapsed = 0;
    let previous = 0;
    let movedAt = -Infinity;
    const pointer = { x: 0, y: 0, active: false };

    function tick(now) {
      frame = 0;
      if (!shouldDraw(now)) {
        frame = requestAnimationFrame(tick);
        return;
      }
      if (!field) {
        field = createField(canvas, limited);
        if (!field) { unavailable = true; return; }
        field.resize();
      }
      const dt = previous ? Math.min(.05, (now - previous) / 1000) : 1 / 60;
      previous = now;
      elapsed += dt;
      field.render(elapsed, dt, { ...pointer, active: pointer.active && now - movedAt < 1800 });
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
      if (visible && !document.hidden && !motion.matches && !unavailable) frame = requestAnimationFrame(tick);
    }

    function move(event) {
      if (event.pointerType !== 'mouse') return;
      const bounds = canvas.getBoundingClientRect();
      pointer.x = event.clientX - bounds.left;
      pointer.y = event.clientY - bounds.top;
      pointer.active = true;
      movedAt = performance.now();
    }

    function leave() {
      pointer.active = false;
    }

    const resize = new ResizeObserver(() => field?.resize());
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    resize.observe(canvas);
    intersection.observe(canvas);
    host.addEventListener('pointermove', move, { passive: true });
    host.addEventListener('pointerleave', leave);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      field?.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 block h-full w-full motion-reduce:invisible" />;
}
