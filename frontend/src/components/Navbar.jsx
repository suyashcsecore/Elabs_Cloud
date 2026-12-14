import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { UserButton, useUser } from '@clerk/clerk-react';
import { User, LogOut, Menu, X, QrCode, Shield, Layers, CheckCircle, Award } from 'lucide-react';
import CircularLogo from './CircularLogo';
import NotificationCenter from './NotificationCenter';

const EVENTRA_HOME_URL = 'https://eventra-phi-eight.vercel.app/';

export default function Navbar() {
  const { user, logout, isAuthenticated, isStudent, isOrganizer, isAdmin } = useAuth();
  const { isSignedIn: isClerkSignedIn, user: clerkUser } = useUser();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeAnchor, setActiveAnchor] = useState('');

  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveAnchor('');
      return;
    }

    const handleScroll = () => {
      if (window.scrollY < 220) {
        setActiveAnchor('');
        return;
      }

      const sections = [
        { id: 'community', name: 'Gallery' },
        { id: 'why-elabs', name: 'Team' },
        { id: 'events', name: 'Events' },
      ];

      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 180) {
            setActiveAnchor((prev) => (prev === 'Hackathons' || prev === 'Workshops' ? prev : sec.name));
            return;
          }
        }
      }
    };

    const handleCategorySelected = (e) => {
      const cat = e.detail;
      if (cat === 'Hackathon') setActiveAnchor('Hackathons');
      else if (cat === 'Workshop') setActiveAnchor('Workshops');
      else setActiveAnchor('Events');
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('elabs:category-selected', handleCategorySelected);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('elabs:category-selected', handleCategorySelected);
    };
  }, [location.pathname]);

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
    { name: 'Home', href: EVENTRA_HOME_URL, isExternal: true },
    { name: 'Events', href: '/#events', isAnchor: true },
    { name: 'Flashback', href: '/#events', isAnchor: true },
    { name: 'ChitChat', href: '/chitchat' },
    { name: 'Hackathons', href: '/?category=Hackathon#events', isAnchor: true, category: 'Hackathon' },
    { name: 'Workshops', href: '/?category=Workshop#events', isAnchor: true, category: 'Workshop' },
    { name: 'Team', href: '/#why-elabs', isAnchor: true },
    { name: 'Gallery', href: '/#community', isAnchor: true },
  ];

  const handleLinkClick = (e, link) => {
    if (link.isAnchor) {
      setActiveAnchor(link.name);
      if (link.category) {
        window.dispatchEvent(new CustomEvent('elabs:filter-category', { detail: link.category }));
      } else if (link.name === 'Events') {
        window.dispatchEvent(new CustomEvent('elabs:filter-category', { detail: '' }));
      }
      if (location.pathname !== '/') {
        navigate(link.href);
      } else {
        const hashIndex = link.href.indexOf('#');
        const id = hashIndex !== -1 ? link.href.slice(hashIndex + 1) : link.href.replace('/#', '');
        const elem = document.getElementById(id);
        if (elem) {
          elem.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0B0B0C]/80 backdrop-blur-xl border-b border-white/[0.08] shadow-[0_8px_30px_rgba(0,0,0,0.6)] transition-all">
      {/* Subtle top orange hairline */}
      <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#FF6A00]/60 to-transparent" />
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Left section: Clean logo, brand name, and subtitle positioned to the left */}
          <a href={EVENTRA_HOME_URL} className="flex items-center gap-3.5 group shrink-0">
            <CircularLogo size="sm" />
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tight text-[#F5F5F5] group-hover:text-[#FF6A00] transition-colors font-sans">
                Eventra
              </span>
              <span className="text-[11px] text-[#A3A3A3] font-medium tracking-wide">
                KIIT &middot; Build &middot; Innovate &middot; Lead
              </span>
            </div>
          </a>

          {/* Center navigation inside floating glass pill */}
          <nav className="hidden md:flex items-center gap-1 bg-[#121214]/90 border border-[#292929] rounded-full px-2 py-1.5 shadow-inner">
            {navLinks.map((link) => {
              const isActive = link.isAnchor
                ? location.pathname === '/' && activeAnchor === link.name
                : (link.href === '/' ? location.pathname === '/' && !activeAnchor && !location.hash : location.pathname === link.href);

              if (!link.isAnchor && !link.isExternal) {
                return (
                  <Link
                    key={link.name}
                    to={link.href}
                    onClick={() => setActiveAnchor('')}
                    className={`relative py-1.5 px-3.5 rounded-full text-xs lg:text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-[#FF6A00]/15 text-[#FF6A00] border border-[#FF6A00]/30 shadow-[0_0_15px_rgba(255,106,0,0.18)]'
                        : 'text-[#A3A3A3] hover:text-[#F5F5F5] hover:bg-white/[0.04]'
                    }`}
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
                    if (link.isAnchor) {
                      e.preventDefault();
                      handleLinkClick(e, link);
                    } else {
                      setMobileMenuOpen(false);
                    }
                  }}
                  className={`relative py-1.5 px-3.5 rounded-full text-xs lg:text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-[#FF6A00]/15 text-[#FF6A00] border border-[#FF6A00]/30 shadow-[0_0_15px_rgba(255,106,0,0.18)]'
                      : 'text-[#A3A3A3] hover:text-[#F5F5F5] hover:bg-white/[0.04]'
                  }`}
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
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-full bg-[#121214] text-[#F5F5F5] border border-[#292929] hover:border-[#FF6A00]/60 transition-all shadow-sm"
              title="Attendance QR Check-in"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00] animate-pulse" />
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
                      className="w-8 h-8 rounded-full bg-[#18181A] border border-[#292929] hover:border-rose-500/50 flex items-center justify-center text-[#A3A3A3] hover:text-rose-400 transition-colors cursor-pointer"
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
              if (!link.isAnchor && !link.isExternal) {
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
                    if (link.isAnchor) {
                      e.preventDefault();
                      handleLinkClick(e, link);
                    } else {
                      setMobileMenuOpen(false);
                    }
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
