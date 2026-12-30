import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { UserButton, useUser } from '@clerk/clerk-react';
import {
  Archive, Award, CalendarDays, Code, House, Images, LayoutDashboard, LogOut,
  Menu, MessageCircle, QrCode, Shield, User, Users, Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import CircularLogo from './CircularLogo';
import LiquidGlassNav from './LiquidGlassNav';
import NotificationCenter from './NotificationCenter';
import NavGlowButton from './NavGlowButton';

const navLinks = [
  { name: 'Home', href: '/', icon: House, fx: 'glow' },
  { name: 'Events', href: '/#events', section: 'events', icon: CalendarDays },
  { name: 'Verify Certificate', href: '/verify', icon: Award },
  { name: 'Flashback', href: '/flashback', icon: Archive },
  { name: 'ChitChat', href: '/chitchat', icon: MessageCircle, fx: 'wave' },
  { name: 'Hackathons', href: '/?category=Hackathon#events', section: 'events', category: 'Hackathon', icon: Code },
  { name: 'Workshops', href: '/?category=Workshop#events', section: 'events', category: 'Workshop', icon: Wrench, fx: 'spin' },
  { name: 'Team', href: '/#why-elabs', section: 'why-elabs', icon: Users },
  { name: 'Gallery', href: '/#community', section: 'community', icon: Images },
];

const sections = ['Gallery', 'Team', 'Events'].map((name) => navLinks.find((link) => link.name === name));
const controlClass = 'elabs-nav-control inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-full px-2.5 text-xs font-medium';

export default function Navbar() {
  const { user, logout, isAuthenticated, isStudent, isOrganizer, isAdmin } = useAuth();
  const { isSignedIn: isClerkSignedIn } = useUser();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorSelection, setAnchorSelection] = useState(null);
  const [accountOpen, setAccountOpen] = useState(false);

  const category = new URLSearchParams(location.search).get('category');
  const hashLink = navLinks.find((link) => link.section && location.hash === `#${link.section}`
    && (link.section !== 'events' || (link.category || '') === (category || '')));
  const activeAnchor = anchorSelection?.key === location.key ? anchorSelection.name : hashLink?.name || '';

  useEffect(() => {
    if (location.pathname !== '/') return;
    const handleScroll = () => {
      const section = sections.find(({ section }) => document.getElementById(section)?.getBoundingClientRect().top <= 180);
      setAnchorSelection((previous) => {
        const selected = previous?.key === location.key ? previous.name : '';
        const name = section?.name === 'Events' && ['Hackathons', 'Workshops'].includes(selected)
          ? selected : section?.name || '';
        return previous?.key === location.key && previous.name === name ? previous : { key: location.key, name };
      });
    };
    const handleCategory = ({ detail }) => {
      const name = navLinks.find((link) => link.category && link.category === detail)?.name || 'Events';
      setAnchorSelection({ key: location.key, name });
    };
    if (!location.hash) window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('elabs:category-selected', handleCategory);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('elabs:category-selected', handleCategory);
    };
  }, [location.pathname, location.key, location.hash]);

  async function handleLogout() {
    try {
      await logout();
      toast.success('Successfully logged out.');
      navigate('/login');
    } catch {
      toast.error('Failed to log out.');
    }
  }

  const active = navLinks.findIndex(({ name, href, section }) => {
    if (location.pathname === '/') return section ? activeAnchor === name : href === '/' && !activeAnchor;
    return !section && href !== '/' && (location.pathname === href || location.pathname.startsWith(`${href}/`));
  });
  const accountLinks = [
    ...(isStudent ? [
      { name: 'My Registrations', href: '/my-registrations', icon: CalendarDays },
      { name: 'Certificates', href: '/my-certificates', icon: Award },
    ] : []),
    ...(isOrganizer || isAdmin ? [{ name: 'Organizer Desk', href: '/organizer', icon: LayoutDashboard }] : []),
    ...(isAdmin ? [{ name: 'Admin Console', href: '/admin', icon: Shield }] : []),
  ];

  return (
    <header className="elabs-nav-header sticky top-0 z-50">
      <Link to="/" className="elabs-nav-brand flex shrink-0 items-center gap-2" aria-label="ELabs home" onClick={() => setAccountOpen(false)}>
        <CircularLogo size="sm" />
        <span className="text-base font-bold text-white">ELabs</span>
      </Link>

      <div className="elabs-nav-primary">
        <LiquidGlassNav items={navLinks} active={active} onSelect={() => setAccountOpen(false)} />
      </div>

      <div className="elabs-nav-actions flex items-center justify-end gap-1">
        <NavGlowButton as={Link} always to="/scan" className="h-9 shrink-0 px-3 text-xs font-semibold" aria-label="Attendance QR check-in" title="Attendance QR check-in">
          <QrCode size={16} aria-hidden="true" />
          <span className="hidden sm:inline">Check-In</span>
        </NavGlowButton>
        {isAuthenticated ? (
          <>
            {accountLinks.length > 0 && (
              <div className="relative" onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setAccountOpen(false);
              }} onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  event.currentTarget.querySelector('button').focus();
                  setAccountOpen(false);
                }
              }}>
                <NavGlowButton type="button" className="h-9 w-9" aria-label="Account pages" title="Account pages" aria-expanded={accountOpen} aria-controls="elabs-account-pages" onClick={() => setAccountOpen(!accountOpen)}>
                  <Menu size={16} aria-hidden="true" />
                </NavGlowButton>
                {accountOpen && (
                  <div id="elabs-account-pages" className="absolute right-0 z-10 mt-2 grid w-48 gap-1 rounded-2xl border border-white/15 bg-black p-1.5 shadow-xl">
                    {accountLinks.map(({ name, href, icon: Icon }) => (
                      <NavGlowButton key={href} as={Link} to={href} className="nav-glow-menu-link min-h-9 px-3 text-sm" aria-current={location.pathname === href ? 'page' : undefined} onClick={() => setAccountOpen(false)}>
                        <Icon size={16} aria-hidden="true" />
                        {name}
                      </NavGlowButton>
                    ))}
                  </div>
                )}
              </div>
            )}
            <NotificationCenter />
            {isClerkSignedIn ? (
              <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: 'w-8 h-8 rounded-full' } }} />
            ) : (
              <>
                <span className="hidden h-8 w-8 items-center justify-center rounded-full border border-white/15 text-xs font-bold sm:inline-flex" title={user?.name}>
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </span>
                <button type="button" className={controlClass} onClick={handleLogout} aria-label="Sign out" title="Sign out">
                  <LogOut size={16} aria-hidden="true" />
                </button>
              </>
            )}
          </>
        ) : (
          <Link to="/login" className={`${controlClass} shiny-button shiny-button--purple`}>
            <User size={16} aria-hidden="true" />
            Login / Register
          </Link>
        )}
      </div>
    </header>
  );
}
