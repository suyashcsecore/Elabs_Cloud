import { useEffect, useRef } from 'react';
import { WebGLRenderer } from 'three';
import { createAsteroidScene } from './createAsteroidScene';
import { createFrameBudget, hasLimitedGraphicsBudget, renderPixelRatio } from '../lib/render-budget';

export default function EventsShaderBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas.closest('section');
    if (!section) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const limited = hasLimitedGraphicsBudget();
    const shouldDraw = createFrameBudget(limited ? 30 : 60);
    let renderer;
    let scene;
    let frame = 0;
    let visible = false;
    let unavailable = false;
    let contextLost = false;
    let elapsed = 0;
    let previousTime = null;
    const cameraInput = { x: 0, y: 0, scroll: 0 };
    let pointer = null;
    let lastMove = -Infinity;
    let scrollTarget = 0;
    let scrollDirty = true;

    function move(event) {
      if (event.pointerType !== 'mouse' || motion.matches) return;
      const rect = canvas.getBoundingClientRect();
      const normalize = (position, size) => Math.max(-1, Math.min(1, (position / Math.max(size, 1)) * 2 - 1));
      pointer = {
        x: normalize(event.clientX - rect.left, rect.width),
        y: -normalize(event.clientY - rect.top, rect.height),
      };
      lastMove = performance.now();
    }

    function leave() {
      pointer = null;
    }

    function markScroll() {
      scrollDirty = true;
    }

    function resize() {
      if (!scene || contextLost) return;
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return;
      const scale = renderPixelRatio(clientWidth, clientHeight, limited ? 1 : 1.5, limited ? 450000 : 1000000);
      scene.resize(Math.round(clientWidth * scale), Math.round(clientHeight * scale), scale);
      markScroll();
    }

    function render(now) {
      frame = 0;
      if (contextLost || !visible || document.hidden) return;
      if (!motion.matches && !shouldDraw(now)) {
        frame = requestAnimationFrame(render);
        return;
      }
      if (!scene) {
        try {
          renderer ||= new WebGLRenderer({ canvas, antialias: false, alpha: false });
          scene = createAsteroidScene(renderer);
          resize();
        } catch {
          renderer?.dispose();
          renderer = undefined;
          unavailable = true;
          return;
        }
      }
      const dt = previousTime === null ? 0 : Math.min((now - previousTime) / 1000, .05);
      previousTime = now;
      if (!motion.matches) {
        elapsed += dt;
        if (scrollDirty) {
          const rect = section.getBoundingClientRect();
          scrollTarget = Math.max(-1, Math.min(1, (window.innerHeight - 2 * rect.top - rect.height) / (window.innerHeight + rect.height)));
          scrollDirty = false;
        }
        const hover = now - lastMove <= 4000 ? pointer : null;
        const targetX = hover?.x ?? (.35 * Math.sin(elapsed * .11) + .12 * Math.sin(elapsed * .27 + 1.7));
        const targetY = hover?.y ?? (.25 * Math.sin(elapsed * .15 + .6));
        const ease = 1 - Math.exp(-dt * 1.8);
        cameraInput.x += (targetX - cameraInput.x) * ease;
        cameraInput.y += (targetY - cameraInput.y) * ease;
        cameraInput.scroll += (scrollTarget - cameraInput.scroll) * (1 - Math.exp(-dt * 3));
      }
      scene.draw(elapsed, motion.matches ? undefined : cameraInput);
      if (!motion.matches) frame = requestAnimationFrame(render);
    }

    function sync() {
      cancelAnimationFrame(frame);
      frame = 0;
      previousTime = null;
      markScroll();
      if (visible && !document.hidden && !unavailable && !contextLost) frame = requestAnimationFrame(render);
    }

    function onContextLost(event) {
      event.preventDefault();
      contextLost = true;
      sync();
    }

    function onContextRestored() {
      scene?.dispose();
      scene = undefined;
      contextLost = false;
      sync();
    }

    const sizeObserver = new ResizeObserver(() => {
      resize();
      sync();
    });
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    sizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    section.addEventListener('pointermove', move);
    section.addEventListener('pointerleave', leave);
    window.addEventListener('scroll', markScroll, { passive: true });
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    return () => {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', markScroll);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      scene?.dispose();
      renderer?.dispose();
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      <canvas ref={canvasRef} className="sticky top-0 block h-[min(100%,100dvh)] w-full" />
    </div>
  );
}
