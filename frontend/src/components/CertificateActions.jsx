import React, { useState } from 'react';

export default function CertificateActions({ cert }) {
  const [message, setMessage] = useState('');
  if (cert.status !== 'VALID') {
    return <p className="text-red-300">Certificate unavailable - {cert.status}</p>;
  }

  const url = new URL('/verify/' + encodeURIComponent(cert.verification_code), window.location.origin).href;
  const issued = new Date(cert.issue_date);
  const caption = 'I participated in ' + cert.event_title + ' with ELabs at KIIT! ' + url;
  const profile = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: cert.event_title + ' - Participation',
    organizationName: 'ELabs',
    issueYear: String(issued.getUTCFullYear()),
    issueMonth: String(issued.getUTCMonth() + 1),
    certId: cert.verification_code,
    certUrl: url,
  });

  async function copy(value, label) {
    try {
      await navigator.clipboard.writeText(value);
      setMessage(label === 'Caption' ? 'Caption copied. Paste it into your LinkedIn post.' : label + ' copied');
    } catch {
      setMessage('Select and copy manually: ' + value);
    }
  }

  return (
    <div className="flex flex-wrap gap-3 text-sm text-orange-300 border-t border-neutral-700 pt-4">
      <a target="_blank" rel="noopener noreferrer" href={'https://www.linkedin.com/profile/add?' + profile}>Add to LinkedIn profile</a>
      <a target="_blank" rel="noopener noreferrer" onClick={() => copy(caption, 'Caption')} href={'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url)}>Share on LinkedIn</a>
      <button onClick={() => copy(url, 'Verification link')}>Copy link</button>
      <button onClick={() => copy(caption, 'Caption')}>Copy caption</button>
      <span role="status" className="break-all text-neutral-300">{message}</span>
    </div>
  );
}
