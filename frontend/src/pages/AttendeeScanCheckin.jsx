import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { attendanceApi, registrationApi } from '../api/client';
import checkinBg from '../assets/checkin-bg.jpg';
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

  // Auto-record if opened directly via native phone camera scan (URL parameters ?eventId=...&token=...)
  useEffect(() => {
    const urlEventId = searchParams.get('eventId');
    const urlToken = searchParams.get('token');

    if (urlEventId && urlToken) {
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
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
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

    await stopCamera();
    await submitCheckIn(eventId, token);
  };

  const startCamera = async (cameraIdOverride = null) => {
    try {
      await stopCamera();
      const devices = await Html5Qrcode.getCameras();
      if (!devices || devices.length === 0) {
        toast.error('No camera found on this device.');
        return;
      }
      setCameras(devices);

      // Prefer back camera on mobile if available, otherwise first available (laptop webcam)
      const backCam = devices.find((d) => /back|rear|environment/i.test(d.label));
      const targetId = cameraIdOverride || selectedCameraId || (backCam ? backCam.id : devices[0].id);
      setSelectedCameraId(targetId);

      const html5QrCode = new Html5Qrcode('qr-reader-container');
      scannerRef.current = html5QrCode;
      setCameraActive(true);

      await html5QrCode.start(
        targetId,
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          parseAndCheckIn(decodedText);
        },
        () => {}
      );
    } catch (err) {
      setCameraActive(false);
      toast.error('Camera permission denied or unavailable. You can still upload a QR image.');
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

  const handleQrImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const html5QrCode = new Html5Qrcode('qr-file-reader-hidden');
      const decodedText = await html5QrCode.scanFile(file, true);
      let eventId = '';
      let token = '';
      try {
        const parsed = JSON.parse(decodedText);
        if (parsed.type === 'ELABS_ATTENDANCE' && parsed.eventId && parsed.token) {
          eventId = parsed.eventId;
          token = parsed.token;
        }
      } catch {
        const urlMatch = decodedText.match(/token=([a-zA-Z0-9]+)/);
        const eventMatch = decodedText.match(/events?\/([a-zA-Z0-9-]+)/);
        if (urlMatch && eventMatch) {
          token = urlMatch[1];
          eventId = eventMatch[1];
        }
      }
      if (!eventId || !token) {
        toast.error('Unrecognized QR code in image. Please upload a valid eLabs Event Room QR.');
        return;
      }
      await submitCheckIn(eventId, token);
    } catch (err) {
      toast.error('Could not read a QR code from that image.');
    }
  };

  return (
    <div
      className="min-h-[calc(100vh-5rem)] w-full py-10 md:py-16 px-4 sm:px-6 bg-[#0B0B0C] bg-repeat relative"
      style={{
        backgroundImage: `linear-gradient(rgba(11, 11, 12, 0.72), rgba(11, 11, 12, 0.82)), url(${checkinBg})`,
        backgroundSize: '420px auto',
      }}
    >
      <div className="max-w-3xl mx-auto w-full">
      <button
        type="button"
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#121214] border border-[#292929] hover:border-[#FF6A00] text-xs font-bold text-[#F5F5F5] hover:text-[#FF6A00] mb-6 transition-all cursor-pointer uppercase tracking-wider"
      >
        <ArrowLeft className="w-4 h-4" /> Go Back
      </button>

      <div className="bg-[#121214]/95 backdrop-blur-md border-2 border-[#292929] rounded-3xl p-6 sm:p-10 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)] relative overflow-hidden">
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
            {/* Camera & Upload Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={() => startCamera()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] text-[#0B0B0C] text-xs font-bold shadow-lg shadow-[#FF6A00]/20 cursor-pointer transition-all"
                >
                  <Camera className="w-4 h-4" />
                  <span>Start Camera Scan</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold cursor-pointer transition-all"
                  >
                    <span>Stop Camera</span>
                  </button>
                  {cameras.length > 1 && (
                    <button
                      type="button"
                      onClick={switchCamera}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#18181A] border border-[#292929] hover:border-[#FF6A00] text-[#F5F5F5] text-xs font-bold cursor-pointer transition-all"
                    >
                      <Camera className="w-4 h-4 text-[#FF6A00]" />
                      <span>Switch Front / Back Camera</span>
                    </button>
                  )}
                </>
              )}

              <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#18181A] hover:bg-[#222226] border border-[#292929] hover:border-[#FF6A00] text-xs font-bold text-[#F5F5F5] cursor-pointer transition-all">
                <Sparkles className="w-4 h-4 text-[#FF6A00]" />
                <span>Upload QR Image from Device</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleQrImageUpload}
                  className="hidden"
                />
              </label>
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
                            toast.info(`Selected "${reg.event_title}" — enter the Room Token below.`);
                          }}
                          className={`flex-1 py-2 px-3 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                            manualEventId === reg.event_id
                              ? 'bg-[#FF6A00] text-[#0B0B0C]'
                              : 'bg-[#121214] hover:bg-[#FF6A00] text-[#F5F5F5] hover:text-[#0B0B0C] border border-[#292929]'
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
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] hover:from-[#e55f00] hover:to-[#e57d2a] text-black font-bold text-xs shadow-md transition-all cursor-pointer"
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
