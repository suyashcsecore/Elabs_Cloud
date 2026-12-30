import '../components/tilt-glass.css';

export function tiltGlass(event, card = event.currentTarget, intensity = 1) {
  if (event.pointerType === 'touch') return;
  const bounds = card.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
  const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
  const pitch = (0.5 - y) * 7 * intensity;
  const yaw = (x - 0.5) * 9 * intensity;
  card.style.setProperty('--tilt-glass-tilt-x', `${pitch}deg`);
  card.style.setProperty('--tilt-glass-tilt-y', `${yaw}deg`);
  card.style.setProperty('--tilt-glass-rotation', `${pitch} ${yaw} 0 ${Math.hypot(pitch, yaw)}deg`);
  card.style.setProperty('--tilt-glass-light-x', `${x * 100}%`);
  card.style.setProperty('--tilt-glass-light-y', `${y * 100}%`);
  card.dataset.tilting = 'true';
}

export function resetGlass(event) {
  delete event.currentTarget.dataset.tilting;
}
