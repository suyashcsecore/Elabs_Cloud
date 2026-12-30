import { useEffect, useRef } from 'react';
import blackHole from '../assets/space/black-hole.png';
import './hero-space.css';
import { createFrameBudget, hasLimitedGraphicsBudget, renderPixelRatio } from '../lib/render-budget';

const particleCount = 1200;

export default function HeroSpaceBackground({ children }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const limited = hasLimitedGraphicsBudget();
    const shouldDraw = createFrameBudget(30);
    const particles = Array.from({ length: limited ? 700 : particleCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: 0.4 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 1.1,
    }));
    let frame = 0;
    let visible = false;
    let width = 0;
    let height = 0;

    function draw(time) {
      context.clearRect(0, 0, width, height);
      context.fillStyle = '#ffffff';
      for (const particle of particles) {
        const drift = (particle.y + time * particle.speed * 0.048) % 1;
        const twinkle = (1 + Math.sin(particle.phase + time * particle.speed * 3)) / 2;
        context.globalAlpha = (0.18 + 0.7 * twinkle) * Math.sin(drift * Math.PI);
        context.beginPath();
        context.arc(particle.x * width, drift * height, particle.radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    }

    function tick(now) {
      if (shouldDraw(now)) draw(now / 1000);
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      draw(0);
      if (visible && !motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
    }

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = renderPixelRatio(width, height, limited ? 1 : 1.5, limited ? 550000 : 1250000);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      sync();
    }

    const resizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    resizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <>
      <div className="sparkles-planets" aria-hidden="true">
        <span className="planet planet-rocky" />
        <span className="planet planet-ringed" />
        <img
          className="black-hole"
          src={blackHole}
          alt=""
          decoding="async"
        />
      </div>
      <div className="shooting-stars" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        {Array.from({ length: 24 }, (_, index) => (
          <span
            key={index}
            style={{
              '--x': `${3 + ((index * 29) % 78)}%`,
              '--y': `${5 + ((index * 31) % 76)}%`,
              '--cycle': `${6 + (index % 6) * 0.6}s`,
              '--delay': `${-index * 0.87}s`,
            }}
          />
        ))}
      </div>
      <div className="shining-stars" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        {Array.from({ length: 140 }, (_, index) => (
          <span
            className="small-star"
            key={index}
            style={{
              '--x': `${4 + ((index * 67.37) % 92)}%`,
              '--y': `${5 + ((index * 41.73) % 88)}%`,
              '--size': `${2 + (index % 5) * 0.65}px`,
              '--cycle': `${3 + (index % 8) * 0.53}s`,
              '--delay': `${-(index % 11) * 0.37}s`,
            }}
          />
        ))}
      </div>
      <div className="elabs-space-content">
        {children}
        <div className="sparkles-field" aria-hidden="true">
          <canvas ref={canvasRef} />
        </div>
      </div>
    </>
  );
}
