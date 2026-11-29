import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useUser, useClerk, SignIn } from '@clerk/clerk-react';
import { ShieldCheck, Mail, AlertTriangle, ArrowRight, LogOut, CheckCircle2 } from 'lucide-react';
import CircularLogo from '../components/CircularLogo';

export default function Login() {
  const { user: clerkUser, isSignedIn, isLoaded } = useUser();
  const { user: appUser, isAuthenticated } = useAuth();
  const { signOut } = useClerk();
  const navigate = useNavigate();
  const location = useLocation();

  const kiitEmailPattern = /^([0-9]{6,12}|[a-zA-Z0-9._%+-]+)@(elabs\.)?kiit\.ac\.in$/i;

  const currentEmail = clerkUser?.primaryEmailAddress?.emailAddress || clerkUser?.emailAddresses?.[0]?.emailAddress || '';
  const isKiitEmail = Boolean(currentEmail && kiitEmailPattern.test(currentEmail));

  // Handle successful login navigation
  useEffect(() => {
    if (isSignedIn && isKiitEmail && isAuthenticated) {
      if (location.state?.from?.pathname && location.state.from.pathname !== '/login') {
        navigate(location.state.from.pathname, { replace: true });
      } else if (appUser?.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else if (appUser?.role === 'ORGANIZER') {
        navigate('/organizer', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    }
  }, [isSignedIn, isKiitEmail, isAuthenticated, appUser, navigate, location]);

  const handleSignOutWrongAccount = async () => {
    await signOut({ redirectUrl: '/login' });
  };

  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4 py-12 relative bg-[#08090d] text-white overflow-hidden">
      {/* Warm ambient background bloom */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[450px] bg-gradient-to-tr from-orange-600/15 via-amber-600/10 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="w-full max-w-lg p-6 sm:p-10 rounded-3xl bg-[#0f1118] border border-white/10 hover:border-orange-500/40 shadow-2xl transition-all relative overflow-hidden">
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
              forceRedirectUrl="/"
              fallbackRedirectUrl="/"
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

        <div className="mt-8 pt-5 border-t border-white/10 flex items-center justify-center gap-2 text-slate-500 text-xs">
          <ShieldCheck className="w-4 h-4 text-orange-500" />
          <span>Restricted to official KIIT institutional accounts (@kiit.ac.in)</span>
        </div>
      </div>
    </div>
  );
}
