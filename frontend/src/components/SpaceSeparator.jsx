import { useRef } from 'react';
import './space-separator.css';

const rippleFrames = [
  { transform: 'translate(-50%, -50%) scale(.25, .4)', opacity: .9 },
  { transform: 'translate(-50%, -50%) scale(2.4, 1.5)', opacity: 0 },
];

export default function SpaceSeparator({ as: Element = 'div', className, label, children }) {
  const rippleRef = useRef(null);
  const animationRef = useRef(null);

  function moveReflection(event) {
    const surface = event.currentTarget;
    const bounds = surface.getBoundingClientRect();
    surface.style.setProperty('--water-x', `${event.clientX - bounds.left}px`);
    surface.style.setProperty('--water-y', `${event.clientY - bounds.top}px`);
  }

  function sendRipple(event) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    moveReflection(event);
    const ripple = rippleRef.current;
    const bounds = event.currentTarget.getBoundingClientRect();
    ripple.style.left = `${event.clientX - bounds.left}px`;
    ripple.style.top = `${event.clientY - bounds.top}px`;
    animationRef.current?.cancel();
    animationRef.current = ripple.animate(rippleFrames, {
      duration: 1050,
      easing: 'cubic-bezier(.15,.65,.3,1)',
    });
  }

  return (
    <Element
      className={`space-separator ${className}`}
      aria-label={label}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') sendRipple(event);
      }}
      onPointerMove={moveReflection}
      onPointerDown={sendRipple}
    >
      <div className="space-separator__water" aria-hidden="true">
        <span className="space-separator__wake" ref={rippleRef} />
      </div>
      {children}
    </Element>
  );
}
