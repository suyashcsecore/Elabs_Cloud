import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, QrCode } from 'lucide-react';
import CircularLogo from './CircularLogo';

export default function Footer() {
  return (
    <footer className="w-full bg-[#080809] text-[#A3A3A3] border-t border-[#292929] pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#292929]">
          {/* Brand Info */}
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <CircularLogo size="sm" />
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-[#F5F5F5] font-sans">
                  E Labs
                </span>
                <span className="text-[11px] text-[#A3A3A3] font-medium tracking-tight">
                  KIIT | Build &middot; Innovate &middot; Lead
                </span>
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-[#A3A3A3] max-w-sm leading-relaxed">
              Official student-led technology society at Kalinga Institute of Industrial Technology (KIIT), Bhubaneswar. Building open projects, hosting hackathons, and fostering innovation.
            </p>

            <div className="text-xs text-[#A3A3A3] flex items-center gap-2 pt-1">
              <MapPin className="w-3.5 h-3.5 text-[#FF6A00]" />
              <span>Campus 15, KIIT University, Bhubaneswar, Odisha</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5F5F5]">Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-[#FF6A00] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <a href="#events" className="hover:text-[#FF6A00] transition-colors">
                  Upcoming Events
                </a>
              </li>
              <li>
                <a href="#why-elabs" className="hover:text-[#FF6A00] transition-colors">
                  Why E Labs
                </a>
              </li>
              <li>
                <a href="#community" className="hover:text-[#FF6A00] transition-colors">
                  Community Stats
                </a>
              </li>
            </ul>
          </div>

          {/* Events Categories */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5F5F5]">Programs</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#events" className="hover:text-[#FF6A00] transition-colors">
                  InnovateX Hackathons
                </a>
              </li>
              <li>
                <a href="#events" className="hover:text-[#FF6A00] transition-colors">
                  GenAI Workshops
                </a>
              </li>
              <li>
                <a href="#events" className="hover:text-[#FF6A00] transition-colors">
                  Alumni Talk Series
                </a>
              </li>
              <li>
                <Link to="/scan" className="hover:text-[#FF6A00] transition-colors flex items-center gap-1.5 text-[#FF8C32]">
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Room Check-In</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect & Portal */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5F5F5]">Get Involved</h4>
            <p className="text-xs text-[#A3A3A3]">
              Join our student community or access your registrations portal.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#FF6A00] hover:bg-[#FF8C32] text-[#0B0B0C] transition-colors"
              >
                Join Society
              </Link>
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#141414] hover:bg-[#1E1E22] text-[#F5F5F5] border border-[#292929] transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A3A3A3]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>E Labs Cloud Platform &middot; KIIT University</span>
          </div>

          <div>
            &copy; {new Date().getFullYear()} E Labs, KIIT Bhubaneswar. Designed for student innovation.
          </div>
        </div>
      </div>
    </footer>
  );
}
