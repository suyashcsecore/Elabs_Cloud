import { useLayoutEffect } from 'react';

const clamp = (value) => Math.max(0, Math.min(1, value));
function smooth(value) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

export default function useStellarPassage(rootRef, enabled, skyPoints, setLeaving, createFlight) {
  useLayoutEffect(() => {
    if (!enabled) return;
    const root = rootRef.current;
    const panel = root.querySelector('.st-panel');
    const next = root.querySelector('.st-next');
    const sky = root.querySelector('.st-sky');
    const scene = root.querySelector('.st-scene');
    const canvas = root.querySelector('.st-flight');
    const labels = root.querySelectorAll('.st-head, .st-bottom');
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let dispose;

    function setup() {
      dispose?.();
      dispose = undefined;
      if (!motion.matches) return;
      root.dataset.motion = 'on';
      const flight = createFlight(canvas, panel, skyPoints);
      let frame = 0;
      let progress = 0;
      let leaving = false;
      let passed = false;
      let lastPaint;

      function paint(now) {
        frame = 0;
        const target = clamp(-root.getBoundingClientRect().top / Math.max(1, panel.offsetHeight));
        const difference = target - progress;
        const delta = lastPaint === undefined ? 1000 / 60 : Math.min(50, now - lastPaint);
        progress = Math.abs(difference) < .001 ? target : progress + difference * (1 - Math.exp(-delta / 67));
        lastPaint = now;

        if ((progress > .002) !== leaving) {
          leaving = !leaving;
          setLeaving(leaving);
        }
        if ((progress > .56) !== passed) {
          passed = !passed;
          const restoreFocus = passed && panel.contains(document.activeElement);
          panel.inert = passed;
          next.inert = !passed;
          if (restoreFocus) next.focus({ preventScroll: true });
        }
        scene.style.opacity = 1 - smooth((progress - .04) / .27);
        sky.style.opacity = 1 - smooth((progress - .3) / .54);
        for (const label of labels) label.style.opacity = 1 - smooth(progress / .22);
        panel.style.visibility = progress >= .84 ? 'hidden' : 'visible';
        flight.render(progress, now / 1000, root.dataset.palette === 'dark');
        if (progress !== target) update();
        else lastPaint = undefined;
      }

      function update() {
        if (!frame) frame = requestAnimationFrame(paint);
      }

      next.inert = true;
      const resize = new ResizeObserver(() => {
        flight.measure();
        update();
      });
      resize.observe(panel);
      window.addEventListener('scroll', update, { passive: true });
      const twinkle = window.setInterval(() => {
        if (!document.hidden && progress >= .999 && canvas.getBoundingClientRect().bottom > 0) update();
      }, 75);
      update();

      dispose = () => {
        cancelAnimationFrame(frame);
        clearInterval(twinkle);
        resize.disconnect();
        window.removeEventListener('scroll', update);
        delete root.dataset.motion;
        panel.inert = next.inert = false;
        for (const element of [scene, sky, ...labels]) element.style.removeProperty('opacity');
        panel.style.removeProperty('visibility');
        setLeaving(false);
      };
    }

    setup();
    motion.addEventListener('change', setup);
    return () => {
      dispose?.();
      motion.removeEventListener('change', setup);
    };
  }, [rootRef, enabled, skyPoints, setLeaving, createFlight]);
}
