import { useLayoutEffect, useRef } from 'react';

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export default function SpotlightPopup({ children }) {
  const hostRef = useRef(null);
  const cardRef = useRef(null);

  useLayoutEffect(() => {
    const host = hostRef.current;
    const card = cardRef.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const spring = 150;
    const damping = 2 * Math.sqrt(spring) * (1 - .5 * .62);
    let bounds;
    let progress = 0;
    let velocity = 0;
    let leanX = 0;
    let leanY = 0;
    let pointer;
    let frame = 0;
    let last = 0;
    let visible = false;

    function measure() {
      // The host and its single card share the same untransformed layout box.
      const rect = host.getBoundingClientRect();
      bounds = { top: rect.top + window.scrollY, left: rect.left + window.scrollX, width: rect.width, height: rect.height };
      host.style.perspective = `${Math.max(900, rect.width * 1.2)}px`;
    }

    function tick(now) {
      frame = 0;
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      const viewport = window.innerHeight;
      const top = bounds.top - window.scrollY;
      const left = bounds.left - window.scrollX;
      const raw = (viewport - top - bounds.height * .3) / (viewport * .5);
      const resting = motion.matches || card.contains(document.activeElement);
      const target = resting ? 1 : clamp(raw * 1.32 - .16);

      if (resting) {
        progress = 1;
        velocity = leanX = leanY = 0;
      } else {
        const steps = Math.max(1, Math.ceil(dt / .008));
        const step = dt / steps;
        for (let index = 0; index < steps; index++) {
          velocity += (spring * (target - progress) - damping * velocity) * step;
          progress += velocity * step;
        }
      }

      const rise = clamp(progress, -.1, 1.2);
      const over = !resting && pointer && rise > .9
        && pointer.x > left && pointer.x < left + bounds.width
        && pointer.y > top && pointer.y < top + bounds.height;
      const goalX = over ? (pointer.x - left) / bounds.width * 2 - 1 : 0;
      const goalY = over ? (pointer.y - top) / bounds.height * 2 - 1 : 0;
      const ease = 1 - Math.exp(-dt * 7);
      leanX += (goalX - leanX) * ease;
      leanY += (goalY - leanY) * ease;

      const lying = 1 - rise;
      const translate = bounds.height * .35 * clamp(lying);
      const rotateX = 82 * lying - leanY * 5;
      const rotateY = 10 * lying + leanX * 6;
      const rotateZ = -3 * lying;
      card.style.transform = resting ? 'none' : `translateY(${translate.toFixed(1)}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) rotateZ(${rotateZ.toFixed(2)}deg)`;
      card.style.filter = resting ? 'none' : `brightness(${(1 - .45 * (1 - clamp(rise))).toFixed(3)})`;
      host.style.setProperty('--rise', clamp(rise).toFixed(3));

      if (visible && !resting && (Math.abs(target - progress) > .001 || Math.abs(velocity) > .001
        || Math.abs(goalX - leanX) + Math.abs(goalY - leanY) > .001)) {
        frame = requestAnimationFrame(tick);
      }
    }

    function wake() {
      if (frame || !visible) return;
      measure();
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function move(event) {
      if (event.pointerType !== 'mouse') return;
      pointer = { x: event.clientX, y: event.clientY };
      wake();
    }

    function leave() {
      pointer = undefined;
      wake();
    }

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    }, { rootMargin: '200px' });
    intersection.observe(host);
    const resize = new ResizeObserver(() => {
      measure();
      wake();
    });
    resize.observe(host);
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('load', wake);
    motion.addEventListener('change', wake);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    host.addEventListener('focusin', wake);
    host.addEventListener('focusout', wake);

    return () => {
      cancelAnimationFrame(frame);
      intersection.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', wake);
      window.removeEventListener('load', wake);
      motion.removeEventListener('change', wake);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      host.removeEventListener('focusin', wake);
      host.removeEventListener('focusout', wake);
    };
  }, []);

  return (
    <div ref={hostRef} className="spotlight-popup">
      <div className="spotlight-popup__glow" aria-hidden="true" />
      <article ref={cardRef} className="spotlight-card">{children}</article>
    </div>
  );
}
