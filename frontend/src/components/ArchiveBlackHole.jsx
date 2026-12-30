import { useEffect, useRef } from 'react';
import fallbackImage from '../assets/space/black-hole.png';

export default function ArchiveBlackHole() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas.ownerDocument.defaultView.navigator.gpu) {
      canvas.dataset.ready = 'false';
      return;
    }
    let disposed = false;
    let renderer;
    async function initialize() {
      try {
        const { mountOptimizedBlackHole } = await import('./optimized-black-hole-runtime');
        if (disposed) return;
        renderer = mountOptimizedBlackHole({ canvas });
        await renderer.ready;
        if (!disposed) canvas.dataset.ready = 'true';
      } catch (error) {
        if (!disposed) {
          canvas.dataset.ready = 'false';
          console.warn('Archive black hole could not initialize:', error);
        }
      }
    }
    void initialize();
    return () => {
      disposed = true;
      renderer?.dispose();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, zIndex: -1, pointerEvents: 'none', background: '#000' }}
    >
      <div style={{
        position: 'sticky', top: 0, height: '100svh',
        background: `#000 url("${fallbackImage}") right center / min(100%, 1100px) auto no-repeat`,
      }}>
        <canvas ref={canvasRef} className="archive-black-hole-canvas" />
      </div>
    </div>
  );
}
