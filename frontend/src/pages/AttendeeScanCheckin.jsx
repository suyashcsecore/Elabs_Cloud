import React, { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { attendanceApi, registrationApi } from '../api/client';
import CheckInBlackHole from '../components/CheckInBlackHole';
import NavGlowButton from '../components/NavGlowButton';
import './attendee-scan-checkin.css';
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

  const [checkingIn, setCheckingIn] = useState(false);
  const [successResult, setSuccessResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [manualToken, setManualToken] = useState('');
  const [manualEventId, setManualEventId] = useState('');
  const [myEvents, setMyEvents] = useState([]);

  useEffect(() => {
    registrationApi.getMyRegistrations()
      .then((res) => {
        const list = res.data?.registrations || [];
        setMyEvents(list.filter((r) => r.status === 'ACTIVE'));
      })
      .catch(() => {});
  }, []);

  const scannerRef = useRef(null);
  const imageInputRef = useRef(null);
  const cameraTask = useRef(null);
  const mounted = useRef(false);
  const pendingCheckIn = useRef(false);
  const handledLink = useRef(null);
  const [cameraBusy, setCameraBusy] = useState(false);

  // Auto-record if opened directly via native phone camera scan (URL parameters ?eventId=...&token=...)
  useEffect(() => {
    const urlEventId = searchParams.get('eventId');
    const urlToken = searchParams.get('token');

    const key = JSON.stringify([urlEventId, urlToken]);
    if (urlEventId && urlToken && handledLink.current !== key) {
      handledLink.current = key;
      submitCheckIn(urlEventId, urlToken);
    }
  }, [searchParams]);

  const [cameras, setCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState('');
  const [cameraActive, setCameraActive] = useState(false);

  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
        scannerRef.current.clear();
      } catch {
        // ignore cleanup errors
      }
      scannerRef.current = null;
    }
    if (mounted.current) setCameraActive(false);
  };

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (cameraTask.current) {
        void cameraTask.current.finally(stopCamera);
      } else {
        void stopCamera();
      }
    };
  }, []);

  const parseAndCheckIn = async (decodedText) => {
    let eventId = '';
    let token = '';
    try {
      const parsed = JSON.parse(decodedText);
      if (parsed.type === 'ELABS_ATTENDANCE' && parsed.eventId && parsed.token) {
        eventId = parsed.eventId;
        token = parsed.token;
      }
    } catch {
      try {
        const u = new URL(decodedText);
        eventId = u.searchParams.get('eventId') || '';
        token = u.searchParams.get('token') || '';
      } catch {
        // not a full URL
      }
      if (!eventId || !token) {
        const urlMatch = decodedText.match(/token=([a-zA-Z0-9_-]+)/);
        const eventMatch = decodedText.match(/(?:eventId=|events?\/)([a-zA-Z0-9-]+)/);
        if (urlMatch && eventMatch) {
          token = urlMatch[1];
          eventId = eventMatch[1];
        }
      }
    }

    if (!eventId || !token) {
      toast.error('Unrecognized QR code format. Please scan an active Evantra Event Room QR.');
      return;
    }

    await submitCheckIn(eventId, token);
  };

  const startCamera = async (cameraIdOverride = null) => {
    if (cameraTask.current || pendingCheckIn.current) return;
    setCameraBusy(true);
    const task = openCamera(cameraIdOverride);
    cameraTask.current = task;
    try {
      await task;
    } finally {
      cameraTask.current = null;
      if (mounted.current) setCameraBusy(false);
    }
  };

  const openCamera = async (cameraIdOverride) => {
    try {
      await stopCamera();
      const devices = await Html5Qrcode.getCameras();
      if (!mounted.current) return;
      if (!devices || devices.length === 0) {
        toast.error('No camera found on this device.');
        return;
      }
      setCameras(devices);

      // Prefer back camera on mobile if available, otherwise first available (laptop webcam)
      const backCam = devices.find((d) => /back|rear|environment/i.test(d.label));
      const targetId = devices.find((device) => device.id === (cameraIdOverride || selectedCameraId))?.id
        || backCam?.id || devices[0].id;
      setSelectedCameraId(targetId);

      const html5QrCode = new Html5Qrcode('qr-reader-container');
      scannerRef.current = html5QrCode;
      flushSync(() => setCameraActive(true));

      let lastDecodedText;
      await html5QrCode.start(
        targetId,
        { fps: 10, qrbox: (width, height) => {
          const size = Math.floor(Math.min(width, height, 320) * 0.8);
          return { width: size, height: size };
        } },
        (decodedText) => {
          if (!mounted.current || pendingCheckIn.current || decodedText === lastDecodedText) return;
          lastDecodedText = decodedText;
          void parseAndCheckIn(decodedText);
        },
        () => {}
      );
    } catch (err) {
      await stopCamera();
      if (mounted.current) toast.error('Camera permission denied or unavailable. You can still upload a QR image.');
    }
  };

  const switchCamera = async () => {
    if (cameras.length < 2) return;
    const currentIdx = cameras.findIndex((c) => c.id === selectedCameraId);
    const nextCam = cameras[(currentIdx + 1) % cameras.length];
    await startCamera(nextCam.id);
  };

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
    if (pendingCheckIn.current) return;
    pendingCheckIn.current = true;
    setCheckingIn(true);
    setErrorMsg('');
    const scanner = scannerRef.current;
    let paused = false;
    try {
      if (scanner?.isScanning) {
        scanner.pause();
        paused = true;
      }
      const res = await attendanceApi.checkIn(eventId, token);
      if (!mounted.current) return;
      await cameraTask.current;
      await stopCamera();
      if (!mounted.current) return;
      triggerConfetti();
      setSuccessResult(res.data);
      toast.success(res.data.message || 'Attendance verified!');
    } catch (err) {
      if (!mounted.current) return;
      setErrorMsg(err.message || 'Check-in failed. Please verify your registration.');
      toast.error(err.message || 'Check-in failed.');
      if (paused && scannerRef.current === scanner) scanner.resume();
    } finally {
      pendingCheckIn.current = false;
      if (mounted.current) setCheckingIn(false);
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

  const handleQrImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const html5QrCode = new Html5Qrcode('qr-file-reader-hidden');
      const decodedText = await html5QrCode.scanFile(file, false);
      if (mounted.current) await parseAndCheckIn(decodedText);
    } catch (err) {
      if (mounted.current) toast.error('Could not read a QR code from that image.');
    }
  };

  return (
    <div className="relative isolate min-h-[calc(100svh-5rem)] w-full bg-black px-4 py-10 sm:px-6 md:py-16">
      <CheckInBlackHole />
      <div className="relative max-w-3xl mx-auto w-full">
      <NavGlowButton
        always
        glowColor="green"
        type="button"
        onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))}
        className="mb-6 min-h-9 px-4 py-2 text-xs font-bold uppercase"
      >
        <ArrowLeft className="w-4 h-4" /> Go Back
      </NavGlowButton>

      <div className="bg-[#121214]/80 backdrop-blur-sm border border-[#292929] rounded-3xl p-6 sm:p-10 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)] relative">
        <span className="check-in-card-light" aria-hidden="true" />

        <div className="text-center mb-8">
          <div className="check-in-camera-badge" aria-hidden="true">
            <Camera size={26} strokeWidth={1.5} />
            <span className="check-in-camera-sweep" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Event Check-In Scanner
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-md mx-auto">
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
              <h2 className="text-2xl font-black text-white mt-3">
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
              }}
              className="shiny-button shiny-button--orange px-6 py-3 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
            >
              Scan Another Code
            </button>
          </div>
        ) : (
          <div>
            {/* Camera & Upload Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={() => startCamera()}
                  disabled={cameraBusy || checkingIn}
                  className="shiny-button shiny-button--orange inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold cursor-pointer transition-all"
                >
                  <Camera className="w-4 h-4" />
                  <span>Start Camera Scan</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={stopCamera}
                    disabled={cameraBusy || checkingIn}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold cursor-pointer transition-all"
                  >
                    <span>Stop Camera</span>
                  </button>
                  {cameras.length > 1 && (
                    <button
                      type="button"
                      onClick={switchCamera}
                      disabled={cameraBusy || checkingIn}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#18181A] border border-[#292929] hover:border-[#FF6A00] text-[#F5F5F5] text-xs font-bold cursor-pointer transition-all"
                    >
                      <Camera className="w-4 h-4 text-[#FF6A00]" />
                      <span>Switch Front / Back Camera</span>
                    </button>
                  )}
                </>
              )}

              <NavGlowButton
                type="button"
                always
                glowColor="purple"
                disabled={cameraBusy || checkingIn}
                onClick={() => imageInputRef.current?.click()}
                className="px-5 py-2.5 text-xs font-bold"
              >
                <Sparkles className="h-4 w-4 text-purple-300" aria-hidden="true" />
                <span>Upload QR Image from Device</span>
              </NavGlowButton>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={handleQrImageUpload}
                disabled={cameraBusy || checkingIn}
                hidden
              />
            </div>

            {/* HTML5 QR Camera Container */}
            <div
              id="qr-reader-container"
              className={`rounded-2xl overflow-hidden border border-[#292929] mb-6 bg-[#18181A] ${cameraActive ? 'min-h-[280px]' : 'hidden'}`}
            />
            <div id="qr-file-reader-hidden" className="hidden" />

            {checkingIn && (
              <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/30 text-orange-600 dark:text-orange-400 text-center text-sm font-bold animate-pulse mb-6">
                Verifying token and locking attendance in database...
              </div>
            )}

            {/* Quick Select from Registered Events */}
            {myEvents.length > 0 && (
              <div className="mb-6 p-4 rounded-2xl bg-[#121214] border border-[#292929] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#FF6A00] flex items-center gap-1.5">
                    <Ticket className="w-3.5 h-3.5" /> Your Registered Events
                  </span>
                  <span className="text-[11px] text-[#A3A3A3]">Click to auto-fill Event ID</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {myEvents.map((reg) => (
                    <div
                      key={reg.id}
                      className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                        manualEventId === reg.event_id
                          ? 'bg-[#FF6A00]/10 border-[#FF6A00] text-[#F5F5F5]'
                          : 'bg-[#18181A] border-[#292929] hover:border-[#FF6A00]/50 text-[#F5F5F5]'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold truncate">{reg.event_title}</div>
                        <div className="text-[11px] text-[#A3A3A3] mt-1 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#FF6A00]" />
                          {new Date(reg.start_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setManualEventId(reg.event_id);
                            toast.info(`Selected "${reg.event_title}" - enter the Room Token below.`);
                          }}
                          className={`flex-1 py-2 px-3 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                            manualEventId === reg.event_id
                              ? 'shiny-button shiny-button--orange shiny-button--selected'
                              : 'shiny-button shiny-button--orange bg-[#121214] text-[#F5F5F5] border border-[#292929]'
                          }`}
                        >
                          {manualEventId === reg.event_id ? 'Selected' : 'Select Event'}
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/events/${reg.event_id}/room`)}
                          className="py-2 px-3 rounded-lg text-[11px] font-semibold bg-[#121214] hover:bg-[#222226] text-[#A3A3A3] hover:text-[#F5F5F5] border border-[#292929] transition-all cursor-pointer"
                        >
                          Live Room
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Manual token input fallback for devices without webcam permissions */}
            <details open className="mt-6 border-t border-[#292929] pt-4">
              <summary className="text-xs font-bold text-[#A3A3A3] hover:text-[#FF6A00] cursor-pointer text-center">
                Manual Room Token Check-In
              </summary>
              <form onSubmit={handleManualSubmit} className="mt-4 space-y-3">
                <input
                  type="text"
                  placeholder="Event ID (UUID)"
                  value={manualEventId}
                  onChange={(e) => setManualEventId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#18181A] border border-[#292929] focus:border-[#FF6A00] text-xs text-[#F5F5F5] outline-none"
                />
                <input
                  type="text"
                  placeholder="Room Attendance Token"
                  value={manualToken}
                  onChange={(e) => setManualToken(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#18181A] border border-[#292929] focus:border-[#FF6A00] text-xs text-[#F5F5F5] outline-none"
                />
                <button
                  type="submit"
                  disabled={checkingIn}
                  className="shiny-button shiny-button--orange w-full py-2.5 font-bold text-xs transition-all cursor-pointer"
                >
                  Verify & Check In
                </button>
              </form>
            </details>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
