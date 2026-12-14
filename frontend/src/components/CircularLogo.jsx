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
      <div className="absolute inset-0 bg-radial from-orange-500/20 via-transparent to-black pointer-events-none" />
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-label="Eventra Logo"
        className="w-3/4 h-3/4 drop-shadow-[0_0_8px_rgba(249,115,22,0.6)]"
      >
        <defs>
          <linearGradient id="eventraBadgeGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8A00" />
            <stop offset="50%" stopColor="#FF5500" />
            <stop offset="100%" stopColor="#FF2E00" />
          </linearGradient>
        </defs>
        <path d="M18 18H44M18 32H38M18 46H44" stroke="url(#eventraBadgeGrad)" strokeWidth="6" strokeLinecap="round" />
        <circle cx="46" cy="32" r="4.5" fill="#FF8A00" />
      </svg>
    </div>
  );
}
