import React, { useState, useEffect } from 'react';
import { certificateApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import { Award, BadgeCheck, Download, CheckCircle, ExternalLink, Calendar, MapPin, ScrollText, Sparkles } from 'lucide-react';
import Skeleton from '../components/Skeleton';
import CertificateShaderBackground from '../components/CertificateShaderBackground';
import { tiltGlass, resetGlass } from '../lib/tilt-glass';
import './my-certificates.css';

export default function MyCertificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      const res = await certificateApi.getMyCertificates();
      setCertificates(res.certificates || []);
    } catch (err) {
      toast.error('Failed to load certificates.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrintCertificate = (cert) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Certificate - ${cert.event_title}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
            body {
              font-family: 'Plus Jakarta Sans', sans-serif;
              margin: 0;
              padding: 40px;
              background-color: #0B0B0C;
              color: #F5F5F5;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 90vh;
            }
            .cert-box {
              border: 4px solid #FF6A00;
              padding: 50px;
              max-width: 800px;
              width: 100%;
              text-align: center;
              border-radius: 16px;
              background: #141414;
              box-shadow: 0 0 50px rgba(255,106,0,0.15);
              position: relative;
            }
            .title {
              font-size: 32px;
              font-weight: 800;
              letter-spacing: 2px;
              color: #FF6A00;
              text-transform: uppercase;
              margin-bottom: 8px;
            }
            .sub {
              font-size: 14px;
              color: #A3A3A3;
              letter-spacing: 1.5px;
              text-transform: uppercase;
              margin-bottom: 30px;
            }
            .recipient {
              font-size: 36px;
              font-weight: 700;
              color: #FFFFFF;
              border-bottom: 2px solid #2B2B2B;
              display: inline-block;
              padding-bottom: 8px;
              margin-bottom: 20px;
            }
            .body-text {
              font-size: 16px;
              color: #A3A3A3;
              line-height: 1.6;
              max-width: 600px;
              margin: 0 auto 30px;
            }
            .event-name {
              color: #FF8A30;
              font-weight: 600;
            }
            .code {
              font-family: monospace;
              font-size: 14px;
              color: #71717A;
              margin-top: 40px;
            }
          </style>
        </head>
        <body>
          <div class="cert-box">
            <div class="title">Certificate of Participation</div>
            <div class="sub">Evantra · KIIT University, Bhubaneswar</div>
            <p>This is proudly presented to</p>
            <div class="recipient">${cert.recipient_name}</div>
            <div class="body-text">
              for active participation and successful completion of <br />
              <span class="event-name">${cert.event_title}</span>
            </div>
            <div class="code">Verification ID: ${cert.verification_code} · Issue Date: ${new Date(cert.issue_date).toLocaleDateString()}</div>
          </div>
          <script>
            window.onload = () => { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div
      className="relative isolate min-h-[calc(100vh-5rem)] w-full overflow-clip bg-black py-12"
    >
      <CertificateShaderBackground />
      <div className="certificate-page-scrim pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="certificate-heading flex items-center gap-3 text-3xl font-extrabold tracking-tight text-[#FF6A00] sm:text-4xl">
          <Award className="h-7 w-7 shrink-0 text-[#ffd19c]" aria-hidden="true" />
          My Certificates
        </h1>
        <p className="certificate-heading mt-3 max-w-xl text-sm leading-relaxed text-orange-50/90">
          View, download, and verify the certificates you’ve earned at E Labs events.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 rounded-xl bg-[#141414]" />
          <Skeleton className="h-64 rounded-xl bg-[#141414]" />
        </div>
      ) : certificates.length === 0 ? (
        <div
          className="tilt-glass certificate-glass mx-auto max-w-lg rounded-3xl px-6 py-12 text-center sm:px-12"
          onPointerMove={tiltGlass}
          onPointerLeave={resetGlass}
          onPointerCancel={resetGlass}
        >
          <div className="certificate-medallion relative mx-auto mb-6 grid h-[76px] w-[76px] place-items-center rounded-3xl" aria-hidden="true">
            <ScrollText size={34} strokeWidth={1.45} />
            <BadgeCheck className="certificate-medallion__seal" size={21} strokeWidth={1.65} />
            <Sparkles className="certificate-medallion__spark" size={13} strokeWidth={1.4} />
          </div>
          <h2 className="text-xl font-bold text-white sm:text-2xl">No certificates yet</h2>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-orange-50/85">
            After you attend and check in at an event, your certificate will appear here once the organizer issues it.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="tilt-glass certificate-glass group rounded-2xl p-6"
              onPointerMove={tiltGlass}
              onPointerLeave={resetGlass}
              onPointerCancel={resetGlass}
            >
              <div className="flex items-start justify-between mb-4">
                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-[#FF6A00]/10 text-[#FF6A00] border border-[#FF6A00]/20 uppercase">
                  {cert.category || 'Event Certificate'}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-800/40">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Verified
                </span>
              </div>

              <h3 className="text-xl font-bold text-[#F5F5F5] group-hover:text-[#FF6A00] transition-colors mb-2">
                {cert.event_title}
              </h3>

              <div className="mb-6 space-y-1.5 text-sm text-orange-50/85">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#FF8A30]" />
                  <span>Issued: {new Date(cert.issue_date).toLocaleDateString()}</span>
                </div>
                <div className="text-xs font-mono text-[#71717A] bg-[#0B0B0C] px-2.5 py-1.5 rounded-lg border border-[#2B2B2B] inline-block mt-2">
                  ID: {cert.verification_code}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-[#2B2B2B]">
                <button
                  onClick={() => handlePrintCertificate(cert)}
                  className="shiny-button shiny-button--orange flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 font-semibold text-sm transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download / Print
                </button>
                <a
                  href={`/verify/${cert.verification_code}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 bg-[#181818] hover:bg-[#202020] text-[#A3A3A3] hover:text-[#F5F5F5] rounded-xl border border-[#2B2B2B] transition-all"
                  title="Public Verification Link"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
