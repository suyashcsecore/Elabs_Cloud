import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { User, Mail, Lock, Check, X, ArrowRight } from 'lucide-react';
import CircularLogo from '../components/CircularLogo';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  // Password criteria calculation
  const passwordCriteria = useMemo(() => {
    return {
      hasLength: password.length >= 8,
      hasUpper: /[A-Z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecial: /[^A-Za-z0-9]/.test(password),
    };
  }, [password]);

  const passwordScore = useMemo(() => {
    let score = 0;
    if (passwordCriteria.hasLength) score++;
    if (passwordCriteria.hasUpper) score++;
    if (passwordCriteria.hasNumber) score++;
    if (passwordCriteria.hasSpecial) score++;
    return score;
  }, [passwordCriteria]);

  const getStrengthLabel = () => {
    if (password.length === 0) return { label: 'Empty', color: 'bg-white/10' };
    if (passwordScore <= 1) return { label: 'Weak', color: 'bg-rose-500' };
    if (passwordScore === 2 || passwordScore === 3) return { label: 'Medium', color: 'bg-amber-500' };
    return { label: 'Strong', color: 'bg-emerald-500' };
  };

  const isPasswordValid = passwordCriteria.hasLength && passwordCriteria.hasUpper && passwordCriteria.hasNumber;

  const kiitEmailPattern = /^([0-9]{6,12}|[a-zA-Z0-9._%+-]+)@(elabs\.)?kiit\.ac\.in$/i;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const trimmedEmail = email.trim();
    if (!kiitEmailPattern.test(trimmedEmail)) {
      setErrorMessage('Registration is restricted to official KIIT student roll numbers (e.g. 21051234@kiit.ac.in).');
      return;
    }

    if (!isPasswordValid) {
      setErrorMessage('Please satisfy the minimum password requirements.');
      return;
    }

    setLoading(true);

    try {
      await register({ name, email: trimmedEmail, password });
      toast.success('Account created successfully! Welcome to E Labs.');
      navigate('/');
    } catch (err) {
      setErrorMessage(err.message || 'Registration failed.');
      toast.error(err.message || 'Failed to create account.');
    } finally {
      setLoading(false);
    }
  };

  const strength = getStrengthLabel();

  return (
    <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center px-4 py-16 relative bg-[#08090d] text-white overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[400px] bg-gradient-to-tr from-amber-600/15 via-orange-600/10 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="w-full max-w-md p-8 sm:p-10 rounded-3xl bg-[#0f1118] border border-white/10 hover:border-orange-500/40 shadow-2xl transition-all relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600" />

        <div className="text-center mb-8">
          <div className="mb-4 flex items-center justify-center">
            <CircularLogo size="lg" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Create Profile
          </h1>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">
            Join E Labs &middot; KIIT University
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
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-orange-500 text-white placeholder:text-slate-600 transition-all"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                KIIT Student Email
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
              Must be your official KIIT university roll number email.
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

            {/* Password Strength Checklist */}
            {password.length > 0 && (
              <div className="mt-3.5 space-y-2 p-3.5 rounded-2xl bg-black/40 border border-white/5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-400">Password Strength</span>
                  <span className="font-extrabold text-white">
                    {strength.label}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 h-1.5 w-full">
                  <div className={`rounded-full transition-colors ${passwordScore >= 1 ? strength.color : 'bg-white/10'}`} />
                  <div className={`rounded-full transition-colors ${passwordScore >= 2 ? strength.color : 'bg-white/10'}`} />
                  <div className={`rounded-full transition-colors ${passwordScore >= 3 ? strength.color : 'bg-white/10'}`} />
                  <div className={`rounded-full transition-colors ${passwordScore >= 4 ? strength.color : 'bg-white/10'}`} />
                </div>

                <div className="pt-2 grid grid-cols-2 gap-1 text-[11px] font-medium text-slate-400">
                  <div className="flex items-center gap-1.5">
                    {passwordCriteria.hasLength ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-slate-600" />}
                    <span>Min 8 chars</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {passwordCriteria.hasUpper ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-slate-600" />}
                    <span>1 uppercase</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {passwordCriteria.hasNumber ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-slate-600" />}
                    <span>1 number</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {passwordCriteria.hasSpecial ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-slate-600" />}
                    <span>1 symbol</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3.5 px-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-sm rounded-2xl shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Creating Profile...' : 'Complete Registration'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="mt-8 text-center text-xs text-slate-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-bold text-orange-400 hover:underline"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
