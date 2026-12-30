import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useUser, useClerk, SignIn } from '@clerk/clerk-react';
import { Eye, EyeOff, ShieldCheck, Mail, AlertTriangle, ArrowRight, LogOut, CheckCircle2, Lock, Shield, Sparkles } from 'lucide-react';
import CircularLogo from '../components/CircularLogo';
import blueDoodleBg from '../assets/blue-doodle-bg.jpg';

export default function Login() {
  const [activeTab, setActiveTab] = useState('student'); // 'student' | 'staff'
  const [adminEmail, setAdminEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');

  const { user: clerkUser, isSignedIn, isLoaded } = useUser();
  const { user: appUser, isAuthenticated, login } = useAuth();
  const { signOut } = useClerk();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const kiitEmailPattern = /^([0-9]{6,12}|[a-zA-Z0-9._%+-]+)@(elabs\.)?kiit\.ac\.in$/i;

  const currentEmail = clerkUser?.primaryEmailAddress?.emailAddress || clerkUser?.emailAddresses?.[0]?.emailAddress || '';
  const isKiitEmail = Boolean(currentEmail && kiitEmailPattern.test(currentEmail));

  // Handle successful login navigation
  useEffect(() => {
    if (isAuthenticated) {
      if (location.state?.from?.pathname && location.state.from.pathname !== '/login') {
        navigate(location.state.from.pathname, { replace: true });
      } else if (appUser?.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else if (appUser?.role === 'ORGANIZER') {
        navigate('/organizer', { replace: true });
      } else if (isSignedIn && isKiitEmail) {
        navigate('/', { replace: true });
      }
    }
  }, [isSignedIn, isKiitEmail, isAuthenticated, appUser, navigate, location]);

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

      if (loggedUser.role === 'ADMIN') {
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
    <div
      className="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-12 relative bg-[#0B0B0C] bg-repeat text-white overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(rgba(11, 11, 12, 0.68), rgba(11, 11, 12, 0.80)), url(${blueDoodleBg})`,
        backgroundSize: '360px auto',
      }}
    >
      {/* Warm ambient background bloom */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[450px] bg-gradient-to-tr from-[#FF6A00]/15 via-[#FF8C32]/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-lg p-6 sm:p-10 rounded-3xl bg-[#121214]/90 backdrop-blur-xl border border-[#292929] hover:border-[#FF6A00]/50 shadow-[0_24px_70px_-15px_rgba(0,0,0,0.9),0_0_40px_-15px_rgba(255,106,0,0.18)] transition-all relative overflow-hidden z-10">
        {/* Accent strip at top */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600" />

        <div className="text-center mb-6">
          <div className="mb-3 flex items-center justify-center">
            <CircularLogo size="lg" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Portal <span className="text-orange-500">Sign In</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">
            KIIT Student & Event Platform
          </p>
        </div>

        {/* Portal Mode Tabs: Student (Clerk) vs Organizer & Admin */}
        <div className="mb-6 p-1.5 bg-[#18181A] border border-[#292929] rounded-2xl flex gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('student')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === 'student'
                ? 'bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] text-black shadow-md shadow-[#FF6A00]/20'
                : 'text-[#A3A3A3] hover:text-[#F5F5F5]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>KIIT Student (Clerk)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('staff')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === 'staff'
                ? 'bg-[#292929] text-white shadow-md border border-white/10'
                : 'text-[#A3A3A3] hover:text-[#F5F5F5]'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-[#FF6A00]" />
            <span>Organizer & Admin</span>
          </button>
        </div>

        {/* TAB 1: STUDENT (CLERK) */}
        {activeTab === 'student' && (
          <div>
            {/* Institution Badge */}
            <div className="mb-6 p-3.5 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center gap-3 text-xs text-orange-300">
              <ShieldCheck className="w-5 h-5 text-orange-400 shrink-0" />
              <div className="leading-snug">
                <span className="font-bold text-white block">Official KIIT Email Restricted</span>
                <span>Sign in using your institutional email (e.g. <strong className="text-orange-400 font-mono">rollno@kiit.ac.in</strong>).</span>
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
                <button
                  onClick={handleSignOutWrongAccount}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 text-black font-bold text-xs rounded-xl shadow-lg hover:brightness-110 active:scale-95 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Switch to KIIT Account</span>
                </button>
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
                <button
                  onClick={() => navigate('/', { replace: true })}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 text-black font-bold text-xs rounded-xl shadow-lg hover:brightness-110 active:scale-95 transition cursor-pointer"
                >
                  <span>Continue to Platform</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* If not signed in, show Clerk Sign In UI */}
            {!isSignedIn && (
              <div className="flex flex-col items-center justify-center">
                <SignIn
                  routing="path"
                  path="/login"
                  signUpUrl="/register"
                  forceRedirectUrl="/login"
                  fallbackRedirectUrl="/login"
                  appearance={{
                    elements: {
                      rootBox: "w-full",
                      card: "bg-transparent shadow-none border-0 p-0 text-white w-full",
                      headerTitle: "hidden",
                      headerSubtitle: "hidden",
                      socialButtonsBlockButton: "bg-[#18181A] hover:bg-[#252528] text-white border border-[#292929] hover:border-[#FF6A00]/50 rounded-xl py-3 text-xs font-semibold transition-all shadow-sm",
                      socialButtonsBlockButtonText: "text-white font-medium text-xs",
                      dividerLine: "bg-[#292929]",
                      dividerText: "text-[#A3A3A3] text-xs uppercase font-medium",
                      formFieldLabel: "text-[#A3A3A3] text-xs font-semibold tracking-wide",
                      formFieldInput: "bg-[#18181A] border border-[#292929] text-white placeholder-slate-500 focus:border-[#FF6A00] rounded-xl text-xs py-3",
                      formButtonPrimary: "bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] hover:from-[#e55f00] hover:to-[#e57d2a] text-black font-bold text-xs py-3 rounded-xl shadow-lg shadow-[#FF6A00]/20 active:scale-95 transition",
                      footerActionText: "text-[#A3A3A3] text-xs",
                      footerActionLink: "text-[#FF6A00] hover:underline font-semibold text-xs",
                      identityPreviewText: "text-white text-xs",
                      identityPreviewEditButton: "text-[#FF6A00]",
                    }
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ORGANIZER & ADMIN DIRECT CREDENTIALS */}
        {activeTab === 'staff' && (
          <div>
            <div className="mb-6 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-3 text-xs text-amber-300">
              <Shield className="w-5 h-5 text-amber-400 shrink-0" />
              <div className="leading-snug">
                <span className="font-bold text-white block">EventHub Staff & Administrator Desk</span>
                <span>Sign in with administrative credentials or authorized organizer credentials.</span>
              </div>
            </div>

            {adminError && (
              <div className="p-4 mb-4 text-xs font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0"></span>
                <span>{adminError}</span>
              </div>
            )}

            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Staff Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="admin@elabs.kiit.ac.in or organizer email"
                    className="w-full pl-11 pr-4 py-3 bg-[#18181A] border border-[#292929] rounded-xl text-xs font-medium focus:outline-none focus:border-[#FF6A00] text-white placeholder:text-slate-600 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="********"
                    className="w-full pl-11 pr-12 py-3 bg-[#18181A] border border-[#292929] rounded-xl text-xs font-medium focus:outline-none focus:border-[#FF6A00] text-white placeholder:text-slate-600 transition-all"
                  />
                  <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}
                    className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-xl text-neutral-400 hover:text-orange-400 focus-visible:outline-orange-400">
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={adminLoading}
                className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] hover:from-[#e55f00] hover:to-[#e57d2a] text-black font-bold text-xs rounded-xl shadow-lg shadow-[#FF6A00]/20 hover:-translate-y-0.5 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {adminLoading ? 'Authenticating Staff...' : 'Sign In as Organizer / Admin'}
                {!adminLoading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="mt-4 p-3.5 bg-[#18181A] rounded-xl border border-[#292929] text-[11px] text-[#A3A3A3] flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#FF6A00] shrink-0 mt-0.5" />
              <span>
                Authorized access only. Need organizer or admin permissions? Contact the <span className="text-[#F5F5F5] font-semibold">E-Labs Core Technical Team</span> to provision your staff account.
              </span>
            </div>
          </div>
        )}

        <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-center gap-2 text-slate-500 text-xs">
          <ShieldCheck className="w-4 h-4 text-orange-500" />
          <span>KIIT Institutional Platform &middot; Evantra Portal</span>
        </div>
      </div>
    </div>
  );
}
