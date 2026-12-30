import { useEffect, useRef } from 'react';
import { cycleLength, hoverStart, measurePill, paintGlow } from './glow-button-paint';
import { createFrameBudget } from '../lib/render-budget';
import './nav-glow-button.css';

const glowColors = {
  blue: [[10, 108, 255], [47, 224, 196]],
  green: [[22, 163, 74], [134, 239, 172]],
  red: [[220, 38, 38], [255, 105, 105]],
  purple: [[124, 58, 237], [216, 157, 255]],
  orange: [[255, 77, 46], [255, 194, 61]],
};

export default function NavGlowButton({ as: Element = 'button', always = false, glowColor = 'blue', className = '', children, ...props }) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    const [primary, accent] = glowColors[glowColor];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const shouldDraw = createFrameBudget(30);
    let height = 1;
    let pill = measurePill(1, 1);
    let frame = 0;
    let phase = 0;
    let previousTime = null;
    let visible = false;

    function draw() {
      element.style.setProperty('--nav-glow-arcs', paintGlow(pill, height, phase, primary, accent));
    }

    function isEngaged() {
      return element.matches(':hover, :focus-visible, [aria-expanded="true"]');
    }

    function tick(time) {
      frame = 0;
      if (!shouldDraw(time)) {
        sync();
        return;
      }
      if (previousTime !== null) phase += Math.min(time - previousTime, 50) * cycleLength / 4000;
      previousTime = time;
      if (phase >= cycleLength) {
        phase %= cycleLength;
        if (!always && !isEngaged()) phase = 0;
      }
      draw();
      sync();
    }

    function sync() {
      const active = visible && !document.hidden && !element.disabled && !reducedMotion.matches && (always || isEngaged() || phase > 0);
      if (active && !frame) frame = requestAnimationFrame(tick);
      if (!active) {
        cancelAnimationFrame(frame);
        frame = 0;
        previousTime = null;
        if (reducedMotion.matches) phase = 0;
        draw();
      }
    }

    function enter() {
      if (!always && !phase && !reducedMotion.matches) phase = hoverStart;
      sync();
    }

    const resize = new ResizeObserver(() => {
      height = element.offsetHeight || 1;
      pill = measurePill(element.offsetWidth || 1, height);
      draw();
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    resize.observe(element);
    intersection.observe(element);
    element.addEventListener('pointerenter', enter);
    element.addEventListener('focus', enter);
    reducedMotion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      element.removeEventListener('pointerenter', enter);
      element.removeEventListener('focus', enter);
      reducedMotion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [always, glowColor, props.disabled]);

  return (
    <Element {...props} ref={ref} className={`nav-glow-button ${className}`}>
      <span className="nav-glow-fx nav-glow-fx--haze" aria-hidden="true"><span /></span>
      <span className="nav-glow-fx nav-glow-fx--bloom" aria-hidden="true"><span /></span>
      <span className="nav-glow-fx" aria-hidden="true"><span /></span>
      <span className="nav-glow-label">{children}</span>
    </Element>
  );
}
