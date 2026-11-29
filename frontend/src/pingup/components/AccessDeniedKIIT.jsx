import React from 'react';
import { useClerk, useUser } from '@clerk/clerk-react';
import { AlertTriangle, LogOut, ArrowRight, ShieldCheck, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AccessDeniedKIIT({ email }) {
  const { signOut, openSignIn } = useClerk();
  const { user } = useUser();

  const handleSwitchAccount = async () => {
    await signOut({ redirectUrl: '/chitchat' });
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#0B0B0C] text-[#F5F5F5] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background warm ambient bloom */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] bg-gradient-to-tr from-rose-600/15 via-orange-600/10 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="w-full max-w-lg p-8 sm:p-10 rounded-3xl bg-[#121214] border border-[#292929] hover:border-orange-500/40 shadow-2xl relative overflow-hidden text-center">
        {/* Top Warning Accent Bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500" />

        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center mx-auto mb-5 shadow-inner">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-500/10 text-rose-400 border border-rose-500/20 mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>KIIT Institutional Restriction</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F5F5F5] tracking-tight">
          Access Restricted to <span className="text-[#FF6A00]">KIIT Emails</span>
        </h2>

        <p className="text-xs sm:text-sm text-[#A3A3A3] mt-3 leading-relaxed">
          You are currently signed in as <strong className="text-white font-mono">{email || user?.primaryEmailAddress?.emailAddress}</strong>.
          ChitChat is strictly reserved for verified KIIT student roll numbers (e.g. <span className="text-[#FF8C32] font-semibold">24051295@kiit.ac.in</span>).
        </p>

        <div className="my-6 p-4 rounded-2xl bg-[#18181A] border border-[#292929] text-left space-y-2 text-xs text-[#A3A3A3]">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Mail className="w-4 h-4 text-[#FF6A00]" />
            <span>Accepted Format:</span>
          </div>
          <p className="pl-6 font-mono text-[11px] text-emerald-400">rollno@kiit.ac.in (or official @elabs.kiit.ac.in)</p>
          <p className="pl-6 text-[11px] text-[#A3A3A3]">Personal Google, Yahoo, or Outlook accounts cannot access student forums.</p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 justify-center">
          <button
            onClick={handleSwitchAccount}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-lg shadow-orange-500/25 transition-all hover:scale-[1.02] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign In With KIIT Roll Number</span>
          </button>

          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-xs text-[#A3A3A3] hover:text-[#F5F5F5] bg-white/5 hover:bg-white/10 border border-white/5 transition-all cursor-pointer"
          >
            <span>Return to Home</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
