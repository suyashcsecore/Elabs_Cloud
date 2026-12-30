import { useEffect, useRef } from 'react';
import { Search } from 'lucide-react';
import { createFrameBudget } from '../lib/render-budget';
import './event-search.css';

const palette = [[40, 240, 165], [45, 228, 255], [72, 132, 255], [168, 88, 255], [255, 62, 188], [255, 74, 72], [255, 168, 46]];
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export default function EventSearch({ value, onChange }) {
  const fieldRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const field = fieldRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const shouldDraw = createFrameBudget(30);
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = false;
    const pointer = { active: false, x: 0, y: 0, smoothX: 0, smoothY: 0, strength: 0 };

    // The reference's colored, ordered-dither wave scaled to the bottom of the field.
    function paint(time) {
      pointer.strength += ((pointer.active && !reducedMotion.matches ? 1 : 0) - pointer.strength) * .14;
      pointer.smoothX += (pointer.x - pointer.smoothX) * .23;
      pointer.smoothY += (pointer.y - pointer.smoothY) * .23;
      ctx.clearRect(0, 0, width, height);
      for (let col = 0; col * 3 < width; col++) {
        const x = col * 3 + 1;
        const position = x / width;
        const envelope = Math.sin(Math.PI * position) ** 1.1;
        const ripple = .5 + .25 * Math.sin(position * 6.2 - time * 2.1)
          + .16 * Math.sin(position * 10.8 + time * 3 + 1.3)
          + .09 * Math.sin(position * 17.4 - time * 4.2 + 2.5);
        const reach = Math.exp(-((x - pointer.smoothX) ** 2) / (2 * 24 ** 2));
        const lift = reach * pointer.strength * (12 + (height - pointer.smoothY) * .43);
        const waveHeight = Math.min(height - 3, envelope * (4 + 14 * ripple) + lift);
        const hue = ((position * .92 - time * .16 + lift / height * .18) % 1 + 1) % 1 * palette.length;
        const start = Math.floor(hue);
        const rgb = palette[start].map((channel, index) =>
          Math.round(channel + (palette[(start + 1) % palette.length][index] - channel) * (hue - start)));

        for (let row = 0; row * 3 < waveHeight; row++) {
          const strength = (1 - row * 3 / waveHeight) ** 1.12;
          if (strength > (bayer[(row % 4) * 4 + col % 4] + .5) / 16) {
            const glow = reach * pointer.strength;
            const y = height - 2 - row * 3;
            if (glow > .12) {
              ctx.fillStyle = `rgb(${rgb.join(' ')} / ${strength * glow * .15})`;
              ctx.fillRect(x - 1, y - 1, 4, 4);
            }
            ctx.fillStyle = `rgb(${rgb.join(' ')} / ${strength * (.78 + glow * .22)})`;
            ctx.fillRect(x, y, 2, 2);
          }
        }
      }
    }

    function tick(time) {
      if (shouldDraw(time)) paint(time / 1000);
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(tick);
      else {
        pointer.strength = 0;
        paint(0);
      }
    }

    function movePointer(event) {
      if (event.pointerType === 'touch') return;
      const bounds = field.getBoundingClientRect();
      pointer.x = event.clientX - bounds.left;
      pointer.y = event.clientY - bounds.top;
      if (!pointer.active) {
        pointer.smoothX = pointer.x;
        pointer.smoothY = pointer.y;
      }
      pointer.active = true;
    }

    function leavePointer() {
      pointer.active = false;
    }

    const resize = new ResizeObserver(() => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      paint(0);
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    resize.observe(canvas);
    observer.observe(canvas);
    field.addEventListener('pointerenter', movePointer);
    field.addEventListener('pointermove', movePointer);
    field.addEventListener('pointerleave', leavePointer);
    reducedMotion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      field.removeEventListener('pointerenter', movePointer);
      field.removeEventListener('pointermove', movePointer);
      field.removeEventListener('pointerleave', leavePointer);
      reducedMotion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <label ref={fieldRef} className="event-search">
      <canvas ref={canvasRef} className="event-search__wave" aria-hidden="true" />
      <Search size={15} aria-hidden="true" />
      <input
        type="search"
        aria-label="Search events by title or topic"
        placeholder="Search by title or topic..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
