import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUser, useClerk, SignUp } from '@clerk/clerk-react';
import { ShieldCheck, ArrowRight, CheckCircle2, AlertTriangle, LogOut } from 'lucide-react';
import NavGlowButton from '../components/NavGlowButton';
import PortalAuthPanel, { portalClerkAppearance } from '../components/PortalAuthPanel';

export default function Register() {
  const { isSignedIn, isLoaded, user: clerkUser } = useUser();
  const { signOut } = useClerk();
  const navigate = useNavigate();

  const kiitEmailPattern = /^([0-9]{6,12}|[a-zA-Z0-9._%+-]+)@(elabs\.)?kiit\.ac\.in$/i;
  const currentEmail = clerkUser?.primaryEmailAddress?.emailAddress || clerkUser?.emailAddresses?.[0]?.emailAddress || '';
  const isKiitEmail = Boolean(currentEmail && kiitEmailPattern.test(currentEmail));

  useEffect(() => {
    if (isSignedIn && isKiitEmail) {
      navigate('/', { replace: true });
    }
  }, [isSignedIn, isKiitEmail, navigate]);

  const handleSignOutWrongAccount = async () => {
    await signOut({ redirectUrl: '/register' });
  };

  return (
    <PortalAuthPanel title="Create" accent="Profile" subtitle="E Labs at KIIT University">
      {/* Institution Badge */}
      <div className="portal-auth__notice mb-5">
        <ShieldCheck className="w-5 h-5 text-orange-400 shrink-0" />
        <div className="leading-snug">
          <strong>KIIT institutional account</strong>
          <span>Register with your <span className="text-orange-300">@kiit.ac.in</span> email.</span>
        </div>
      </div>

      {isSignedIn && !isKiitEmail ? (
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
      ) : isSignedIn && isKiitEmail ? (
        <div className="mb-6 p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Profile Registered</h3>
            <p className="text-xs text-emerald-300 font-mono mt-1">{currentEmail}</p>
          </div>
          <NavGlowButton type="button" always glowColor="green" onClick={() => navigate('/', { replace: true })} className="min-h-10 px-5 py-2 text-xs font-bold"
          >
            <span>Go to EventHub</span>
            <ArrowRight className="w-4 h-4" />
          </NavGlowButton>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center">
          <SignUp
            routing="path"
            path="/register"
            signInUrl="/login"
            forceRedirectUrl="/register"
            fallbackRedirectUrl="/register"
            appearance={portalClerkAppearance}
          />
        </div>
      )}

    </PortalAuthPanel>
  );
}
