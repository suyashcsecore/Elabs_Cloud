import DraggableWidgetGrid from './DraggableWidgetGrid';
import { resetGlass, tiltGlass } from '../lib/tilt-glass';
import './admin-glass.css';

const widgets = [
  { id: 'registrations', size: 'wide', label: 'Registration activity' },
  { id: 'sync', size: 'sm', label: 'Dashboard sync' },
  { id: 'users', size: 'sm', label: 'Registered users' },
  { id: 'bookings', size: 'sm', label: 'Active bookings' },
  { id: 'recent', size: 'wide', label: 'Recent events' },
  { id: 'events', size: 'sm', label: 'Total events' },
  { id: 'top', size: 'wide', label: 'Top events' },
  { id: 'distribution', size: 'wide', label: 'Events by status' },
];

const number = new Intl.NumberFormat('en-IN');
const format = (value) => value == null ? '—' : number.format(value);

function Widget({ title, meta, children }) {
  return (
    <section className="tilt-glass admin-glass flex h-full min-h-0 flex-col gap-2 rounded-[var(--widget-radius)] p-3 sm:gap-3 sm:p-5"
      onPointerMove={(event) => {
        if (!event.buttons) tiltGlass(event, event.currentTarget, 0.45);
      }}
      onPointerDown={resetGlass} onPointerLeave={resetGlass} onPointerCancel={resetGlass}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="admin-widget-title text-xs font-bold tracking-[0.08em] uppercase">{title}</h3>
        {meta && <span className="text-xs font-medium text-slate-200">{meta}</span>}
      </header>
      {children}
    </section>
  );
}

function Breakdown({ rows, compact = false }) {
  const total = rows.reduce((sum, [, count]) => sum + (count || 0), 0);
  let position = 0;
  const segments = rows.filter(([, count]) => count > 0).map(([, count, color]) => {
    const start = position;
    position += count / total * 100;
    return `${color} ${start}% ${position}%`;
  });

  return (
    <div className="flex min-w-0 items-center gap-3">
      <div aria-hidden="true" className={`admin-donut shrink-0 ${compact ? 'size-9 sm:size-12' : 'size-12 sm:size-18'}`}
        style={{ background: total ? `conic-gradient(${segments.join(', ')})` : '#a6bfdf29' }} />
      <dl className="min-w-0 flex-1 space-y-1 text-[11px] text-slate-200">
        {rows.map(([label, count, color]) => (
          <div key={label} className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full" style={{ background: color }} />
            <dt className="break-words">{label}</dt>
            <dd className="ml-auto tabular-nums">{format(count)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Metric({ title, value, detail, rows }) {
  return (
    <Widget title={title}>
      <p className="admin-widget-number text-3xl font-extrabold tabular-nums sm:text-5xl">{format(value)}</p>
      <div className="mt-auto grid gap-2">
        {rows && <Breakdown rows={rows} compact />}
        {detail && <p className="text-xs text-slate-300">{detail}</p>}
      </div>
    </Widget>
  );
}

export default function AdminWidgetBoard({ summary, events, lastUpdated, refreshFailed }) {
  const daily = summary?.registrationsLast14Days ?? [];
  const peak = Math.max(1, ...daily.map((day) => day.totalCount));
  const eventCounts = summary?.eventsByStatus;
  const roles = summary?.usersByRole;
  const registrationTotal = daily.reduce((total, day) => total + day.totalCount, 0);
  const statusRows = [
    ['Published', eventCounts?.published, '#61c7ff'],
    ['Draft', eventCounts?.draft, '#ffc070'],
    ['Cancelled', eventCounts?.cancelled, '#ff82ad'],
  ];

  function renderWidget({ id, label }) {
    switch (id) {
      case 'registrations':
        return (
          <Widget title={label} meta="Last 14 days">
            <p className="admin-widget-number text-3xl font-extrabold tabular-nums sm:text-5xl">
              {format(summary && registrationTotal)}
            </p>
            <div className="admin-registration-chart relative mt-auto grid min-h-14 flex-1 grid-cols-[repeat(14,minmax(0,1fr))] items-end gap-1" role="img"
              aria-label={daily.length ? daily.map(({ date, totalCount }) => `${date}: ${totalCount}`).join(', ') : 'Registration history unavailable'}>
              {daily.map(({ date, totalCount }) => (
                <span key={date} title={`${date}: ${totalCount} registrations`} aria-hidden="true"
                  className="rounded-t-sm bg-linear-to-t from-blue-600/55 to-cyan-300 transition-[height] duration-500 motion-reduce:transition-none"
                  style={{ height: `${totalCount / peak * 100}%` }} />
              ))}
              {daily.length > 0 && !registrationTotal && <span aria-hidden="true" className="absolute inset-x-0 top-1/2 text-center text-xs text-slate-300">No registrations in this period</span>}
            </div>
          </Widget>
        );
      case 'sync':
        return (
          <Widget title={label}>
            <p className={`flex items-center gap-2 text-xs sm:text-sm ${refreshFailed ? 'text-amber-300' : 'text-emerald-400'}`}>
              <span className="size-2 shrink-0 rounded-full bg-current" aria-hidden="true" />
              {refreshFailed ? 'Retrying' : lastUpdated ? 'Auto-refresh on' : 'Connecting'}
            </p>
            {lastUpdated && <p className="mt-auto text-xs text-slate-200">Updated {lastUpdated.toLocaleTimeString()}</p>}
          </Widget>
        );
      case 'users':
        return <Metric title={label} value={roles?.total} rows={[
          ['Students', roles?.student, '#61c7ff'],
          ['Organizers', roles?.organizer, '#c09aff'],
          ['Admins', roles?.admin, '#ffc070'],
        ]} />;
      case 'bookings':
        return <Metric title={label} value={summary?.totalActiveRegistrations}
          rows={[
            ['Active', summary?.totalActiveRegistrations, '#66edbb'],
            ['Cancelled', summary && summary.totalRegistrations - summary.totalActiveRegistrations, '#ff82ad'],
          ]} />;
      case 'events':
        return <Metric title={label} value={eventCounts?.total} detail={eventCounts && `${format(eventCounts.totalCapacity)} seats`} />;
      case 'recent':
      case 'top': {
        const rows = id === 'recent' ? events.slice(0, 4) : summary?.topEvents ?? [];
        const mostBookings = Math.max(1, ...rows.map((event) => event.active_registrations || 0));
        return (
          <Widget title={label} meta={id === 'top' ? 'Active bookings' : undefined}>
            {rows.length ? (
              <ul className="min-h-0 space-y-1.5 overflow-y-auto text-xs sm:text-[13px]">
                {rows.map((event) => (
                  <li key={event.id} className="py-0.5">
                    <div className="flex items-baseline justify-between gap-2 font-medium">
                      <span className="truncate" title={event.title}>{event.title}</span>
                      <span className="shrink-0 text-slate-300">
                        {id === 'top' ? format(event.active_registrations) : event.status}
                      </span>
                    </div>
                    {id === 'top' && <div aria-hidden="true" className="mt-1 h-1 rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-linear-to-r from-violet-500 to-fuchsia-300 transition-[width] duration-500 motion-reduce:transition-none"
                        style={{ width: `${event.active_registrations / mostBookings * 100}%` }} />
                    </div>}
                  </li>
                ))}
              </ul>
            ) : <p className="text-xs text-zinc-400">{lastUpdated ? 'No events to display.' : 'Waiting for event data.'}</p>}
          </Widget>
        );
      }
      case 'distribution':
        return (
          <Widget title={label}>
            <div className="my-auto"><Breakdown rows={statusRows} /></div>
          </Widget>
        );
    }
  }

  return (
    <section aria-label="Admin analytics" className="admin-analytics mb-12">
      <p className="mb-4 text-xs text-zinc-400 sm:text-sm">
        <span className="[@media(pointer:coarse)]:hidden">Drag widgets to rearrange the dashboard.</span>
        <span className="hidden [@media(pointer:coarse)]:inline">Press and hold a widget, then drag to rearrange it.</span>
      </p>
      <DraggableWidgetGrid items={widgets} renderItem={renderWidget} rowHeight={218} radius={20} />
    </section>
  );
}
