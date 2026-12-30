import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { eventApi, registrationApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Calendar,
  MapPin,
  Users,
  Clock,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  LogIn,
  Hourglass,
  Sparkles,
  Ticket,
  Lock,
  Share2,
  Radio,
  QrCode,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import Skeleton from '../components/Skeleton';

export default function EventDetail() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isStudent } = useAuth();
  const toast = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reminder, setReminder] = useState(null);
  useEffect(() => {
    if (!isStudent) return;
    let active = true;
    registrationApi.reminder(eventId).then(data => {
      if (active) setReminder({...data, eventId});
    }).catch(() => {});
    return () => {active = false;};
  }, [eventId, isStudent, user?.id]);

  async function toggleReminder() {
    try {
      const data = await registrationApi.reminder(eventId, reminder.due ? 'DELETE' : 'POST');
      setReminder({...data,eventId});
      toast.success(data.due ? 'Reminder requested. No seat reserved.' : 'Reminder cancelled.');
    } catch (err) {
      toast.error(err.message);
    }
  }

  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');
  const [isPastDeadline, setIsPastDeadline] = useState(false);

  const fetchEvent = async () => {
    try {
      const res = await eventApi.getById(eventId);
      setEvent(res.data?.event || null);
    } catch (err) {
      toast.error(err.message || 'Failed to load event details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [eventId]);

  // Live countdown timer to registration deadline
  useEffect(() => {
    if (!event?.registration_deadline) return;

    const updateTimer = () => {
      const now = new Date().getTime();
      const target = new Date(event.registration_deadline).getTime();
      const difference = target - now;

      if (difference <= 0) {
        setIsPastDeadline(true);
        setTimeLeft('Registration Closed');
        return;
      }

      setIsPastDeadline(false);
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s remaining`);
      } else {
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s remaining`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [event?.registration_deadline]);

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.65 },
        colors: ['#6366f1', '#8b5cf6', '#ec4899', '#10b981'],
      });
    } catch (e) {
      // safe fallback if canvas is restricted
    }
  };

  const handleRegister = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in or create an account to register.');
      navigate('/login');
      return;
    }

    setSubmitting(true);
    try {
      await registrationApi.register(eventId);
      setReminder(null);
      triggerConfetti();
      toast.success('Seat confirmed! Your registration was saved atomically.');
      await fetchEvent();
    } catch (err) {
      if (err.code === 'EVENT_FULL' || err.status === 409) {
        toast.error('This event just reached maximum capacity. No seats available.');
      } else {
        toast.error(err.message || 'Registration failed.');
      }
      await fetchEvent(); // refresh live seat count
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!window.confirm('Are you sure you want to cancel your seat reservation?')) return;

    setSubmitting(true);
    try {
      await registrationApi.cancel(eventId);
      toast.success('Your seat has been released.');
      await fetchEvent();
    } catch (err) {
      toast.error(err.message || 'Cancellation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    toast.success('Event link copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <Skeleton className="h-6 w-36 rounded-xl" />
        <div className="bg-[#121214] border border-[#292929] rounded-3xl p-8 sm:p-12 space-y-8 w-full">
          <Skeleton className="h-8 w-1/4 rounded-xl" />
          <Skeleton className="h-12 w-3/4 rounded-2xl" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <div className="bg-[#121214] border border-[#292929] rounded-3xl p-10 shadow-2xl">
          <h2 className="text-2xl font-black text-[#F5F5F5] mb-2">Event Not Found</h2>
          <p className="text-[#A3A3A3] mb-8 text-sm">
            The requested event could not be found or has been taken down by an organizer.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm text-black bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] hover:from-[#e55f00] hover:to-[#e57d2a] shadow-lg shadow-[#FF6A00]/20 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  const isFull = event.remaining_seats <= 0;
  const isRegistered = event.is_user_registered;

  const renderActionButton = () => {
    if (!isAuthenticated) {
      return (
        <button
          onClick={() => navigate('/login')}
          className="w-full inline-flex items-center justify-center gap-2.5 py-4 rounded-2xl font-bold text-black bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] hover:from-[#e55f00] hover:to-[#e57d2a] shadow-xl shadow-[#FF6A00]/25 hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          <LogIn className="w-5 h-5" />
          <span>Login to Register</span>
        </button>
      );
    }

    if (isRegistered) {
      return (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 shadow-sm">
          <div className="flex items-center gap-3.5 text-emerald-300 font-bold text-sm">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-[#F5F5F5]">Your seat is confirmed!</p>
              <p className="text-xs font-normal text-emerald-300/80">You hold an active reservation for this session.</p>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Link
              to={`/events/${eventId}/room`}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-black bg-[#FF6A00] hover:bg-[#FF8C32] rounded-2xl transition-all shadow-md shadow-[#FF6A00]/20"
            >
              <Radio className="w-4 h-4 animate-pulse" />
              <span>Enter Event Room</span>
            </Link>
            <button
              onClick={handleCancelRegistration}
              disabled={submitting || isPastDeadline}
              className="px-4 py-2.5 text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-2xl hover:bg-rose-500/20 transition-all disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Cancelling...' : 'Cancel'}
            </button>
          </div>
        </div>
      );
    }

    if (isPastDeadline) {
      return (
        <div className="w-full py-4 rounded-2xl font-bold text-[#A3A3A3] bg-[#18181A] border border-[#292929] cursor-not-allowed text-center flex items-center justify-center gap-2">
          <Lock className="w-4 h-4" />
          <span>Registration Closed &middot; Deadline Passed</span>
        </div>
      );
    }

    if (isFull) {
      return (
        <div className="w-full py-4 rounded-2xl font-bold text-rose-400 bg-rose-500/10 border border-rose-500/30 cursor-not-allowed text-center flex items-center justify-center gap-2">
          <Ticket className="w-4 h-4" />
          <span>Event Full &middot; 0 Seats Available</span>
        </div>
      );
    }

    return (
      <>
      <button
        onClick={handleRegister}
        disabled={submitting}
        className="w-full py-4 rounded-2xl font-extrabold text-black bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] hover:from-[#e55f00] hover:to-[#e57d2a] shadow-xl shadow-[#FF6A00]/25 hover:shadow-[#FF6A00]/40 hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 text-base"
      >
        <Sparkles className="w-5 h-5 text-black" />
        <span>{submitting ? 'Securing Row-Lock & Reserving...' : 'Register Now (Instant Confirmation)'}</span>
      </button>
      {reminder?.enabled && reminder.eventId === eventId && isStudent &&
        (reminder.due || Date.parse(event.registration_deadline) > Date.now() + 3600000) && (
        <button className="mt-3 w-full text-sm underline" disabled={submitting} onClick={toggleReminder}>
          {reminder.due ? 'Cancel email reminder' : 'Remind me by email in 1 hour'}
        </button>
      )}
      </>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      {/* Back button and share */}
      <div className="flex items-center justify-between mb-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#A3A3A3] hover:text-[#FF6A00] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all events</span>
        </Link>
        <button
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#121214] border border-[#292929] text-[#A3A3A3] hover:text-[#FF6A00] hover:border-[#FF6A00]/50 transition-colors cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share</span>
        </button>
      </div>

      <div className="bg-[#121214] border border-[#292929] rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
        {/* Subtle Ambient Glow inside card */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-[#FF6A00]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Category & Status */}
        <div className="flex items-center justify-between gap-3 mb-6 relative z-10">
          <span className="text-xs font-black uppercase tracking-wider text-[#FF6A00] bg-[#FF6A00]/10 px-3.5 py-1.5 rounded-xl border border-[#FF6A00]/20">
            {event.category || 'General'}
          </span>

          <div className="flex items-center gap-2">
            {(user?.role === 'ORGANIZER' || user?.role === 'ADMIN') && (
              <Link
                to={`/events/${event.id}/room`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] hover:from-[#e55f00] hover:to-[#e57d2a] shadow-md shadow-[#FF6A00]/20 transition-all cursor-pointer"
              >
                <Radio className="w-3.5 h-3.5 text-black animate-pulse" />
                <span>Open Live Room & QR</span>
              </Link>
            )}

            <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#18181A] text-[#A3A3A3] border border-[#292929]">
              Status: {event.status}
            </span>
          </div>
        </div>

        {/* Title & Organizer */}
        <h1 className="text-3xl sm:text-5xl font-black text-[#F5F5F5] mb-4 tracking-tight leading-tight relative z-10">
          {event.title}
        </h1>

        <div className="text-sm text-[#A3A3A3] mb-8 relative z-10">
          Organized by <span className="font-bold text-[#F5F5F5]">{event.organizer_name}</span>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 p-6 rounded-2xl bg-[#18181A] border border-[#292929] mb-8 relative z-10">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3] mb-1 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#FF6A00]" /> Start Time
            </div>
            <div className="text-sm font-extrabold text-[#F5F5F5]">
              {new Date(event.start_at).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3] mb-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#FF8C32]" /> End Time
            </div>
            <div className="text-sm font-extrabold text-[#F5F5F5]">
              {new Date(event.end_at).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3] mb-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#FF6A00]" /> Location
            </div>
            <div className="text-sm font-extrabold text-[#F5F5F5] truncate">
              {event.location}
            </div>
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3] mb-1 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-emerald-400" /> Available Seats
            </div>
            <div className="text-sm font-extrabold">
              <span className={isFull ? 'text-rose-400' : 'text-emerald-400'}>
                {event.remaining_seats}
              </span>{' '}
              <span className="text-[#A3A3A3] font-normal">/ {event.capacity}</span>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mb-8 relative z-10">
          <h2 className="text-lg font-black text-[#F5F5F5] mb-3">About this Event</h2>
          <div className="text-[#A3A3A3] text-sm sm:text-base leading-relaxed whitespace-pre-line bg-[#18181A] p-5 rounded-2xl border border-[#292929]">
            {event.description}
          </div>
        </div>

        {/* Live Countdown Banner */}
        <div
          className={`flex items-center gap-3.5 p-4 sm:p-5 rounded-2xl mb-8 border transition-all relative z-10 ${
            isPastDeadline
              ? 'bg-rose-500/10 border-rose-500/20 text-rose-300'
              : 'bg-[#FF6A00]/10 border-[#FF6A00]/25 text-[#FF8C32]'
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-[#18181A] border border-[#292929] flex items-center justify-center flex-shrink-0">
            <Hourglass className={`w-5 h-5 ${isPastDeadline ? 'text-rose-400' : 'text-[#FF6A00] animate-pulse'}`} />
          </div>
          <div className="text-sm">
            <span className="font-extrabold block text-base text-[#F5F5F5]">{timeLeft}</span>
            <span className="text-xs text-[#A3A3A3] block mt-0.5">
              Registration cutoff: {new Date(event.registration_deadline).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Action Button Section with all states */}
        <div className="relative z-10">{renderActionButton()}</div>
      </div>
    </div>
  );
}
