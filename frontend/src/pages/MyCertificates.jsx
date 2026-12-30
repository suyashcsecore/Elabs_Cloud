import CertificateActions from '../components/CertificateActions';
import { renderCertificate } from '../components/renderCertificate';
import React, { useState, useEffect } from 'react';
import { certificateApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import { Award, Download, CheckCircle, ExternalLink, Calendar } from 'lucide-react';
import Skeleton from '../components/Skeleton';
import blueDoodleBg from '../assets/blue-doodle-bg.jpg';

export default function MyCertificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    certificateApi.getMyCertificates()
      .then(res => {
        if (active) setCertificates(res.certificates || []);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const handlePrintCertificate = async (cert) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return toast.error('Allow pop-ups to print your certificate.');
    printWindow.opener = null;
    const doc = printWindow.document;
    doc.title = 'Certificate of Participation';
    if (cert.template) {
      const canvas = doc.createElement('canvas');
      try {
        await renderCertificate(canvas, cert.template, cert.recipient_name, cert.event_title, cert.verification_code, cert.details);
        const style = doc.createElement('style');
        style.textContent = '@page { size: ' + (canvas.width > canvas.height ? 'landscape' : 'portrait') + '; margin: 0; } body {margin:0} canvas {width:100%;height:99vh;object-fit:contain}';
        doc.head.append(style);
        doc.body.append(canvas);
        printWindow.print();
      } catch {
        printWindow.close();
        toast.error('Could not render this certificate. Please try again.');
      }
      return;
    }
    const sheet = doc.createElement('main');
    sheet.style.cssText = 'border:6px double #bc5500;padding:6%;text-align:center;font-family:Georgia,serif';
    const line = (tag, value) => {
      const element = doc.createElement(tag);
      element.textContent = value;
      sheet.append(element);
    };
    line('h1', 'Certificate of Participation');
    line('p', 'ELabs - KIIT University, Bhubaneswar');
    line('h2', cert.recipient_name);
    line('p', 'Participated in');
    line('h2', cert.event_title);
    line('p', 'Issued ' + new Date(cert.issue_date).toLocaleDateString());
    line('p', new URL('/verify/' + encodeURIComponent(cert.verification_code), window.location.origin).href);
    doc.body.append(sheet);
    printWindow.print();
  };

  return (
    <div
      className="min-h-[calc(100vh-5rem)] w-full bg-[#0B0B0C] bg-repeat py-12"
      style={{
        backgroundImage: `linear-gradient(rgba(11, 11, 12, 0.72), rgba(11, 11, 12, 0.82)), url(${blueDoodleBg})`,
        backgroundSize: '360px auto',
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-[#F5F5F5] tracking-tight flex items-center gap-3">
          <Award className="w-8 h-8 text-[#FF6A00]" />
          My Certificates
        </h1>
        <p className="text-[#A3A3A3] mt-2">
          Verified digital credentials and certificates issued for your participation in Evantra events.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 rounded-xl bg-[#141414]" />
          <Skeleton className="h-64 rounded-xl bg-[#141414]" />
        </div>
      ) : failed ? (
        <p role="alert">Could not load certificates. Please refresh to retry.</p>
      ) : certificates.length === 0 ? (
        <div className="bg-[#121212] border border-[#2B2B2B] rounded-2xl p-12 text-center">
          <Award className="w-16 h-16 text-[#FF6A00]/40 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-[#F5F5F5]">No Certificates Yet</h3>
          <p className="text-[#A3A3A3] max-w-md mx-auto mt-2">
            Certificates are issued by organizers after you attend and check-in to Evantra events.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="bg-[#141414] border border-[#2B2B2B] hover:border-[#FF6A00]/50 rounded-2xl p-6 transition-all duration-300 relative group overflow-hidden shadow-lg shadow-black/40"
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

              <div className="space-y-1.5 text-sm text-[#A3A3A3] mb-6">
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
                  disabled={cert.status !== "VALID"} onClick={() => handlePrintCertificate(cert)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#FF6A00] hover:bg-[#FF8A30] text-black font-semibold rounded-xl text-sm transition-all shadow-md shadow-orange-950/20 cursor-pointer"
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
              <CertificateActions cert={cert} />
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
