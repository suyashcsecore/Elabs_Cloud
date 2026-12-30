import { useEffect, useRef } from 'react';
import prismaVideo from '../assets/prisma-hero.mp4';

export default function PrismaHeroBackground({ children, className }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true;

    function syncPlayback() {
      if (!visible || document.hidden || reducedMotion.matches) {
        video.pause();
        return;
      }
      video.play().catch(() => {});
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(video);
    reducedMotion.addEventListener('change', syncPlayback);
    document.addEventListener('visibilitychange', syncPlayback);
    syncPlayback();

    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener('change', syncPlayback);
      document.removeEventListener('visibilitychange', syncPlayback);
      video.pause();
    };
  }, []);

  return (
    <div className="relative isolate bg-black">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="sticky top-0 h-svh overflow-hidden">
          <video ref={videoRef} src={prismaVideo} loop muted playsInline preload="metadata"
            className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-linear-to-b from-black/30 via-transparent to-black/60" />
        </div>
      </div>
      <div className={className}>{children}</div>
    </div>
  );
}
