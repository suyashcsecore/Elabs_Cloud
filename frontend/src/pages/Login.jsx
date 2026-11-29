import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Mail, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import CircularLogo from '../components/CircularLogo';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const kiitEmailPattern = /^([0-9]{6,12}|[a-zA-Z0-9._%+-]+)@(elabs\.)?kiit\.ac\.in$/i;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const trimmedEmail = email.trim();
    if (!kiitEmailPattern.test(trimmedEmail)) {
      setErrorMessage('Access restricted: Please enter your valid KIIT email (e.g. rollno@kiit.ac.in).');
      return;
    }

    setLoading(true);

    try {
      const loggedUser = await login({ email: trimmedEmail, password });
      toast.success('Welcome back to E Labs!');

      // Intelligent role-based redirection
      if (location.state?.from?.pathname && location.state.from.pathname !== '/') {
        navigate(location.state.from.pathname, { replace: true });
      } else if (loggedUser?.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else if (loggedUser?.role === 'ORGANIZER') {
        navigate('/organizer', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setErrorMessage(err.message || 'Invalid email or password.');
      toast.error(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center px-4 py-16 relative bg-[#08090d] text-white overflow-hidden">
      {/* Warm amber light bloom in the background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[400px] bg-gradient-to-tr from-orange-600/15 via-amber-600/10 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="w-full max-w-md p-8 sm:p-10 rounded-3xl bg-[#0f1118] border border-white/10 hover:border-orange-500/40 shadow-2xl transition-all relative overflow-hidden">
        {/* Accent strip at top */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600" />

        <div className="text-center mb-8">
          {/* Official E Labs Glowing Circular Logo */}
          <div className="mb-4 flex items-center justify-center">
            <CircularLogo size="lg" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Portal <span className="text-orange-500">Sign In</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">
            KIIT Student & Event Platform
          </p>
        </div>

        {errorMessage && (
          <div className="p-4 mb-6 text-xs font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                KIIT Email Address
              </label>
              <span className="text-[10px] text-orange-400/90 font-medium">rollno@kiit.ac.in</span>
            </div>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="21051234@kiit.ac.in"
                className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-orange-500 text-white placeholder:text-slate-600 transition-all"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5 pl-1">
              Authorized for KIIT students, faculty & registered administrators.
            </p>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-orange-500 text-white placeholder:text-slate-600 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-3 py-3.5 px-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-sm rounded-2xl shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-center gap-2 text-slate-500 text-xs">
          <ShieldCheck className="w-4 h-4 text-orange-500" />
          <span>Restricted to official KIIT institutional accounts</span>
        </div>

        <div className="mt-4 text-center text-xs text-slate-400">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="text-orange-400 font-bold hover:underline"
          >
            Create student profile
          </Link>
        </div>
      </div>
    </div>
  );
}
