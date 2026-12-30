import { useEffect, useRef } from 'react';
import { createFrameBudget, hasLimitedGraphicsBudget, renderPixelRatio } from '../lib/render-budget';

const vertexSource = `#version 300 es
void main() {
  vec2 position = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(position * 2.0 - 1.0, 0.0, 1.0);
}`;

export default function ShaderCanvas({ fragmentSource, className, style, maxPixelRatio = 1.25 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
    if (!gl) return;

    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);
    const resolution = gl.getUniformLocation(program, 'resolution');
    const time = gl.getUniformLocation(program, 'time');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const limited = hasLimitedGraphicsBudget();
    const shouldDraw = createFrameBudget(limited ? 30 : 60);
    let visible = false;
    let frame;
    let elapsed = 0;
    let lastFrame;

    function draw() {
      gl.uniform1f(time, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function resize() {
      const scale = renderPixelRatio(canvas.clientWidth, canvas.clientHeight, limited ? 1 : maxPixelRatio, limited ? 480000 : 1250000);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolution, canvas.width, canvas.height);
      draw();
    }

    function tick(now) {
      frame = requestAnimationFrame(tick);
      if (!shouldDraw(now)) return;
      if (lastFrame !== undefined) elapsed += Math.min(now - lastFrame, 50) / 1000;
      lastFrame = now;
      draw();
    }

    function sync() {
      cancelAnimationFrame(frame);
      lastFrame = undefined;
      if (visible && !document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(tick);
    }

    const sizes = new ResizeObserver(resize);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    resize();
    sizes.observe(canvas);
    visibility.observe(canvas);
    reducedMotion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      visibility.disconnect();
      reducedMotion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      gl.deleteProgram(program);
    };
  }, [fragmentSource, maxPixelRatio]);

  return <canvas ref={canvasRef} className={className} style={style} />;
}
