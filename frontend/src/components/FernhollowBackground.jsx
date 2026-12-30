import { useEffect, useRef } from 'react';
import { FernhollowScene } from './fernhollow-scene';

export default function FernhollowBackground() {
  const canvasHost = useRef(null);

  useEffect(() => {
    const host = canvasHost.current;
    let scene;
    try {
      scene = new FernhollowScene(host, () => {
        host.dataset.scene = 'ready';
      }, () => {}, (lost) => {
        host.dataset.scene = lost ? 'paused' : 'ready';
      });
    } catch (error) {
      host.replaceChildren();
      host.dataset.scene = 'unavailable';
      console.warn('Fernhollow background could not initialize:', error);
      return;
    }

    const resize = new ResizeObserver(scene.handleResize);
    const visibility = new IntersectionObserver(([entry]) => {
      scene.visible = entry.isIntersecting;
    });
    resize.observe(host);
    visibility.observe(host);
    return () => {
      resize.disconnect();
      visibility.disconnect();
      scene.dispose();
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 bg-[#030408]" aria-hidden="true">
      <div
        ref={canvasHost}
        className="sticky top-0 h-svh w-full overflow-hidden [&>canvas]:block [&>canvas]:h-full! [&>canvas]:w-full!"
      />
    </div>
  );
}
