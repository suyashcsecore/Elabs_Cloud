import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { eventApi, organizerApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import {
  Plus,
  Download,
  Users,
  Calendar,
  AlertCircle,
  X,
  Layers,
  Sparkles,
  CheckCircle2,
  Edit3,
  Ban,
  Search,
  ArrowUpDown,
  Clock,
  MapPin,
  TrendingUp,
  Radio,
  QrCode,
} from 'lucide-react';
import Skeleton from '../components/Skeleton';
import NavGlowButton from '../components/NavGlowButton';
import DataRainBackground from '../components/DataRainBackground';
import { tiltGlass, resetGlass } from '../lib/tilt-glass';
import './organizer-studio.css';

const studioTilt = {
  onPointerMove: (event) => tiltGlass(event, event.currentTarget, .48),
  onPointerLeave: resetGlass,
  onPointerCancel: resetGlass,
};

export default function OrganizerDashboard() {
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [participantStats, setParticipantStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingRoster, setLoadingRoster] = useState(false);

  // Search & sorting for participant roster
  const [rosterSearch, setRosterSearch] = useState('');
  const [sortField, setSortField] = useState('student_name');
  const [sortAsc, setSortAsc] = useState(true);

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const editorRef = useRef(null);
  const coverInputRef = useRef(null);
  const editorOpen = showCreateModal || Boolean(editingEvent);

  useEffect(() => {
    if (!editorOpen) return;
    const dialog = editorRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [editorOpen]);

  function closeEditor() {
    setShowCreateModal(false);
    setEditingEvent(null);
  }
  const [cancellingEvent, setCancellingEvent] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Workshop',
    startAt: '',
    endAt: '',
    location: '',
    capacity: 50,
    registrationDeadline: '',
    image_url: '',
  });

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      toast.error('Image size must be under 3MB.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, image_url: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const fetchOrganizerEvents = async () => {
    setLoading(true);
    try {
      const res = await organizerApi.getEvents();
      const evList = res.data?.events || [];
      setEvents(evList);
      if (evList.length > 0 && !selectedEventId) {
        setSelectedEventId(evList[0].id);
      }
    } catch (err) {
      toast.error('Failed to load organizer events.');
    } finally {
      setLoading(false);
    }
  };

  const fetchParticipants = async (id) => {
    if (!id) return;
    setLoadingRoster(true);
    try {
      const res = await organizerApi.getParticipants(id);
      setParticipants(res.data?.participants || []);
      setParticipantStats(res.data?.event || null);
    } catch (err) {
      toast.error('Failed to load participants list.');
    } finally {
      setLoadingRoster(false);
    }
  };

  useEffect(() => {
    fetchOrganizerEvents();
  }, []);

  useEffect(() => {
    if (selectedEventId) {
      fetchParticipants(selectedEventId);
    }
  }, [selectedEventId]);

  // Small stat cards calculation
  const totalEvents = events.length;
  const totalRegistrations = events.reduce((sum, e) => sum + (e.registered_count || 0), 0);
  const now = new Date();
  const upcomingEvents = events.filter((e) => new Date(e.start_at) > now && e.status !== 'CANCELLED').length;

  const handleOpenCreateModal = () => {
    setForm({
      title: '',
      description: '',
      category: 'Workshop',
      startAt: '',
      endAt: '',
      location: '',
      capacity: 50,
      registrationDeadline: '',
    });
    setShowCreateModal(true);
  };

  const handleOpenEditModal = (ev) => {
    setEditingEvent(ev);
    const toLocalISO = (iso) => {
      if (!iso) return '';
      const d = new Date(iso);
      const pad = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };

    setForm({
      title: ev.title || '',
      description: ev.description || '',
      category: ev.category || 'Workshop',
      startAt: toLocalISO(ev.start_at),
      endAt: toLocalISO(ev.end_at),
      location: ev.location || '',
      capacity: ev.capacity || 50,
      registrationDeadline: toLocalISO(ev.registration_deadline),
    });
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await eventApi.create({
        ...form,
        capacity: parseInt(form.capacity, 10),
        startAt: new Date(form.startAt).toISOString(),
        endAt: new Date(form.endAt).toISOString(),
        registrationDeadline: new Date(form.registrationDeadline).toISOString(),
      });
      toast.success('Event draft created successfully!');
      setShowCreateModal(false);
      await fetchOrganizerEvents();
    } catch (err) {
      toast.error(err.message || 'Failed to create event.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateEvent = async (e) => {
    e.preventDefault();
    if (!editingEvent) return;
    setSubmitting(true);

    try {
      await eventApi.update(editingEvent.id, {
        ...form,
        capacity: parseInt(form.capacity, 10),
        startAt: new Date(form.startAt).toISOString(),
        endAt: new Date(form.endAt).toISOString(),
        registrationDeadline: new Date(form.registrationDeadline).toISOString(),
      });
      toast.success('Event updated successfully!');
      setEditingEvent(null);
      await fetchOrganizerEvents();
      if (selectedEventId === editingEvent.id) {
        await fetchParticipants(selectedEventId);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update event.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublish = async (id) => {
    try {
      await eventApi.publish(id);
      toast.success('Event published! It is now live for students.');
      await fetchOrganizerEvents();
    } catch (err) {
      toast.error(err.message || 'Failed to publish event.');
    }
  };

  const handleCancelEvent = async () => {
    if (!cancellingEvent) return;
    setSubmitting(true);
    try {
      await eventApi.cancel(cancellingEvent.id);
      toast.success(`Event "${cancellingEvent.title}" has been cancelled.`);
      setCancellingEvent(null);
      await fetchOrganizerEvents();
    } catch (err) {
      toast.error(err.message || 'Failed to cancel event.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportCSV = async (id) => {
    try {
      const blob = await organizerApi.exportCSV(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `participants_event_${id}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success('Attendee CSV roster downloaded.');
    } catch (err) {
      toast.error(err.message || 'Export failed.');
    }
  };

  // Filter & sort roster
  const filteredParticipants = useMemo(() => {
    let list = participants.filter((p) => {
      const q = rosterSearch.toLowerCase();
      return (
        p.student_name?.toLowerCase().includes(q) ||
        p.student_email?.toLowerCase().includes(q) ||
        p.registration_status?.toLowerCase().includes(q)
      );
    });

    list.sort((a, b) => {
      let aVal = a[sortField] || '';
      let bVal = b[sortField] || '';
      if (typeof aVal === 'string') {
        const cmp = aVal.localeCompare(bVal);
        return sortAsc ? cmp : -cmp;
      }
      return sortAsc ? aVal - bVal : bVal - aVal;
    });

    return list;
  }, [participants, rosterSearch, sortField, sortAsc]);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  return (
    <div className="organizer-studio relative isolate min-h-[calc(100svh-5rem)] overflow-clip bg-[#020308]">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="sticky top-0 h-svh">
          <DataRainBackground fullscreen={false} />
        </div>
      </div>
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 pb-6 border-b border-[#292929]">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#FF6A00]/10 text-[#FF6A00] border border-[#FF6A00]/30 mb-2">
            <Layers className="w-3.5 h-3.5" />
            <span>Organizer Studio</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F5F5]">
            Manage Events & Rosters
          </h1>
          <p className="text-sm text-[#A3A3A3] mt-1">
            Create events, publish drafts, track seat occupancy in real-time, and download rosters.
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="shiny-button shiny-button--orange inline-flex items-center gap-2 px-4 py-2.5 font-bold text-sm transition-all hover:scale-[1.02] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Event</span>
        </button>
      </div>

      {/* Small Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
        <div className="tilt-glass studio-card studio-card--amber rounded-2xl p-5" {...studioTilt}>
          <div className="flex items-center justify-between text-[#FF6A00] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Events</span>
            <Calendar className="w-4 h-4" />
          </div>
          <div className="text-2xl font-extrabold text-[#F5F5F5]">{totalEvents}</div>
          <div className="text-xs text-[#A3A3A3] mt-1">Under your account management</div>
        </div>

        <div className="tilt-glass studio-card studio-card--mint rounded-2xl p-5" {...studioTilt}>
          <div className="flex items-center justify-between text-emerald-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Registrations</span>
            <Users className="w-4 h-4" />
          </div>
          <div className="text-2xl font-extrabold text-[#F5F5F5]">{totalRegistrations}</div>
          <div className="text-xs text-[#A3A3A3] mt-1">Active student reservations</div>
        </div>

        <div className="tilt-glass studio-card studio-card--violet rounded-2xl p-5" {...studioTilt}>
          <div className="flex items-center justify-between text-[#FF8C32] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Upcoming Events</span>
            <TrendingUp className="w-4 h-4" />
          </div>
          <div className="text-2xl font-extrabold text-[#F5F5F5]">{upcomingEvents}</div>
          <div className="text-xs text-[#A3A3A3] mt-1">Scheduled future sessions</div>
        </div>
      </div>

      {/* Main Grid: Events List & Participant Roster */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Managed Events List (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-lg font-bold text-[#F5F5F5] flex items-center justify-between">
            <span>Your Managed Events</span>
            <span className="text-xs font-normal text-[#A3A3A3]">{events.length} total</span>
          </h2>

          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-28 w-full" count={3} />
            </div>
          ) : events.length === 0 ? (
            <div className="tilt-glass studio-card rounded-2xl p-8 text-center text-slate-200" {...studioTilt}>
              No events found. Click "New Event" above to create one.
            </div>
          ) : (
            <div className="space-y-3">
              {events.map((ev) => {
                const isSelected = selectedEventId === ev.id;
                return (
                  <div
                    key={ev.id}
                    onClick={() => setSelectedEventId(ev.id)}
                    className="tilt-glass studio-card studio-event cursor-pointer rounded-2xl p-5"
                    data-selected={isSelected}
                    {...studioTilt}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6A00] bg-[#FF6A00]/10 px-2.5 py-0.5 rounded-md border border-[#FF6A00]/20">
                        {ev.category}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          ev.status === 'PUBLISHED'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : ev.status === 'CANCELLED'
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}
                      >
                        {ev.status}
                      </span>
                    </div>

                    <h3 className="font-bold text-[#F5F5F5] text-base mb-1 line-clamp-1">
                      {ev.title}
                    </h3>

                    <div className="text-xs text-[#A3A3A3] flex items-center justify-between mt-3 pt-3 border-t border-[#292929]">
                      <span>
                        Seats: <strong className="text-[#F5F5F5]">{ev.registered_count || 0}</strong> / {ev.capacity} ({ev.remaining_seats} left)
                      </span>
                      <div className="flex items-center gap-1.5">
                        {ev.status !== 'CANCELLED' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEditModal(ev);
                            }}
                            className="p-1.5 text-xs text-[#A3A3A3] hover:text-[#FF6A00] hover:bg-[#1C1C1E] rounded-lg transition-colors cursor-pointer"
                            title="Edit Event"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {ev.status === 'DRAFT' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePublish(ev.id);
                            }}
                            className="px-2.5 py-1 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-lg hover:bg-emerald-500/20 transition-colors cursor-pointer"
                          >
                            Publish
                          </button>
                        )}

                        {ev.status !== 'CANCELLED' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setCancellingEvent(ev);
                            }}
                            className="p-1.5 text-xs text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                            title="Cancel Event"
                          >
                            <Ban className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExportCSV(ev.id);
                          }}
                          className="px-2 py-1 text-xs font-medium text-[#A3A3A3] hover:text-[#F5F5F5] bg-[#1A1A1C] border border-[#292929] rounded-lg hover:bg-[#252528] transition-colors flex items-center gap-1 cursor-pointer"
                          title="Download CSV Roster"
                        >
                          <Download className="w-3 h-3" />
                        </button>

                        <Link
                          to={`/events/${ev.id}/room`}
                          onClick={(e) => e.stopPropagation()}
                          className="shiny-button shiny-button--orange px-2.5 py-1 text-xs font-bold text-[#FF6A00] border border-[#FF6A00]/30 transition-colors flex items-center gap-1.5"
                          title="Open Live Attendance Room & Display QR"
                        >
                          <Radio className="w-3 h-3 text-[#FF6A00] animate-pulse" />
                          <span>Live Room</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Participant Roster Table (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h2 className="text-lg font-bold text-[#F5F5F5]">
              Attendee Roster{' '}
              {participantStats && (
                <span className="text-xs font-medium text-[#A3A3A3]">
                  ({participantStats.activeRegistrations} active / {participantStats.capacity} cap)
                </span>
              )}
            </h2>

            {selectedEventId && (
              <button
                onClick={() => handleExportCSV(selectedEventId)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#F5F5F5] bg-[#1A1A1C] border border-[#292929] hover:bg-[#252528] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#FF6A00]" />
                <span>Download CSV</span>
              </button>
            )}
          </div>

          {/* Search roster input */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A3A3A3]" />
            <input
              type="text"
              placeholder="Search participants by name, email, or status..."
              value={rosterSearch}
              onChange={(e) => setRosterSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#141414] border border-[#292929] text-xs sm:text-sm focus:outline-none focus:border-[#FF6A00] text-[#F5F5F5] placeholder:text-[#A3A3A3]"
            />
          </div>

          <div className="tilt-glass studio-card studio-roster rounded-2xl" {...studioTilt}>
            {loadingRoster ? (
              <div className="p-8 space-y-3">
                <Skeleton className="h-10 w-full" count={4} />
              </div>
            ) : filteredParticipants.length === 0 ? (
              <div className="p-12 text-center text-[#A3A3A3] text-sm">
                No students found matching your roster search.
              </div>
            ) : (
              <div className="studio-roster__table-scroll">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 text-xs font-semibold uppercase text-slate-200">
                    <tr>
                      <th
                        onClick={() => toggleSort('student_name')}
                        className="py-3 px-4 cursor-pointer hover:text-[#F5F5F5] select-none"
                      >
                        <div className="flex items-center gap-1">
                          <span>Student</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </div>
                      </th>
                      <th
                        onClick={() => toggleSort('student_email')}
                        className="py-3 px-4 cursor-pointer hover:text-[#F5F5F5] select-none"
                      >
                        <div className="flex items-center gap-1">
                          <span>Email</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </div>
                      </th>
                      <th
                        onClick={() => toggleSort('registration_status')}
                        className="py-3 px-4 cursor-pointer hover:text-[#F5F5F5] select-none"
                      >
                        <div className="flex items-center gap-1">
                          <span>Status</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </div>
                      </th>
                      <th
                        onClick={() => toggleSort('registered_at')}
                        className="py-3 px-4 cursor-pointer hover:text-[#F5F5F5] select-none"
                      >
                        <div className="flex items-center gap-1">
                          <span>Date</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#292929]">
                    {filteredParticipants.map((p) => (
                      <tr key={p.registration_id} className="hover:bg-[#1A1A1D]/50 transition-colors">
                        <td className="py-3 px-4 font-semibold text-[#F5F5F5]">
                          {p.student_name}
                        </td>
                        <td className="py-3 px-4 text-[#A3A3A3] text-xs">
                          {p.student_email}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                              p.registration_status === 'ACTIVE'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-slate-500/10 text-[#A3A3A3] border border-slate-500/20'
                            }`}
                          >
                            {p.registration_status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#A3A3A3]">
                          {new Date(p.registered_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal: Create or Edit Event */}
      {editorOpen && createPortal(
        <dialog
          ref={editorRef}
          className="tilt-glass studio-editor"
          aria-labelledby="studio-editor-title"
          onCancel={(event) => {
            event.preventDefault();
            closeEditor();
          }}
        >
            <div className="studio-editor__header">
              <h2 id="studio-editor-title" className="text-xl font-bold text-white">
                {editingEvent ? 'Edit Event' : 'Create New Event'}
              </h2>
              <NavGlowButton
                type="button"
                glowColor="blue"
                onClick={closeEditor}
                className="h-9 w-9 shrink-0"
                aria-label="Close event editor"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </NavGlowButton>
            </div>

            <form onSubmit={editingEvent ? handleUpdateEvent : handleCreateEvent} className="studio-editor__form">
              <div className="studio-editor__body space-y-4">
                <div>
                  <label htmlFor="studio-event-title" className="block text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] mb-1.5">
                    Event Title
                  </label>
                  <input
                    id="studio-event-title"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Hands-on Docker & Kubernetes Workshop"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#18181A] border border-[#292929] text-sm focus:outline-none focus:border-[#FF6A00] text-[#F5F5F5] placeholder:text-[#71717A]"
                  />
                </div>

                <div>
                  <label htmlFor="studio-event-category" className="block text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] mb-1.5">
                    Category
                  </label>
                  <select
                    id="studio-event-category"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#18181A] border border-[#292929] text-sm focus:outline-none focus:border-[#FF6A00] text-[#F5F5F5]"
                  >
                    <option value="Workshop">Workshop</option>
                    <option value="Hackathon">Hackathon</option>
                    <option value="Seminar">Seminar</option>
                    <option value="Talk">Talk</option>
                    <option value="Webinar">Webinar</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="studio-event-description" className="block text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] mb-1.5">
                    Description
                  </label>
                  <textarea
                    id="studio-event-description"
                    rows={3}
                    required
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Detailed schedule, prerequisites, and learning objectives..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#18181A] border border-[#292929] text-sm focus:outline-none focus:border-[#FF6A00] text-[#F5F5F5] placeholder:text-[#71717A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="studio-event-starts" className="block text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] mb-1.5">
                      Start Date & Time
                    </label>
                    <input
                      id="studio-event-starts"
                      type="datetime-local"
                      required
                      value={form.startAt}
                      onChange={(e) => setForm({ ...form, startAt: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#18181A] border border-[#292929] text-xs focus:outline-none focus:border-[#FF6A00] text-[#F5F5F5]"
                    />
                  </div>
                  <div>
                    <label htmlFor="studio-event-ends" className="block text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] mb-1.5">
                      End Date & Time
                    </label>
                    <input
                      id="studio-event-ends"
                      type="datetime-local"
                      required
                      value={form.endAt}
                      onChange={(e) => setForm({ ...form, endAt: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#18181A] border border-[#292929] text-xs focus:outline-none focus:border-[#FF6A00] text-[#F5F5F5]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="studio-event-venue" className="block text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] mb-1.5">
                      Venue / Platform
                    </label>
                    <input
                      id="studio-event-venue"
                      required
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      placeholder="e.g. Auditorium / Zoom"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#18181A] border border-[#292929] text-sm focus:outline-none focus:border-[#FF6A00] text-[#F5F5F5] placeholder:text-[#71717A]"
                    />
                  </div>
                  <div>
                    <label htmlFor="studio-event-capacity" className="block text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] mb-1.5">
                      Capacity (Seats)
                    </label>
                    <input
                      id="studio-event-capacity"
                      type="number"
                      min={editingEvent ? editingEvent.registered_count || 1 : 1}
                      required
                      value={form.capacity}
                      onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#18181A] border border-[#292929] text-sm focus:outline-none focus:border-[#FF6A00] text-[#F5F5F5]"
                    />
                    {editingEvent && (
                      <span className="text-[10px] text-[#A3A3A3] block mt-1">
                        Minimum {editingEvent.registered_count || 0} (active seats already booked)
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="studio-event-deadline" className="block text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] mb-1.5">
                    Registration Deadline
                  </label>
                  <input
                    id="studio-event-deadline"
                    type="datetime-local"
                    required
                    value={form.registrationDeadline}
                    onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#18181A] border border-[#292929] text-xs focus:outline-none focus:border-[#FF6A00] text-[#F5F5F5]"
                  />
                </div>

                {/* Event Card Cover Image Picker */}
                <div>
                  <p className="block text-xs font-bold uppercase tracking-wider text-[#A3A3A3] mb-1.5">
                    Event Card Cover Image (Optional)
                  </p>
                  <div className="flex items-center gap-3">
                    <input ref={coverInputRef} type="file" accept="image/*" onChange={handleImageChange} hidden />
                    <NavGlowButton type="button" glowColor="purple" className="min-h-10 min-w-0 flex-1 px-3 text-xs font-semibold" onClick={() => coverInputRef.current?.click()}>
                      <span>{form.image_url ? 'Change Cover Image' : 'Select Picture from Computer'}</span>
                    </NavGlowButton>
                    {form.image_url && (
                      <div className="relative w-16 h-12 rounded-lg overflow-hidden border border-[#292929] shrink-0">
                        <img src={form.image_url} alt="Preview" className="w-full h-full object-cover" />
                        <NavGlowButton
                          type="button"
                          glowColor="red"
                          onClick={() => setForm((prev) => ({ ...prev, image_url: '' }))}
                          className="studio-editor__remove h-6 w-6"
                          aria-label="Remove cover image"
                        >
                          <X size={12} aria-hidden="true" />
                        </NavGlowButton>
                      </div>
                    )}
                  </div>
                </div>

              </div>
              <div className="studio-editor__footer">
                <NavGlowButton
                  type="button"
                  glowColor="red"
                  onClick={closeEditor}
                  className="min-h-10 px-4 text-sm font-semibold"
                >
                  Cancel
                </NavGlowButton>
                <NavGlowButton
                  type="submit"
                  always
                  glowColor="green"
                  disabled={submitting}
                  className="min-h-10 px-5 text-sm font-bold"
                >
                  {submitting ? 'Saving...' : editingEvent ? 'Save Changes' : 'Create Draft'}
                </NavGlowButton>
              </div>
            </form>
        </dialog>,
        document.body,
      )}

      {/* Modal: Confirm Cancel Event */}
      {cancellingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="bg-[#121214] rounded-3xl border border-[#292929] shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#292929] mb-4">
              <div className="flex items-center gap-2 text-rose-400 font-bold">
                <Ban className="w-5 h-5" />
                <span>Cancel Event</span>
              </div>
              <button onClick={() => setCancellingEvent(null)} className="text-[#A3A3A3] hover:text-[#F5F5F5] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#A3A3A3] mb-6 leading-relaxed">
              Are you sure you want to cancel <strong className="text-[#F5F5F5]">"{cancellingEvent.title}"</strong>? It will be marked as CANCELLED and registration will be permanently closed.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancellingEvent(null)}
                className="px-4 py-2 text-sm font-semibold text-[#A3A3A3] hover:text-[#F5F5F5] hover:bg-[#1A1A1C] rounded-xl transition-colors cursor-pointer"
              >
                Keep Event
              </button>
              <button
                type="button"
                onClick={handleCancelEvent}
                disabled={submitting}
                className="px-5 py-2 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-md shadow-rose-950/30 transition-all disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Cancelling...' : 'Yes, Cancel Event'}
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
