import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { UserButton, useUser } from '@clerk/clerk-react';
import { User, LogOut, Menu, X, QrCode, Shield, Layers, CheckCircle, Award } from 'lucide-react';
import CircularLogo from './CircularLogo';
import NotificationCenter from './NotificationCenter';

export default function Navbar() {
  const { user, logout, isAuthenticated, isStudent, isOrganizer, isAdmin } = useAuth();
  const { isSignedIn: isClerkSignedIn, user: clerkUser } = useUser();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Successfully logged out.');
      navigate('/login');
    } catch (err) {
      toast.error('Failed to log out.');
    }
  };

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Events', href: '/#events', isAnchor: true },
    { name: 'Flashback', href: '/flashback' },
    { name: 'ChitChat', href: '/chitchat' },
    { name: 'Hackathons', href: '/#hackathons', isAnchor: true },
    { name: 'Workshops', href: '/#workshops', isAnchor: true },
    { name: 'Team', href: '/#why-elabs', isAnchor: true },
    { name: 'Gallery', href: '/#community', isAnchor: true },
  ];

  const handleLinkClick = (e, link) => {
    if (link.isAnchor) {
      if (location.pathname !== '/') {
        navigate(link.href);
      } else {
        const id = link.href.replace('/#', '');
        const elem = document.getElementById(id);
        if (elem) {
          elem.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0B0B0C]/90 backdrop-blur-md border-b border-[#292929] transition-all">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Left section: Clean logo, brand name, and subtitle positioned to the left */}
          <Link to="/" className="flex items-center gap-3.5 group shrink-0">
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

          {/* Center navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-6">
            {navLinks.map((link) => {
              const isActive = link.isAnchor
                ? false
                : (link.href === '/' ? location.pathname === '/' && !location.hash : location.pathname === link.href);

              if (!link.isAnchor) {
                return (
                  <Link
                    key={link.name}
                    to={link.href}
                    className={`relative py-2 px-1 text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-[#F5F5F5]'
                        : 'text-[#A3A3A3] hover:text-[#F5F5F5]'
                    }`}
                  >
                    {link.name}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#FF6A00] rounded-full" />
                    )}
                  </Link>
                );
              }

              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(e, link);
                  }}
                  className="relative py-2 px-1 text-sm font-medium transition-colors text-[#A3A3A3] hover:text-[#F5F5F5]"
                >
                  {link.name}
                </a>
              );
            })}
          </nav>

          {/* Right section: Login / User Controls */}
          <div className="flex items-center gap-3">
            {/* Quick QR scanner for students */}
            <Link
              to="/scan"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-[#A3A3A3] hover:text-[#F5F5F5] border border-[#292929] hover:border-[#FF6A00]/50 transition-colors"
              title="Attendance QR Check-in"
            >
              <QrCode className="w-3.5 h-3.5 text-[#FF6A00]" />
              <span>Check-In</span>
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {isStudent && (
                  <>
                    <Link
                      to="/my-registrations"
                      className="text-xs font-semibold text-[#A3A3A3] hover:text-[#F5F5F5] transition-colors"
                    >
                      My Registrations
                    </Link>
                    <Link
                      to="/my-certificates"
                      className="hidden md:inline-flex items-center gap-1 text-xs font-semibold text-[#A3A3A3] hover:text-[#FF6A00] transition-colors"
                    >
                      <Award className="w-3.5 h-3.5" />
                      Certificates
                    </Link>
                  </>
                )}
                {(isOrganizer || isAdmin) && (
                  <Link
                    to="/organizer"
                    className="text-xs font-semibold text-[#FF8C32] hover:text-[#FF6A00] transition-colors"
                  >
                    Organizer Desk
                  </Link>
                )}
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors"
                  >
                    Admin Console
                  </Link>
                )}

                <NotificationCenter />

                <div className="h-4 w-[1px] bg-[#292929]" />

                <div className="flex items-center gap-2.5">
                  {isClerkSignedIn ? (
                    <UserButton 
                      afterSignOutUrl="/"
                      appearance={{
                        elements: {
                          avatarBox: "w-8 h-8 rounded-full border border-[#FF6A00]/60 ring-2 ring-[#FF6A00]/20 shadow-md",
                          userButtonPopoverCard: "bg-[#121214] border border-[#292929] text-[#F5F5F5] shadow-2xl rounded-2xl",
                          userButtonPopoverActionButton: "hover:bg-[#18181A] text-[#F5F5F5]",
                          userButtonPopoverActionButtonText: "text-[#F5F5F5] text-xs font-medium",
                          userButtonPopoverActionButtonIcon: "text-[#FF6A00]",
                          userButtonPopoverFooter: "hidden"
                        }
                      }}
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#18181A] border border-[#292929] flex items-center justify-center text-xs font-bold text-[#FF6A00]">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  )}

                  {!isClerkSignedIn && (
                    <button
                      onClick={handleLogout}
                      className="text-xs font-semibold text-[#A3A3A3] hover:text-rose-400 transition-colors p-1"
                      title="Sign Out"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#292929] hover:border-[#FF6A00]/60 text-xs sm:text-sm font-medium text-[#F5F5F5] hover:bg-[#141414] transition-all"
              >
                <User className="w-4 h-4 text-[#FF6A00]" />
                <span>Login / Register</span>
              </Link>
            )}

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-[#A3A3A3] hover:text-[#F5F5F5] rounded-lg"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-[#292929] flex flex-col space-y-2">
            {navLinks.map((link) => {
              if (!link.isAnchor) {
                return (
                  <Link
                    key={link.name}
                    to={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2 text-sm font-medium text-[#A3A3A3] hover:text-[#F5F5F5] hover:bg-[#141414] rounded-lg"
                  >
                    {link.name}
                  </Link>
                );
              }

              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(e, link);
                  }}
                  className="px-3 py-2 text-sm font-medium text-[#A3A3A3] hover:text-[#F5F5F5] hover:bg-[#141414] rounded-lg"
                >
                  {link.name}
                </a>
              );
            })}
            <Link
              to="/scan"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 text-sm font-medium text-[#FF6A00] flex items-center gap-2 hover:bg-[#141414] rounded-lg"
            >
              <QrCode className="w-4 h-4" /> Attendance Check-in
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
