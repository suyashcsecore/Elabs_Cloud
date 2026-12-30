import React, { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function ReminderEditor({event,close}) {
  const dialog = useRef(null);
  const toast = useToast();
  const [draft,setDraft] = useState({kind:'manual',subject:'Reminder: {{event}}',html:false,
    body:'Hi {{name}}, see you at {{event}} on {{date}}. Venue: {{venue}}.'});
  const [phone,setPhone] = useState(false);
  const [saved,setSaved] = useState(() => JSON.parse(localStorage.getItem('elabs-reminders') || '[]'));
  function saveDesign() {
    const name = window.prompt('Save this reminder on this browser as...')?.trim();
    if (!name) return;
    const next = [{name,draft},...saved.filter(item => item.name!==name)].slice(0,20);
    try {
      localStorage.setItem('elabs-reminders',JSON.stringify(next));
      setSaved(next);
      toast.success('Template saved in this browser.');
    } catch { setError('Browser storage unavailable.'); }
  }
  const [sample,setSample] = useState(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  useEffect(() => { dialog.current.showModal(); }, []);
  function update(change) {
    setSample(null);
    setError('');
    setDraft({...draft,...change});
  }
  async function testEmail() {
    setBusy(true);
    setError('');
    try {
      const data = await apiRequest('/api/events/'+event.id+'/reminder-email',{
        method:'POST',body:{...draft,footer:draft.footer===true,test:true},
      });
      toast.success(data.message);
    } catch(err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await apiRequest('/api/events/'+event.id+'/reminder-email',{
        method:'POST',body:{...draft,footer:draft.footer===true,preview:!sample},
      });
      if (!sample) setSample(data);
      else {
        toast.success(data.message);
        close();
      }
    } catch(err) { setError(err.message); }
    finally { setBusy(false); }
  }
  const style = 'block w-full rounded-lg border border-neutral-600 bg-neutral-900 p-2 mt-1';
  return <dialog ref={dialog} onCancel={close} className="m-auto rounded-2xl bg-neutral-950 text-white p-6 w-[min(94vw,820px)] backdrop:bg-black/70">
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="space-y-4 min-w-0">
        <div className="flex justify-between gap-4">
          <h2 className="font-bold text-xl">{event.title} - Email reminder</h2>
          <button type="button" onClick={close}>Close</button>
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          <select className="bg-neutral-900 border rounded p-2" aria-label="Choose template" value="" onChange={e=>{
            const item = saved[Number(e.target.value)];
            if (item) update({...item.draft,kind:draft.kind});
          }}>
            <option value="" disabled>Saved templates</option>
            {saved.map((item,i)=><option key={item.name} value={i}>{item.name}</option>)}
          </select>
          <button type="button" onClick={saveDesign}>Save in this browser</button>
        </div>
        <label className="block">Delivery
          <select className={style} value={draft.kind} onChange={e=>update({kind:e.target.value})}>
            <option value="manual">Queue now - once per event</option>
            <option value="day">24 hours before the event</option>
            <option value="hour">1 hour before the event</option>
          </select>
        </label>
        <p className="text-sm text-neutral-300">{draft.kind==='manual'
          ? 'Goes to active registrants who have not checked in. This extra message cannot be recalled.'
          : 'Replaces the default message for pending reminders at this time only.'}</p>
        <label className="block">Subject<input required className={style} maxLength={150} value={draft.subject} onChange={e=>update({subject:e.target.value})}/></label>
        <label className="block">Message format
          <select className={style} value={draft.html?'html':'plain'} onChange={e=>update({html:e.target.value==='html',footer:false})}>
            <option value="plain">Plain text</option>
            <option value="html">Full HTML document</option>
          </select>
        </label>
        <label className="block">{draft.html ? 'HTML source' : 'Message'}
          <textarea required className={style+(draft.html?' font-mono text-sm leading-6':'')}
            rows={draft.html?15:5} maxLength={90000} spellCheck={!draft.html}
            placeholder={draft.html?'<!doctype html>':'Write your reminder'}
            value={draft.body} onChange={e=>update({body:e.target.value})}/>
        </label>
        <p className="text-sm text-neutral-300">{'Personalize with {{name}}, {{event}}, {{date}}, {{venue}}.'}</p>
        {draft.html && <>
          <p className="text-xs">Paste the entire document, including head, style and body. Use HTTPS for images and links. Review the filtered output before sending.</p>
          <label><input type="checkbox" checked={draft.footer===true} onChange={e=>update({footer:e.target.checked})}/> Append ELabs event link and footer</label>
        </>}
        {sample && <div className="rounded-lg p-4 bg-white text-black">
          {sample.notices?.map(n=><p key={n} className="text-amber-900 mb-2">{n}</p>)}
          {sample.notices?.length>0 && <details><summary>Cleaned source</summary><pre className="whitespace-pre-wrap break-all">{sample.filtered}</pre></details>}
          <button type="button" className="block underline mb-2" onClick={()=>setPhone(!phone)}>{phone?'Desktop preview':'Mobile preview'}</button>
          <strong>{sample.subject}</strong>
          {sample.html ? <iframe title="Email preview" className="w-full h-96 mx-auto" style={{maxWidth:phone?375:720}} sandbox="" referrerPolicy="no-referrer" srcDoc={sample.html}/> :
            <p className="whitespace-pre-wrap break-words">{sample.text}</p>}
        </div>}
        {sample && <button className="block underline" type="button" onClick={testEmail}>Send test to EMAIL_TEST_TO</button>}
        {error && <p role="alert" className="text-red-300">{error}</p>}
        <button className="rounded-full bg-orange-500 text-black font-bold px-5 py-2">
          {busy ? 'Working...' : !sample ? 'Preview email' : draft.kind==='manual' ? 'Confirm and queue reminder' : 'Save scheduled message'}
        </button>
      </fieldset>
    </form>
  </dialog>;
}
