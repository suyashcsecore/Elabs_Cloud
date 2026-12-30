import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';

const dateLabel = day => new Date(day + 'T12:00:00Z').toLocaleDateString('en-GB', {
  weekday:'short', day:'numeric', month:'short', timeZone:'UTC',
});

export default function ActivityChart() {
  const [days, setDays] = useState(null);
  const [selected, setSelected] = useState(null);
  const [flat, setFlat] = useState(false);
  useEffect(() => {
    let active = true;
    apiRequest('/api/events/activity').then(res => {
      if (active) setDays(res.days);
    }).catch(() => { if (active) setDays([]); });
    return () => { active = false; };
  }, []);
  if (!days?.length) return <p className="mt-6 text-neutral-400">{days ? 'Registration activity unavailable.' : 'Loading activity...'}</p>;
  const peak = Math.max(...days.map(d => d.total),1);
  const current = selected || days.at(-1);
  const count = days.reduce((sum,d) => sum + d.total,0);
  const skew = flat ? 0 : 12;
  const colors = ['#28282d','#94401a','#db540d','#ff7824','#ffad46','#ffe49c'];
  return (
    <section className="mt-6 rounded-2xl border border-neutral-800 bg-[#111113] p-5 sm:p-8 text-white">
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Registration activity</h2>
          <p className="text-sm text-neutral-400">{count} active registrations - Last 12 weeks - IST</p>
        </div>
        <button className="rounded-lg border border-neutral-600 px-4 py-2 text-sm" onClick={() => setFlat(!flat)}>
          {flat ? 'Show raised bars' : 'Show flat heatmap'}
        </button>
      </div>
      <div className="overflow-x-auto">
        <svg viewBox="0 0 800 340" className="w-full min-w-[550px]" aria-label="Daily registrations by week. Select a cell for details.">
          {days.map((day,i) => {
            const col = Math.floor(i/7);
            const row = i%7;
            const x = 55 + col*52 + (flat ? 0 : row*15);
            const y = 135 + row*26 - (flat ? 0 : col*3);
            const ratio = day.total/peak;
            const height = flat ? 0 : 95*ratio;
            const color = colors[Math.ceil(ratio*5)];
            const label = dateLabel(day.day) + ': ' + day.total + ' registrations';
            return <g key={day.day} transform={`translate(${x} ${y})`}>
              {!col && <text x="-8" y="4" textAnchor="end" fontSize="13" fill="#ccc">{dateLabel(day.day).slice(0,3)}</text>}
              {row===6 && col%2===0 && <text y="45" fontSize="13" fill="#ccc">{dateLabel(day.day).slice(5)}</text>}
              <g tabIndex={0} role="button" aria-label={label} className="cursor-pointer"
                onMouseEnter={() => setSelected(day)} onFocus={() => setSelected(day)}
                onClick={() => setSelected(day)} onKeyDown={e => {if (e.key==='Enter' || e.key===' ') setSelected(day);}}>
                <title>{label}</title>
                <g fill={color}>
                  <path d={`M${skew} 21h46v-${height}H12Z`} style={{filter:'brightness(.73)'}} />
                  <path d={`M0 2l${skew} 19v-${height}l-${skew} -19Z`} style={{filter:'brightness(.48)'}} />
                  <path d={`M0 ${2-height}h46l${skew} 19H${skew}Z`} stroke={current.day===day.day ? 'white':'none'} strokeWidth="2" />
                </g>
              </g>
            </g>;
          })}
        </svg>
      </div>
      <div className="flex flex-wrap justify-between gap-3 text-sm">
        <output>{dateLabel(current.day)} - {current.total} registration{current.total===1?'':'s'}</output>
        <div className="flex gap-1 items-center">0 {colors.map(color => <span key={color} className="size-4 rounded-sm" style={{background:color}} />)} {peak}</div>
      </div>
    </section>
  );
}
