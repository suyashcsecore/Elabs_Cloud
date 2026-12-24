import React from 'react';
import logoImg from '../assets/elabs-logo.png';

/**
 * CircularLogo: Perfectly formats and centers the E Labs emblem inside
 * a crisp circular badge with calibrated zoom and seamless edge blending.
 */
export default function CircularLogo({ size = 'md', className = '' }) {
  // Dimensions map
  const sizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
    hero: 'w-28 h-28',
  };

  const selectedSize = sizeClasses[size] || sizeClasses.md;

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full bg-black border-2 border-orange-500/50 shadow-lg shadow-orange-500/30 hover:border-orange-500 hover:shadow-orange-500/50 hover:scale-105 transition-all duration-300 overflow-hidden flex-shrink-0 ${selectedSize} ${className}`}
    >
      {/* Subtle radial glow inside the circle behind the bulb */}
      <div className="absolute inset-0 bg-radial from-orange-500/20 via-transparent to-black pointer-events-none" />

      {/* Scaled at 104% and centered perfectly inside the circular badge */}
      <img
        src={logoImg}
        alt="E Labs Logo"
        className="w-full h-full object-contain scale-[1.04] object-center filter drop-shadow-[0_0_8px_rgba(249,115,22,0.6)]"
      />
    </div>
  );
}
