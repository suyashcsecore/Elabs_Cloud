import CertificateActions from '../components/CertificateActions';
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { certificateApi } from '../api/client';
import { CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';
import CircularLogo from '../components/CircularLogo';

export default function VerifyCertificate() {
  const { code } = useParams();
  return <>
    <form className="mx-auto w-full max-w-xl px-4 pt-8" onSubmit={e => {
      e.preventDefault();
      const value = e.currentTarget.elements.credential.value.trim();
      const id = value.split('/verify/').pop().split(/[?#]/)[0].trim().toUpperCase();
      if (id) window.location.assign('/verify/' + encodeURIComponent(id));
    }}>
      <label className="block font-bold mb-2" htmlFor="credential">Verify an ELabs certificate</label>
      <div className="flex gap-2">
        <input className="min-w-0 flex-1 border rounded-xl p-3" id="credential" name="credential" required
          defaultValue={code || ''} placeholder="Certificate ID or verification link" />
        <button className="bg-orange-500 text-black px-5 font-bold rounded-xl">Verify</button>
      </div>
      {!code && <p className="mt-3">Enter the code printed on the certificate to check its current status.</p>}
    </form>
    {code && <VerificationResult key={code} code={code} />}
  </>;
}

function VerificationResult({ code }) {
  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    certificateApi.verify(encodeURIComponent(code))
      .then(res => {
        if (active) setCert(res.certificate);
      })
      .catch(err => {
        if (active) setError(err.message || 'Invalid or unverified certificate code.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [code]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-xl w-full bg-[#121212] border border-[#2B2B2B] rounded-2xl p-8 shadow-2xl relative">
        <div className="text-center mb-8">
          <CircularLogo size="lg" className="mx-auto mb-4" />
          <h1 className="text-2xl font-black text-[#F5F5F5] tracking-tight">
            ELabs Certificate Verification
          </h1>
          <p className="text-sm text-[#A3A3A3] mt-1">
            KIIT University - Bhubaneswar
          </p>
        </div>

        {loading ? (
          <div className="py-8 space-y-4">
            <div className="h-6 w-48 bg-[#18181A] rounded-lg animate-pulse mx-auto" />
            <div className="h-24 w-full bg-[#18181A] rounded-xl animate-pulse" />
            <div className="h-12 w-2/3 bg-[#18181A] rounded-xl animate-pulse mx-auto" />
          </div>
        ) : error ? (
          <div className="bg-red-950/20 border border-red-800/40 rounded-xl p-6 text-center">
            <XCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-red-300">Verification Failed</h3>
            <p className="text-sm text-red-400 mt-1">{error}</p>
            <div className="mt-4 text-xs font-mono text-[#71717A]">
              Tested Code: {code}
            </div>
          </div>
        ) : cert && cert.status !== 'VALID' ? (
          <div role="alert" className="rounded-xl border border-red-800 p-5 text-red-300">
            <h2 className="font-bold">Certificate status: {cert.status}</h2>
            <p>This credential is no longer valid. Contact the event organizer for assistance.</p>
          </div>
        ) : cert ? (
          <div className="space-y-6">
            <div className="bg-emerald-950/20 border border-emerald-800/40 rounded-xl p-4 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0" />
              <div>
                <div className="text-sm font-bold text-emerald-300">Authentic Credential Verified</div>
                <div className="text-xs text-emerald-400/80">ELabs - Participation</div>
              </div>
            </div>

            <div className="bg-[#181818] rounded-xl p-6 border border-[#2B2B2B] space-y-4">
              <div>
                <div className="text-xs text-[#A3A3A3] uppercase tracking-wider font-semibold">Recipient Name</div>
                <div className="text-xl font-bold text-[#F5F5F5] mt-1">{cert.recipient_name}</div>
              </div>

              <div>
                <div className="text-xs text-[#A3A3A3] uppercase tracking-wider font-semibold">Event</div>
                <div className="text-lg font-semibold text-[#FF8A30] mt-1">{cert.event_title}</div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#292929]">
                <div>
                  <div className="text-xs text-[#A3A3A3]">Category</div>
                  <div className="text-sm font-medium text-[#F5F5F5] mt-0.5">{cert.category}</div>
                </div>
                <div>
                  <div className="text-xs text-[#A3A3A3]">Issue Date</div>
                  <div className="text-sm font-medium text-[#F5F5F5] mt-0.5">{new Date(cert.issue_date).toLocaleDateString()}</div>
                </div>
              </div>

              <div className="pt-2">
                <div className="text-xs text-[#71717A] font-mono">
                  Verification Code: {cert.verification_code}
                </div>
              </div>
              <CertificateActions cert={cert} />
            </div>
          </div>
        ) : null}

        <div className="mt-8 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-[#FF6A00] hover:text-[#FF8A30] font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Evantra EventHub
          </Link>
        </div>
      </div>
    </div>
  );
}
