import { useEffect, useRef } from 'react';
import { createFrameBudget } from '../lib/render-budget';

const palette = ['#FFFFFF', '#FFFFAA', '#AAAAFF', '#FFAAAA', '#AAFFAA', '#FFAAFF', '#AAFFFF'];
const pixel = 5;
const fps = 16;
const texture = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAIElEQVR42mIUEhJiwAbevXuHVZyJgUQwqmEUDB0AEGAADd8DEPTX6ksAAAAASUVORK5CYII=';

export default function PixelStarsBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const frameDue = createFrameBudget(fps);
    let stars = [];
    let meteors = [];
    let frame = 0;
    let spawnTimer;
    let updateTimer;
    let visible = false;

    function star() {
      return {
        x: Math.floor(Math.random() * canvas.width / pixel) * pixel,
        y: Math.floor(Math.random() * canvas.height / pixel) * pixel,
        color: palette[Math.floor(Math.random() * palette.length)],
        opacity: .5 + Math.random() * .5,
        period: 2 + Math.random() * 2,
        twinkles: Math.random() < .7,
        phase: 0,
      };
    }

    function draw(animate) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      for (const item of stars) {
        const dim = item.twinkles && Math.floor(item.phase * 2 / item.period) % 4 % 3 !== 0;
        context.globalAlpha = item.opacity * (dim ? .3 : 1);
        context.fillStyle = item.color;
        context.fillRect(item.x, item.y, pixel, pixel);
        if (animate) item.phase += 1 / fps;
      }
      context.globalAlpha = 1;
      if (!animate) return;
      for (const item of meteors) {
        const { speed, angle } = item;
        item.distance += speed;
        if (item.distance % 8 < speed) item.trail.push({ x: item.x, y: item.y, opacity: 1 });
        item.x += speed * Math.cos(angle);
        item.y += speed * Math.sin(angle);
        item.trail = item.trail.filter((dot) => (dot.opacity -= .1) > 0);
        for (const dot of item.trail) {
          context.save();
          context.translate(dot.x, dot.y);
          context.rotate(angle);
          context.fillStyle = `rgba(180, 242, 255, ${dot.opacity})`;
          context.fillRect(0, 0, 2, 2);
          context.restore();
        }
        context.save();
        context.translate(item.x, item.y);
        context.rotate(angle);
        context.fillStyle = '#fff';
        context.fillRect(0, 0, 6, 2);
        context.fillRect(2, 2, 6, 2);
        context.restore();
      }
      meteors = meteors.filter(({ x, y }) => x >= -30 && x <= canvas.width + 30 && y <= canvas.height + 30);
    }

    function tick(now) {
      if (frameDue(now)) draw(true);
      frame = requestAnimationFrame(tick);
    }

    function spawn() {
      meteors.push({ x: Math.random() * canvas.width, y: 0, angle: Math.PI * (.25 + Math.random() * .5), speed: 8 + Math.random() * 5, distance: 0, trail: [] });
      spawnTimer = setTimeout(spawn, 2000 + Math.random() * 4000);
    }

    function stop() {
      cancelAnimationFrame(frame);
      clearTimeout(spawnTimer);
      clearInterval(updateTimer);
    }

    function sync() {
      stop();
      if (!visible || document.hidden || motion.matches) {
        draw(false);
        return;
      }
      spawn();
      updateTimer = setInterval(() => {
        if (!stars.length) return;
        for (let i = 0; i < Math.max(1, Math.floor(stars.length * .15)); i++) {
          stars[Math.floor(Math.random() * stars.length)] = star();
        }
      }, 5000);
      frame = requestAnimationFrame(tick);
    }

    const resize = new ResizeObserver(() => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      stars = Array.from({ length: Math.floor(canvas.width * canvas.height * .00004) }, star);
      draw(false);
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    resize.observe(canvas);
    intersection.observe(canvas);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      stop();
      resize.disconnect();
      intersection.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      <div className="sticky top-0 h-svh bg-black" style={{ backgroundImage: `url(${texture})`, backgroundSize: '10px' }}>
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </div>
  );
}
