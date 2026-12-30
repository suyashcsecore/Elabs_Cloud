import React, { useState } from 'react';

import { renderCertificate } from './renderCertificate';

export default function CertificateDesigner({ design, onChange, title, date, location, attendees, rolls, setRolls }) {
  const [error, setError] = useState('');
  const [field, setField] = useState('name');
  const [student, setStudent] = useState('');
  const verified = attendees.filter(a => a.attended);
  const person = verified.find(a => a.user_id === student) || verified[0];
  const roll = rolls[person?.user_id] || person?.email?.match(/^([0-9]+)@kiit[.]ac[.]in$/i)?.[1];
  const eventDate = date && new Date(date).toLocaleDateString('en-GB', {day:'2-digit', month:'short', year:'numeric', timeZone:'Asia/Kolkata'});
  const labels = {name:'Participant name', event:'Event title', date:'Event date', roll:'Roll number', location:'Venue', code:'Verification code'};
  const current = design?.fields[field];
  function change(values) {
    onChange({...design, fields:{...design.fields, [field]:{...current,...values}}});
  }
  const preview = React.useRef(null);
  React.useEffect(() => {
    if (!design) return;
    const canvas = document.createElement('canvas');
    let active = true;
    renderCertificate(canvas, design, person?.name || 'Sample participant', title, 'ELABS-' + '0'.repeat(32),
      { date:eventDate, location, roll:roll || (person ? '' : '2300001') })
      .then(() => {
        if (active) preview.current.replaceChildren(canvas);
      })
      .catch(() => { if (active) setError('Preview unavailable. Choose another image.'); });
    return () => { active = false; };
  }, [design, title, person?.name, roll, eventDate, location]);

  function upload(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    try {
      if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 2000000) {
        throw new Error('Choose a PNG or JPEG up to 2 MB.');
      }
      const reader = new FileReader();
      reader.onload = async () => {
        const img = new Image();
        img.src = reader.result;
        try {
          await img.decode();
          if (img.width * img.height > 16000000) throw new Error();
          const row = (y,size) => ({x:50,y,size,color:'#182338',font:'serif'});
          setField('name');
          onChange({ image: img.src, fields: {name:row(43,6), roll:row(51,3), event:row(60,4), date:row(68,3), code:row(94,2)} });
        } catch {
          setError('Choose a readable image up to 16 megapixels.');
        }
      };
      reader.onerror = () => setError('Could not read the selected file.');
      reader.readAsDataURL(file);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <details className="my-3 rounded-xl border border-slate-500/30 p-3 text-sm">
      <summary className="cursor-pointer font-bold">Certificate template - {design ? 'Custom' : 'Default'}</summary>
      <p className="my-2">Choose a blank PNG or JPEG up to 2 MB. This design applies to the next batch of new certificates. Refreshing resets the selection.</p>
      <input aria-label="Upload certificate template" className="w-full" type="file" accept="image/png,image/jpeg" onChange={upload} />
      {error && <p role="alert" className="text-red-500">{error}</p>}
      {design && <>
        <div ref={preview} className="my-3 [&_canvas]:w-full" />
        <label>Preview attendee
          <select className="w-full bg-slate-800 text-white" value={person?.user_id || ''} onChange={e => setStudent(e.target.value)}>
            {verified.map(a => <option key={a.user_id} value={a.user_id}>{a.name} - {a.email}</option>)}
          </select>
        </label>
        {person && <label>Roll number
          <input className="w-full border rounded p-1" placeholder="Missing - left blank on certificate" value={roll || ''} maxLength={30}
            onChange={e => {
              const next = {...rolls};
              const value = e.target.value.replace(/[^a-zA-Z0-9_-]/g,'');
              if (value) next[person.user_id] = value;
              else delete next[person.user_id];
              setRolls(next);
            }} />
        </label>}
        <p>Numeric KIIT emails supply roll numbers. Missing values print blank.</p>
        <label>Customize field
          <select className="w-full bg-slate-800 text-white" value={field} onChange={e => setField(e.target.value)}>
            {Object.entries(labels).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        {['date','roll','location'].includes(field) && <label>
          <input type="checkbox" checked={!!current} onChange={e => {
            const fields = {...design.fields};
            if (e.target.checked) fields[field] = {x:50,y:76,size:3,color:'#182338',font:'serif'};
            else delete fields[field];
            onChange({...design,fields});
          }} /> Show {labels[field]}
        </label>}
        {current && <>
          {Object.entries({x:'Horizontal',y:'Vertical',size:'Font size'}).map(([key,label]) => (
            <label key={key} className="flex justify-between gap-2">
              {label} - {current[key]}%
              <input type="range" min={key === 'size' ? 1 : 5} max={key === 'size' ? 10 : 95}
                value={current[key]} onChange={e => change({[key]:Number(e.target.value)})} />
            </label>
          ))}
          <label className="flex items-center justify-between gap-2">Font family
            <select className="rounded bg-slate-800 p-2 text-white" value={current.font || 'serif'}
              onChange={e => change({font:e.target.value})}>
              <option value="serif">Times New Roman</option>
              <option value="sans">Helvetica</option>
              <option value="mono">Courier</option>
              <option value="italic">Times Italic</option>
            </select>
          </label>
          <label>Colour <input type="color" value={current.color} onChange={e => change({color:e.target.value})} /></label>
        </>}
        <button type="button" className="underline" onClick={() => onChange(null)}>Use default</button>
      </>}
    </details>
  );
}
