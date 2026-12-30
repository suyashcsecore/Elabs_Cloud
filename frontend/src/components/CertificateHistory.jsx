import React, { useState } from 'react';
import { apiRequest } from '../api/client';

export default function CertificateHistory() {
  const [page,setPage] = useState(null);
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const [selected,setSelected] = useState(null);

  async function load(search='', offset=0) {
    setBusy(true);
    setError('');
    setSelected(null);
    try {
      const data = await apiRequest('/api/certificates/history?' + new URLSearchParams({search,offset}));
      setPage({...data,search,offset});
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function revoke(e) {
    e.preventDefault();
    const reason = e.currentTarget.elements.reason.value.trim();
    if (!reason) return setError('Enter a reason.');
    setBusy(true);
    try {
      await apiRequest('/api/certificates/'+selected+'/revoke',{method:'POST',body:{reason}});
      setPage(null);
      await load(page.search,page.offset);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <details className="my-5 rounded-xl border border-neutral-700 bg-neutral-900 p-4 text-white"
      onToggle={e => { if (e.currentTarget.open) load(); }}>
      <summary className="font-bold cursor-pointer">Issued certificates</summary>
      <form className="flex gap-2 my-4" onSubmit={e => {e.preventDefault(); load(e.currentTarget.elements.search.value);}}>
        <input name="search" aria-label="Search issued certificates" maxLength={200}
          placeholder="Recipient, event or certificate ID" className="min-w-0 flex-1 border border-neutral-600 p-2 rounded-lg"/>
        <button disabled={busy} className="text-orange-300">Search</button>
      </form>
      {error && <p role="alert" className="text-red-300">{error}</p>}
      {busy && <p role="status">Loading...</p>}
      {page?.certificates.length === 0 && <p>No certificates found.</p>}
      {page?.certificates.map(c => (
        <article key={c.id} className="border-t border-neutral-700 py-4 text-sm">
          <strong>{c.recipient_name} - {c.event_title}</strong>
          <p>Issued {String(c.issue_date).slice(0,10)} - {c.status}</p>
          <a className="underline text-orange-300 break-all" target="_blank" rel="noreferrer"
            href={'/verify/'+encodeURIComponent(c.verification_code)}>{c.verification_code}</a>
          {c.status === 'VALID' && selected !== c.id &&
            <button disabled={busy} className="ml-4 text-red-300" onClick={() => setSelected(c.id)}>Revoke</button>}
          {c.revoked_at && <p>Revoked by {c.revoked_by_name} on {new Date(c.revoked_at).toLocaleString()} - {c.revocation_reason}</p>}
          {selected === c.id && <form onSubmit={revoke} className="mt-2 space-y-2">
            <p>This permanently invalidates the certificate. Its verification record stays available.</p>
            <textarea name="reason" required maxLength={500} className="block w-full border p-2" aria-label="Internal revocation reason" placeholder="Internal reason for revocation" />
            <button disabled={busy} className="mr-4 text-red-300">Confirm permanent revocation</button>
            <button type="button" disabled={busy} onClick={() => setSelected(null)}>Cancel</button>
          </form>}
        </article>
      ))}
      {page && <div className="flex justify-between">
        <button disabled={busy || !page.offset} onClick={() => load(page.search,page.offset-20)}>Previous</button>
        <button disabled={busy || !page.more} onClick={() => load(page.search,page.offset+20)}>Next</button>
      </div>}
    </details>
  );
}
