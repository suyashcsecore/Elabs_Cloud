import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useUser, useClerk, SignIn } from '@clerk/clerk-react';
import { ShieldCheck, Mail, AlertTriangle, ArrowRight, LogOut, CheckCircle2, Lock, Shield, Sparkles } from 'lucide-react';
import PortalAuthPanel, { portalClerkAppearance } from '../components/PortalAuthPanel';
import NavGlowButton from '../components/NavGlowButton';

export default function Login() {
  const [activeTab, setActiveTab] = useState('student'); // 'student' | 'staff'
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');

  const { user: clerkUser, isSignedIn, isLoaded } = useUser();
  const { user: appUser, isAuthenticated, login } = useAuth();
  const { signOut } = useClerk();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const checkInReturn = from?.pathname === '/scan' ? `/scan${from.search || ''}` : null;

  const kiitEmailPattern = /^([0-9]{6,12}|[a-zA-Z0-9._%+-]+)@(elabs\.)?kiit\.ac\.in$/i;

  const currentEmail = clerkUser?.primaryEmailAddress?.emailAddress || clerkUser?.emailAddresses?.[0]?.emailAddress || '';
  const isKiitEmail = Boolean(currentEmail && kiitEmailPattern.test(currentEmail));

  // Handle successful login navigation
  useEffect(() => {
    if (isAuthenticated) {
      if (checkInReturn) {
        navigate(checkInReturn, { replace: true });
      } else if (location.state?.from?.pathname && location.state.from.pathname !== '/login') {
        navigate(location.state.from.pathname, { replace: true });
      } else if (appUser?.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else if (appUser?.role === 'ORGANIZER') {
        navigate('/organizer', { replace: true });
      } else if (isSignedIn && isKiitEmail) {
        navigate('/', { replace: true });
      }
    }
  }, [isSignedIn, isKiitEmail, isAuthenticated, appUser, navigate, location, checkInReturn]);

  useEffect(() => {
    if (location.hash === '#staff') {
      setActiveTab('staff');
    }
  }, [location.hash]);

  const handleSignOutWrongAccount = async () => {
    await signOut({ redirectUrl: '/login' });
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setAdminError('');
    setAdminLoading(true);

    try {
      const loggedUser = await login({ email: adminEmail.trim(), password: adminPassword });
      toast.success(`Welcome back, ${loggedUser.name}!`);

      if (checkInReturn) {
        navigate(checkInReturn, { replace: true });
      } else if (loggedUser.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else if (loggedUser.role === 'ORGANIZER') {
        navigate('/organizer', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setAdminError(err.message || 'Invalid administrator or organizer credentials.');
      toast.error(err.message || 'Login failed.');
    } finally {
      setAdminLoading(false);
    }
  };

  return (
    <PortalAuthPanel title="Portal" accent="Sign In" subtitle="KIIT Student & Event Platform">
      {/* Portal Mode Tabs: Student (Clerk) vs Organizer & Admin */}
      <div className="portal-auth__tabs mb-5" role="group" aria-label="Sign-in type">
        <NavGlowButton
          type="button"
          glowColor="green"
          always={activeTab === 'student'}
          onClick={() => setActiveTab('student')}
          aria-pressed={activeTab === 'student'}
        >
          <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>KIIT Student</span>
        </NavGlowButton>

        <NavGlowButton
          type="button"
          glowColor="purple"
          always={activeTab === 'staff'}
          onClick={() => setActiveTab('staff')}
          aria-pressed={activeTab === 'staff'}
        >
          <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Organizer & Admin</span>
        </NavGlowButton>
      </div>

      {/* TAB 1: STUDENT (CLERK) */}
      {activeTab === 'student' && (
        <div>
          {/* Institution Badge */}
          <div className="portal-auth__notice mb-5">
            <ShieldCheck className="w-5 h-5 text-orange-400 shrink-0" />
            <div className="leading-snug">
              <strong>KIIT institutional account</strong>
              <span>Sign in with your <span className="text-orange-300">@kiit.ac.in</span> email.</span>
            </div>
          </div>

          {/* If user logged in via personal account (Non-KIIT) */}
          {isSignedIn && !isKiitEmail && (
            <div className="mb-6 p-5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Non-KIIT Account Detected</h3>
                <p className="text-xs text-rose-300 mt-1">
                  You are signed in as <span className="font-mono text-white underline">{currentEmail}</span>, which is not an authorized <span className="font-semibold">@kiit.ac.in</span> institutional address.
                </p>
              </div>
              <NavGlowButton type="button" always glowColor="red" onClick={handleSignOutWrongAccount} className="min-h-10 px-5 py-2 text-xs font-bold"
              >
                <LogOut className="w-4 h-4" />
                <span>Switch to KIIT Account</span>
              </NavGlowButton>
            </div>
          )}

          {/* If already signed in with valid KIIT email */}
          {isSignedIn && isKiitEmail && (
            <div className="mb-6 p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Authenticated as KIIT Member</h3>
                <p className="text-xs text-emerald-300 font-mono mt-1">{currentEmail}</p>
              </div>
              <NavGlowButton type="button" always glowColor="green" onClick={() => navigate('/', { replace: true })} className="min-h-10 px-5 py-2 text-xs font-bold"
              >
                <span>Continue to Platform</span>
                <ArrowRight className="w-4 h-4" />
              </NavGlowButton>
            </div>
          )}

          {/* If not signed in, show Clerk Sign In UI */}
          {!isSignedIn && (
            <div className="flex flex-col items-center justify-center">
              <SignIn
                routing="path"
                path="/login"
                signUpUrl="/register"
                forceRedirectUrl={checkInReturn || '/login'}
                signUpForceRedirectUrl={checkInReturn || undefined}
                fallbackRedirectUrl="/login"
                appearance={portalClerkAppearance}
              />
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ORGANIZER & ADMIN DIRECT CREDENTIALS */}
      {activeTab === 'staff' && (
        <div className="portal-staff">
          <header className="portal-staff__intro">
            <div className="portal-staff__badge" aria-hidden="true">
              <ShieldCheck size={23} strokeWidth={1.65} />
            </div>
            <div>
              <h2>Organizer &amp; Admin Sign In</h2>
              <p>Use your EventHub staff credentials.</p>
            </div>
          </header>

          {adminError && (
            <div role="alert" className="p-4 mb-4 text-xs font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0"></span>
              <span>{adminError}</span>
            </div>
          )}

          <form onSubmit={handleAdminSubmit} className="space-y-4">
            <div>
              <label htmlFor="staff-email" className="portal-staff__label">
                Staff email address
              </label>
              <div className="portal-staff__field">
                <Mail size={17} aria-hidden="true" />
                <input
                  id="staff-email"
                  type="email"
                  name="email"
                  autoComplete="username"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="Enter your staff email"
                />
              </div>
            </div>

            <div>
              <label htmlFor="staff-password" className="portal-staff__label">
                Password
              </label>
              <div className="portal-staff__field">
                <Lock size={17} aria-hidden="true" />
                <input
                  id="staff-password"
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <NavGlowButton type="submit" always glowColor="orange" disabled={adminLoading} className="portal-staff__submit mt-2 min-h-11 w-full px-4 py-2 text-sm font-bold"
            >
              {adminLoading ? 'Authenticating Staff...' : 'Sign In as Organizer / Admin'}
              {!adminLoading && <ArrowRight className="w-4 h-4" />}
            </NavGlowButton>
          </form>

          <div className="portal-staff__access">
            <Shield size={15} aria-hidden="true" />
            <span>
              Need staff access? Contact the <strong>E Labs Core Technical Team</strong>.
            </span>
          </div>
        </div>
      )}

    </PortalAuthPanel>
  );
}
