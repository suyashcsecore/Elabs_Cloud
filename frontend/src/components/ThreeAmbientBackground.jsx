import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * ThreeAmbientBackground: A subtle, ethereal 3D ambient particle wave for page backgrounds.
 * Gives the entire application an extraordinary cyber-depth feeling without competing with content.
 */
export default function ThreeAmbientBackground() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, width / height, 1, 1000);
    camera.position.set(0, 15, 80);

    const renderer = new THREE.WebGLRenderer({ alpha: true, powerPreference: 'low-power' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    container.appendChild(renderer.domElement);

    // Particle grid wave
    const countX = 45;
    const countY = 45;
    const numParticles = countX * countY;
    const positions = new Float32Array(numParticles * 3);
    const scales = new Float32Array(numParticles);

    let i = 0;
    for (let ix = 0; ix < countX; ix++) {
      for (let iy = 0; iy < countY; iy++) {
        positions[i * 3] = (ix - countX / 2) * 5;
        positions[i * 3 + 1] = 0;
        positions[i * 3 + 2] = (iy - countY / 2) * 5;
        scales[i] = 1;
        i++;
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

    const material = new THREE.PointsMaterial({
      color: 0x818cf8, // Tailwind Indigo 400
      size: 1.6,
      transparent: true,
      opacity: 0.35,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    let animationFrameId;
    let count = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      count += 0.035;

      const pos = geometry.attributes.position.array;
      let idx = 0;
      for (let ix = 0; ix < countX; ix++) {
        for (let iy = 0; iy < countY; iy++) {
          pos[idx * 3 + 1] = Math.sin((ix + count) * 0.3) * 3 + Math.sin((iy + count) * 0.5) * 3;
          idx++;
        }
      }
      geometry.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      geometry.dispose();
      material.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none -z-10 opacity-30 dark:opacity-40 transition-opacity duration-1000 overflow-hidden"
      aria-hidden="true"
    />
  );
}
