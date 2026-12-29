import { useEffect, useRef } from 'react';
import fallbackImage from '../assets/space/black-hole.png';
import { mountBlackHole } from './black-hole-renderer';

const scene = {
  distance: 24,
  azimuth: 0,
  orbitSpeed: 0,
  roll: -20,
  diskInner: 3,
  diskOuter: 15,
  diskThickness: 0.26,
  diskDensity: 1,
  brightness: 1,
  spinSpeed: 0.06,
  grain: 0.48,
  doppler: 0.35,
  hotColor: '#FFF3DE',
  midColor: '#FF9838',
  coolColor: '#8E3A0B',
  starBrightness: 0,
  exposure: 0.9,
  vignette: 0.28,
  maxDpr: 1.75,
  scrimStrength: 0.9,
  paused: false,
};

const desktop = { ...scene, focus: [0.5, 0.5], scrim: 'none', elevation: -5.5, fov: 38, glow: 1, steps: 300, resolution: 0.7 };
const mobile = { ...scene, focus: [0.5, 0.5], scrim: 'none', elevation: -7, fov: 53, glow: 0.85, steps: 200, resolution: 0.6 };

export default function CheckInBlackHole() {
  const backgroundRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const narrowScreen = window.matchMedia('(max-width: 767px)');
    return mountBlackHole(backgroundRef.current, canvas, () => narrowScreen.matches ? mobile : desktop);
  }, []);

  return (
    <div
      ref={backgroundRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-black bg-center bg-no-repeat [background-size:min(94vw,1000px)_auto]"
      style={{ backgroundImage: `url(${fallbackImage})` }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
