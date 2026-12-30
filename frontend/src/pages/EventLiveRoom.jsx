import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { attendanceApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import QRCode from 'qrcode';
import {
  QrCode,
  Users,
  RefreshCw,
  ArrowLeft,
  Maximize2,
  Radio,
  Clock,
  Sparkles,
  Award,
} from 'lucide-react';
import Skeleton from '../components/Skeleton';
import { certificateApi } from '../api/client';
import CertificateDesigner from '../components/CertificateDesigner';

export default function EventLiveRoom() {
  const { eventId } = useParams();
  const { user } = useAuth();
  const toast = useToast();

  const [roomData, setRoomData] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const projector = useRef(null);
  const roll = useRef(null);
  const [refreshingToken, setRefreshingToken] = useState(false);
  const [issuingCerts, setIssuingCerts] = useState(false);
  const [emailAt, setEmailAt] = useState('');
  const [template, setTemplate] = useState(null);
  const [replace, setReplace] = useState(false);
  const [rolls, setRolls] = useState({});


  const handleIssueCertificates = async () => {
    if (totalAttended === 0) {
      toast.error('No verified attendees to issue certificates to.');
      return;
    }
    if (emailAt && !(Date.parse(emailAt) > Date.now())) {
      toast.error('Choose a future email time or clear it to queue immediately.');
      return;
    }
    if (!window.confirm(`${template && replace ? 'Update existing designs and issue missing certificates for' : 'Issue missing certificates for'} ${totalAttended} attendees?`)) {
      return;
    }
    try {
      setIssuingCerts(true);
      const res = await certificateApi.issueForEvent(eventId, template, Boolean(template && replace), rolls, emailAt ? new Date(emailAt).toISOString() : null);
      toast.success(res.message || 'Certificates successfully issued!');
    } catch (err) {
      toast.error(err.message || 'Failed to issue certificates.');
    } finally {
      setIssuingCerts(false);
    }
  };

  const fetchRoom = async () => {
    try {
      const res = await attendanceApi.openRoom(eventId);
      setRoomData(res.data);
      if (res.data?.attendanceToken) {
        generateQr(res.data.attendanceToken);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to open event attendance room.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendees = async () => {
    try {
      const res = await attendanceApi.getAttendees(eventId);
      setAttendees(res.data?.attendees || []);
    } catch (err) {
      // Background poll silently
    }
  };

  const generateQr = async (token) => {
    try {
      // Direct Web URL: Works with ANY normal phone camera app (iPhone Camera, Google Lens, Samsung Camera)
      // AND works seamlessly inside the built-in in-app scanner!
      const directUrl = `${window.location.origin}/scan?eventId=${eventId}&token=${token}`;

      const url = await QRCode.toDataURL(directUrl, {
        width: 440,
        margin: 2,
        color: {
          dark: '#08090d',
          light: '#ffffff',
        },
      });
      setQrDataUrl(url);
    } catch (err) {
      console.error('QR code generation failed:', err);
    }
  };

  const handleRefreshToken = async () => {
    setRefreshingToken(true);
    try {
      const res = await attendanceApi.refreshToken(eventId);
      const newToken = res.data?.attendanceToken;
      setRoomData((prev) => ({ ...prev, attendanceToken: newToken }));
      await generateQr(newToken);
      toast.success('Generated a fresh attendance QR code.');
    } catch (err) {
      toast.error('Failed to rotate QR token.');
    } finally {
      setRefreshingToken(false);
    }
  };

  const showProjector = async () => {
    if (!qrDataUrl) return;
    roll.current.open = false;
    const screen = projector.current;
    screen.showModal();
    try {
      await screen.firstElementChild.requestFullscreen();
    } catch {
      // The modal covers the viewport when native fullscreen is unavailable.
    }
  };

  useEffect(() => {
    const screen = projector.current;
    if (!screen) return;
    const onExit = () => {
      if (!document.fullscreenElement && screen.open) screen.close();
    };
    document.addEventListener('fullscreenchange', onExit);
    return () => document.removeEventListener('fullscreenchange', onExit);
  }, [loading]);

  useEffect(() => {
    fetchRoom();
    fetchAttendees();

    // Auto-refresh attendee roll every 4 seconds
    const interval = setInterval(() => {
      fetchAttendees();
    }, 4000);

    return () => clearInterval(interval);
  }, [eventId]);

  const totalAttended = attendees.filter((a) => a.attended).length;
  const totalRegistered = attendees.length;
  const attendanceRate = totalRegistered > 0 ? Math.round((totalAttended / totalRegistered) * 100) : 0;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="h-[460px] rounded-3xl" />
          <Skeleton className="h-[460px] rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div  className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 bg-transparent transition-colors">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <Link
            to="/organizer"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-orange-500 mb-2 transition-colors uppercase tracking-wider"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {roomData?.title || 'Live Event Room'}
            </h1>
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 animate-pulse">
              <Radio className="w-3.5 h-3.5 text-emerald-500" />
              <span>LIVE ROOM</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handleRefreshToken}
            disabled={refreshingToken}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold glass-panel text-slate-700 dark:text-slate-200 hover:text-orange-500 transition-all cursor-pointer shadow-sm"
            title="Rotate QR token to prevent stale screenshot sharing"
          >
            <RefreshCw className={`w-4 h-4 ${refreshingToken ? 'animate-spin' : ''}`} />
            <span>Rotate QR</span>
          </button>

          <button
            onClick={showProjector} disabled={!qrDataUrl}
            className="inline-flex items-center justify-center p-2.5 rounded-2xl glass-panel text-slate-700 dark:text-slate-200 hover:text-orange-500 transition-all cursor-pointer shadow-sm"
            title="Toggle Projector Fullscreen Mode"
          >
            <Maximize2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      <dialog ref={projector} aria-label="Attendance QR only. Press Escape or click to exit."
        className="fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none bg-white p-0 backdrop:bg-white">
        <button type="button" aria-label="Exit QR presentation" className="grid h-full w-full place-items-center bg-white"
          onClick={async () => {
            if (document.fullscreenElement) await document.exitFullscreen();
            projector.current?.close();
          }}>
          {qrDataUrl && <img src={qrDataUrl} alt="Attendance QR" className="w-[94vmin] h-[94vmin] object-contain" />}
        </button>
      </dialog>

      {/* Main Grid: Projector QR Screen + Live Check-In Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: QR Projector Billboard */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden flex flex-col items-center text-center">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 via-amber-500 to-indigo-500" />

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20 mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Scan to Mark Instant Attendance</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-2">
            Show this on the Projector
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mb-8">
            Participants open <strong className="text-slate-800 dark:text-slate-200">Evantra Check-In</strong> on their phone camera or scanner to verify their seat automatically.
          </p>

          {/* Rendered QR Card */}
          <div className="p-4 sm:p-6 bg-white rounded-3xl shadow-2xl border-4 border-slate-100 dark:border-slate-800 mb-8 max-w-sm w-full transition-transform hover:scale-105 duration-300">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="Event Attendance QR Code" className="w-full h-auto rounded-2xl" />
            ) : (
              <div className="w-64 h-64 bg-slate-100 animate-pulse rounded-2xl mx-auto flex items-center justify-center text-slate-400">
                Generating Code...
              </div>
            )}
            <div className="mt-3 text-center">
              <span className="text-[11px] font-mono tracking-wider font-extrabold text-slate-400 uppercase">
                TOKEN: {roomData?.attendanceToken?.slice(0, 10)}...
              </span>
            </div>
          </div>

          {/* Organizer & Admin Only: Manual Check-In Credentials (hidden in projector fullscreen) */}
          {(user?.role === 'ORGANIZER' || user?.role === 'ADMIN') && (
            <div className="w-full max-w-md p-4 rounded-2xl bg-[#121214] border border-[#292929] text-left space-y-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#FF6A00]">
                Organizer / Admin Only &middot; Manual Check-In Codes
              </div>
              <div className="flex items-center justify-between gap-2 bg-[#18181A] px-3 py-2 rounded-xl border border-[#292929]">
                <div className="min-w-0">
                  <span className="text-[10px] text-[#A3A3A3] block">Event ID (UUID)</span>
                  <span className="text-xs font-mono text-[#F5F5F5] truncate block">{eventId}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(eventId);
                    toast.success('Event ID copied!');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#FF6A00] text-[#0B0B0C] text-[10px] font-bold shrink-0 cursor-pointer"
                >
                  Copy
                </button>
              </div>
              <div className="flex items-center justify-between gap-2 bg-[#18181A] px-3 py-2 rounded-xl border border-[#292929]">
                <div className="min-w-0">
                  <span className="text-[10px] text-[#A3A3A3] block">Room Attendance Token</span>
                  <span className="text-xs font-mono text-[#F5F5F5] truncate block">{roomData?.attendanceToken || 'Loading...'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (roomData?.attendanceToken) {
                      navigator.clipboard?.writeText(roomData.attendanceToken);
                      toast.success('Room Attendance Token copied!');
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#FF6A00] text-[#0B0B0C] text-[10px] font-bold shrink-0 cursor-pointer"
                >
                  Copy
                </button>
              </div>
            </div>
          )}

          {/* Real-time stats bar (hidden in projector fullscreen) */}
          <div className="grid grid-cols-3 gap-3 w-full max-w-md">
              <div className="p-3.5 rounded-2xl bg-slate-100/70 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-700/50">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Registered</span>
                <span className="text-xl font-black text-slate-800 dark:text-white">{totalRegistered}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
                <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 block mb-1">Attended</span>
                <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">{totalAttended}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/30">
                <span className="text-[10px] uppercase font-bold text-indigo-600 dark:text-indigo-400 block mb-1">Turnout</span>
                <span className="text-xl font-black text-indigo-600 dark:text-indigo-400">{attendanceRate}%</span>
              </div>
            </div>
        </div>

        {/* Right Column: Live Attendees Roll */}
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col h-[600px]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-slate-800 mb-4">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <Users className="w-5 h-5 text-orange-500 shrink-0" />
              <span>Live Check-In Roll</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleIssueCertificates}
                disabled={issuingCerts || totalAttended === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FF6A00] hover:bg-[#FF8A30] text-black disabled:opacity-40 transition-all cursor-pointer shadow-sm"
                title="Issue Participation Certificates"
              >
                <Award className="w-3.5 h-3.5" />
                <span>{issuingCerts ? 'Issuing...' : 'Issue Certs'}</span>
              </button>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {totalAttended} of {totalRegistered} Verified
              </span>
            </div>
          </div>

          <details ref={roll} className="shrink-0 max-h-40 overflow-y-auto">
            <summary className="cursor-pointer py-3 font-semibold">
              Checked-in participants ({totalAttended})
            </summary>
            {totalAttended === 0 && <p>No check-ins yet.</p>}
            <ul className="divide-y divide-slate-500/20">
              {attendees.filter(a => a.attended).map(a => (
                <li key={a.registration_id} className="py-2 break-words">{a.name}</li>
              ))}
            </ul>
          </details>
          <label className="text-sm my-2">Email new certificates after (local time)
            <input className="block w-full border rounded p-1" type="datetime-local" value={emailAt}
              onChange={e => setEmailAt(e.target.value)} />
            <small>Leave blank to queue immediately. Portal access starts now.</small>
          </label>
          <div className="overflow-y-auto shrink-0 max-h-72">
            <CertificateDesigner attendees={attendees} rolls={rolls} setRolls={setRolls}
              date={roomData?.startAt} location={roomData?.location}
              design={template} onChange={setTemplate} title={roomData?.title || 'Event name'} />
          </div>
          {template && <label className="my-2 text-sm">
            <input type="checkbox" checked={replace} onChange={e => setReplace(e.target.checked)} /> Update existing valid certificates for checked-in attendees (keeps IDs)
          </label>}

        </div>
      </div>
    </div>
  );
}
