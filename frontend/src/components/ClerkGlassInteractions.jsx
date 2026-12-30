import { useEffect } from 'react';
import { tiltGlass } from '../lib/tilt-glass';

export default function ClerkGlassInteractions() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let activeCard;

    function reset() {
      if (activeCard) delete activeCard.dataset.tilting;
      activeCard = undefined;
    }

    function move(event) {
      if (reducedMotion.matches || event.pointerType === 'touch') return;
      const card = event.target.closest?.('.elabs-clerk-glass');
      if (card !== activeCard) reset();
      if (!card) return;
      activeCard = card;
      tiltGlass(event, card, card.classList.contains('elabs-clerk-profile') ? .32 : .6);
    }

    function leave(event) {
      if (activeCard && !activeCard.contains(event.relatedTarget)) reset();
    }

    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerout', leave);
    reducedMotion.addEventListener('change', reset);
    return () => {
      reset();
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerout', leave);
      reducedMotion.removeEventListener('change', reset);
    };
  }, []);

  return null;
}
