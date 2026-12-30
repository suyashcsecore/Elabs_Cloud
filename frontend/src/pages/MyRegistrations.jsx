import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { registrationApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import {
  Calendar,
  MapPin,
  ArrowRight,
  Bookmark,
  Ticket,
  AlertTriangle,
  X,
  Sparkles,
  CheckCircle2,
  QrCode,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import Skeleton from '../components/Skeleton';
import blueDoodleBg from '../assets/blue-doodle-bg.jpg';

export default function MyRegistrations() {
  const toast = useToast();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming' | 'past' | 'cancelled'
  const [cancellingRegistration, setCancellingRegistration] = useState(null);
  const [submittingCancel, setSubmittingCancel] = useState(false);

  const fetchRegistrations = async () => {
    try {
      const res = await registrationApi.getMyRegistrations();
      setRegistrations(res.data?.registrations || []);
    } catch (err) {
      toast.error('Failed to load your event registrations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleConfirmCancel = async () => {
    if (!cancellingRegistration) return;
    setSubmittingCancel(true);

    try {
      await registrationApi.cancel(cancellingRegistration.event_id);
      toast.success('Registration cancelled. Your seat was freed for other students.');
      setCancellingRegistration(null);
      await fetchRegistrations();
    } catch (err) {
      toast.error(err.message || 'Failed to cancel registration.');
    } finally {
      setSubmittingCancel(false);
    }
  };

  const now = new Date();

  // Filter registrations by tab
  const filteredRegistrations = registrations.filter((reg) => {
    const isCancelled = reg.registration_status === 'CANCELLED';
    const isPast = new Date(reg.end_at || reg.start_at) < now;

    if (activeTab === 'cancelled') {
      return isCancelled;
    }
    if (activeTab === 'past') {
      return !isCancelled && isPast;
    }
    return !isCancelled && !isPast;
  });

  const getTabCount = (tab) => {
    return registrations.filter((reg) => {
      const isCancelled = reg.registration_status === 'CANCELLED';
      const isPast = new Date(reg.end_at || reg.start_at) < now;

      if (tab === 'cancelled') return isCancelled;
      if (tab === 'past') return !isCancelled && isPast;
      return !isCancelled && !isPast;
    }).length;
  };

  return (
    <div
      className="min-h-[calc(100vh-5rem)] bg-[#0B0B0C] bg-repeat text-[#F5F5F5] py-12 md:py-16 relative overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(rgba(11, 11, 12, 0.72), rgba(11, 11, 12, 0.82)), url(${blueDoodleBg})`,
        backgroundSize: '360px auto',
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-8 border-b border-[#292929]">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-orange-500/10 text-orange-400 border border-orange-500/20 mb-4 shadow-sm">
              <Bookmark className="w-3.5 h-3.5" />
              <span>Student Dashboard &middot; KIIT University</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              My Event <span className="text-orange-500 italic">Registrations</span>
            </h1>
            <p className="text-slate-400 mt-2 text-sm sm:text-base max-w-xl leading-relaxed">
              Manage your confirmed seats, check attendance verification status, and view QR check-in instructions.
            </p>
          </div>

          <Link
            to="/scan"
            className="inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-orange-500/20 transition-all hover:scale-105 cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
            <span>Open Check-In Scanner</span>
          </Link>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-2 mb-8">
          {[
            { key: 'upcoming', label: 'My Registered Events' },
            { key: 'past', label: 'Past Attended' },
            { key: 'cancelled', label: 'Cancelled' },
          ].map((tab) => {
            const count = getTabCount(tab.key);
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2.5 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/25'
                    : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-white/5'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                    isActive
                      ? 'bg-black/30 text-white'
                      : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Registrations List */}
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-28 w-full rounded-3xl" count={3} />
          </div>
        ) : filteredRegistrations.length === 0 ? (
          <div className="p-16 rounded-3xl bg-[#0f1118] border border-white/10 text-center max-w-md mx-auto shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center mx-auto mb-4 border border-orange-500/20">
              <Ticket className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">
              {activeTab === 'upcoming' ? 'No Registered Events Yet' : `No ${activeTab} registrations`}
            </h3>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              {activeTab === 'upcoming'
                ? "You haven't reserved seats for any events yet. Browse our published campus workshops and hackathons to register."
                : activeTab === 'cancelled'
                ? 'No cancelled seats recorded in your account.'
                : 'You have not attended any previous events yet.'}
            </p>
            {activeTab === 'upcoming' && (
              <Link
                to="/#events"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-xs uppercase tracking-wider text-black bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] hover:opacity-90 shadow-lg shadow-orange-500/25 transition-all"
              >
                Browse & Register For Events <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRegistrations.map((reg) => {
              const isActive = reg.registration_status === 'ACTIVE';
              const isAttended = reg.attended === true;

              return (
                <div
                  key={reg.registration_id}
                  className="rounded-3xl bg-[#0f1118] border border-white/10 hover:border-orange-500/40 p-6 sm:p-7 shadow-xl hover:shadow-2xl transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden group"
                >
                  <div className="space-y-3 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-orange-400 bg-orange-500/10 px-3 py-1 rounded-xl border border-orange-500/20">
                        {reg.category}
                      </span>

                      {/* Status Badges */}
                      <span
                        className={`text-[11px] font-bold px-3 py-0.5 rounded-full border ${
                          isActive
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                        }`}
                      >
                        Seat: {reg.registration_status}
                      </span>

                      {/* Real-Time Attendance Verification Pill */}
                      {isActive && (
                        <span
                          className={`text-[11px] font-bold px-3 py-0.5 rounded-full border flex items-center gap-1.5 ${
                            isAttended
                              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                              : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                          }`}
                        >
                          {isAttended ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Attendance Verified</span>
                            </>
                          ) : (
                            <>
                              <Clock className="w-3.5 h-3.5 text-amber-400" />
                              <span>Check-In Pending</span>
                            </>
                          )}
                        </span>
                      )}
                    </div>

                    <h3 className="text-xl sm:text-2xl font-black text-white group-hover:text-orange-400 transition-colors">
                      {reg.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-400">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-orange-400" />
                        <span>
                          {new Date(reg.start_at).toLocaleDateString(undefined, {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-amber-400" />
                        <span>{reg.location || 'KIIT Campus'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3 w-full md:w-auto">
                    {isActive && activeTab === 'upcoming' && !isAttended && (
                      <Link
                        to="/scan"
                        className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-md shadow-orange-500/20 transition-all cursor-pointer"
                      >
                        <QrCode className="w-4 h-4" />
                        <span>Scan In Room</span>
                      </Link>
                    )}

                    {isActive && activeTab === 'upcoming' && (
                      <button
                        onClick={() => setCancellingRegistration(reg)}
                        className="flex-1 md:flex-none px-4 py-2.5 rounded-2xl text-xs font-bold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-colors cursor-pointer"
                      >
                        Cancel Seat
                      </button>
                    )}

                    <Link
                      to={`/events/${reg.event_id}`}
                      className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-orange-500/40 transition-all"
                    >
                      <span>Event Info</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Cancellation Confirmation Modal */}
        {cancellingRegistration && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
            <div className="bg-[#0f1118] border border-white/10 rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-8">
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
                <div className="flex items-center gap-2.5 text-rose-400 font-black text-xl">
                  <AlertTriangle className="w-6 h-6" />
                  <span>Cancel Seat Reservation</span>
                </div>
                <button
                  onClick={() => setCancellingRegistration(null)}
                  className="p-1 rounded-xl text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 mb-6 leading-relaxed">
                Are you sure you want to cancel your seat for{' '}
                <strong className="text-white">
                  "{cancellingRegistration.title}"
                </strong>
                ? Your seat will be immediately returned to the public pool for other students to register.
              </p>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCancellingRegistration(null)}
                  disabled={submittingCancel}
                  className="px-4 py-2.5 text-xs font-bold text-slate-300 hover:bg-white/5 rounded-2xl cursor-pointer"
                >
                  Keep Reservation
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCancel}
                  disabled={submittingCancel}
                  className="px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white bg-rose-600 hover:bg-rose-700 rounded-2xl shadow-lg shadow-rose-600/30 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {submittingCancel ? 'Releasing Seat...' : 'Yes, Cancel Seat'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
