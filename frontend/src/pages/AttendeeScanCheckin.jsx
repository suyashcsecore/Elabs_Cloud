import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { attendanceApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import confetti from 'canvas-confetti';
import {
  Camera,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Sparkles,
  Ticket,
  Calendar,
} from 'lucide-react';

export default function AttendeeScanCheckin() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const [scanning, setScanning] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [successResult, setSuccessResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [manualToken, setManualToken] = useState('');
  const [manualEventId, setManualEventId] = useState('');

  const scannerRef = useRef(null);

  // Auto-record if opened directly via native phone camera scan (URL parameters ?eventId=...&token=...)
  useEffect(() => {
    const urlEventId = searchParams.get('eventId');
    const urlToken = searchParams.get('token');

    if (urlEventId && urlToken) {
      submitCheckIn(urlEventId, urlToken);
    }
  }, [searchParams]);

  useEffect(() => {
    // Initialize html5-qrcode scanner
    const scanner = new Html5QrcodeScanner(
      'qr-reader-container',
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        rememberLastUsedCamera: true,
      },
      false
    );

    scannerRef.current = scanner;

    const handleSuccess = async (decodedText) => {
      try {
        let eventId = '';
        let token = '';

        // Check if QR encoded as structured JSON
        try {
          const parsed = JSON.parse(decodedText);
          if (parsed.type === 'ELABS_ATTENDANCE' && parsed.eventId && parsed.token) {
            eventId = parsed.eventId;
            token = parsed.token;
          }
        } catch (e) {
          // If raw URL or string, attempt to extract params
          const urlMatch = decodedText.match(/token=([a-zA-Z0-9]+)/);
          const eventMatch = decodedText.match(/events?\/([a-zA-Z0-9-]+)/);
          if (urlMatch && eventMatch) {
            token = urlMatch[1];
            eventId = eventMatch[1];
          }
        }

        if (!eventId || !token) {
          toast.error('Unrecognized QR code format. Please scan an active eLabs Event Room QR.');
          return;
        }

        // Pause scanning while recording attendance
        scanner.pause(true);
        await submitCheckIn(eventId, token);
      } catch (err) {
        toast.error('Error processing scanned code.');
      }
    };

    const handleError = (err) => {
      // Ignore routine frame parsing misses
    };

    scanner.render(handleSuccess, handleError);

    return () => {
      scanner.clear().catch(() => {});
    };
  }, []);

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#ea580c', '#f59e0b', '#6366f1', '#10b981'],
      });
    } catch (e) {}
  };

  const submitCheckIn = async (eventId, token) => {
    setCheckingIn(true);
    setErrorMsg('');
    try {
      const res = await attendanceApi.checkIn(eventId, token);
      triggerConfetti();
      setSuccessResult(res.data);
      setScanning(false);
      toast.success(res.data.message || 'Attendance verified!');
    } catch (err) {
      setErrorMsg(err.message || 'Check-in failed. Please verify your registration.');
      toast.error(err.message || 'Check-in failed.');
      // Resume camera
      scannerRef.current?.resume?.();
    } finally {
      setCheckingIn(false);
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!manualEventId.trim() || !manualToken.trim()) {
      toast.error('Please enter both Event ID and Token.');
      return;
    }
    await submitCheckIn(manualEventId.trim(), manualToken.trim());
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 md:py-16">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-orange-500 mb-6 transition-colors uppercase tracking-wider"
      >
        <ArrowLeft className="w-4 h-4" /> Go Back
      </button>

      <div className="glass-panel rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 via-amber-500 to-indigo-500" />

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white mb-4 shadow-lg shadow-orange-500/25">
            <Camera className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Event Check-In Scanner
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            Point your camera at the live QR code projected in your event room to record immediate attendance.
          </p>
        </div>

        {errorMsg && (
          <div className="p-4 mb-6 text-sm text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 rounded-2xl flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successResult ? (
          <div className="text-center py-6 space-y-5 animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                Attendance Recorded
              </span>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-3">
                {successResult.eventTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Verified at: {new Date(successResult.attendedAt || Date.now()).toLocaleTimeString()}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/60 max-w-sm mx-auto text-left text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Status:</span>
                <span className="font-bold text-emerald-600">Present</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Seat Verification:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">Confirmed (ACID)</span>
              </div>
            </div>

            <button
              onClick={() => {
                setSuccessResult(null);
                setScanning(true);
                scannerRef.current?.resume?.();
              }}
              className="px-6 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-lg shadow-orange-500/25 transition-all cursor-pointer"
            >
              Scan Another Code
            </button>
          </div>
        ) : (
          <div>
            {/* HTML5 QR Camera Container */}
            <div
              id="qr-reader-container"
              className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 mb-6 bg-slate-900"
            />

            {checkingIn && (
              <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/30 text-orange-600 dark:text-orange-400 text-center text-sm font-bold animate-pulse mb-6">
                Verifying token and locking attendance in database...
              </div>
            )}

            {/* Manual token input fallback for devices without webcam permissions */}
            <details className="mt-6 border-t border-slate-200/80 dark:border-slate-800/80 pt-4">
              <summary className="text-xs font-bold text-slate-500 hover:text-orange-500 cursor-pointer text-center">
                Can't use your camera? Click for Manual Entry
              </summary>
              <form onSubmit={handleManualSubmit} className="mt-4 space-y-3">
                <input
                  type="text"
                  placeholder="Event ID (UUID)"
                  value={manualEventId}
                  onChange={(e) => setManualEventId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/60 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/80 text-xs dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Room Attendance Token"
                  value={manualToken}
                  onChange={(e) => setManualToken(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/60 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/80 text-xs dark:text-white"
                />
                <button
                  type="submit"
                  disabled={checkingIn}
                  className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                >
                  Verify Manually
                </button>
              </form>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}
