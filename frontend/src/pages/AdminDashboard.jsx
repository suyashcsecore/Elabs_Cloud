import React, { useState, useEffect } from 'react';
import { adminApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import {
  Shield,
  Search,
  AlertTriangle,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import AdminWidgetBoard from '../components/AdminWidgetBoard';
import ContributionSkyline from '../components/ContributionSkyline';
import PrismaHeroBackground from '../components/PrismaHeroBackground';
import NavGlowButton from '../components/NavGlowButton';

export default function AdminDashboard() {
  const toast = useToast();
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshFailed, setRefreshFailed] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [userSearch, setUserSearch] = useState('');

  // Confirmation modal state
  const [pendingAction, setPendingAction] = useState(null);
  const [submittingAction, setSubmittingAction] = useState(false);

  useEffect(() => {
    let request;
    let timer;

    async function refresh() {
      if (document.hidden || request) return;
      clearTimeout(timer);
      const controller = new AbortController();
      request = controller;
      try {
        const [overview, eventList] = await Promise.all([
          adminApi.getSummary({ signal: controller.signal }),
          adminApi.getEvents({ signal: controller.signal }),
        ]);
        if (controller.signal.aborted) return;
        setSummary((previous) => {
          const next = overview.data;
          const history = next.registrationHistory;
          const previousHistory = previous?.registrationHistory;
          if (history && previousHistory?.length === history.length &&
              history.every(({ date, count }, index) =>
                date === previousHistory[index].date && count === previousHistory[index].count
              )) {
            return { ...next, registrationHistory: previousHistory };
          }
          return next;
        });
        setAllEvents(eventList.data.events);
        setLastUpdated(new Date());
        setRefreshFailed(false);
      } catch {
        if (!controller.signal.aborted) setRefreshFailed(true);
      } finally {
        if (!controller.signal.aborted) {
          controller.abort();
          request = undefined;
          if (!document.hidden) timer = setTimeout(refresh, 5000);
        }
      }
    }

    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      request?.abort();
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [refreshVersion]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const params = { limit: 50, ...(userSearch && { search: userSearch }) };
        const response = await adminApi.getUsers(params, { signal: controller.signal });
        if (!controller.signal.aborted) setUsers(response.data?.users || []);
      } catch (error) {
        if (!controller.signal.aborted) console.error('Failed to load users:', error);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [userSearch, refreshVersion]);

  const handleConfirmAction = async () => {
    if (!pendingAction) return;
    setSubmittingAction(true);

    try {
      if (pendingAction.type === 'role') {
        await adminApi.updateRole(pendingAction.userId, pendingAction.newRole);
        toast.success(`Role for ${pendingAction.userName} updated to ${pendingAction.newRole}`);
      } else if (pendingAction.type === 'status') {
        await adminApi.updateStatus(pendingAction.userId, pendingAction.newStatus);
        toast.success(`Account for ${pendingAction.userName} is now ${pendingAction.newStatus}`);
      }
      setPendingAction(null);
      setRefreshVersion((version) => version + 1);
    } catch (err) {
      toast.error(err.message || 'Action failed.');
    } finally {
      setSubmittingAction(false);
    }
  };

  return (
    <PrismaHeroBackground className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      {/* Header */}
      <div className="mb-10 pb-6 border-b border-[#292929]">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#FF6A00]/10 text-[#FF6A00] border border-[#FF6A00]/30 mb-2">
          <Shield className="w-3.5 h-3.5" />
          <span>System Governance</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F5F5]">
          Admin Control Center
        </h1>
        <p className="text-sm text-[#A3A3A3] mt-1">
          Monitor registration velocity, manage student and organizer privileges, and review system stats.
        </p>
      </div>

      <AdminWidgetBoard
        summary={summary}
        events={allEvents}
        lastUpdated={lastUpdated}
        refreshFailed={refreshFailed}
      />

      <div className="tilt-glass admin-glass mb-12 rounded-2xl [--color-background:#10192970] [--color-border:#afc9fa30] [--color-foreground:#f5f8ff] [--color-muted-foreground:#d0dbf3]">
        {summary?.registrationHistory ? (
          <ContributionSkyline data={summary.registrationHistory} unit="registration" palette="github" />
        ) : (
          <section aria-label="Registration history" className="p-5 text-sm text-slate-200">
            {summary
              ? 'This server provides 14 days of history. See Registration activity above.'
              : refreshFailed ? 'Could not load registration history. Retrying…' : 'Loading registration history…'}
          </section>
        )}
      </div>

      {/* User Governance Table with Role Dropdown & Enable/Disable Toggle */}
      <div className="space-y-4 mb-14">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#F5F5F5]">
              User Role & Access Governance
            </h2>
            <p className="text-xs text-[#A3A3A3]">
              Assign Organizer privileges, demote to Student, or disable platform access
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A3A3A3]" />
            <input
              type="text"
              placeholder="Search user name or email..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#141414] border border-[#292929] text-xs sm:text-sm focus:outline-none focus:border-[#FF6A00] text-[#F5F5F5] placeholder:text-[#A3A3A3]"
            />
          </div>
        </div>

        <div className="tilt-glass admin-glass admin-glass-table rounded-2xl">
          <div className="overflow-x-auto rounded-[inherit]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0B0B0C] text-xs uppercase font-semibold text-[#A3A3A3] border-b border-[#292929]">
                <tr>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#292929]">
                {users.map((u) => {
                  const isAdmin = u.role === 'ADMIN';
                  const isUserActive = u.status === 'ACTIVE';

                  return (
                    <tr key={u.id} className="hover:bg-[#1A1A1D]/50 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-[#F5F5F5]">
                        {u.name}
                      </td>
                      <td className="py-3.5 px-4 text-[#A3A3A3] text-xs">
                        {u.email}
                      </td>
                      <td className="py-3.5 px-4">
                        {isAdmin ? (
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FF6A00]/10 text-[#FF6A00] border border-[#FF6A00]/30">
                            ADMIN
                          </span>
                        ) : (
                          <select
                            value={u.role}
                            onChange={(e) =>
                              setPendingAction({
                                type: 'role',
                                userId: u.id,
                                userName: u.name,
                                newRole: e.target.value,
                              })
                            }
                            className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#18181A] border border-[#292929] text-[#F5F5F5] focus:outline-none focus:border-[#FF6A00]"
                          >
                            <option value="STUDENT">STUDENT</option>
                            <option value="ORGANIZER">ORGANIZER</option>
                          </select>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                            isUserActive
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {!isAdmin && (
                          <NavGlowButton
                            type="button"
                            glowColor={isUserActive ? 'red' : 'green'}
                            onClick={() =>
                              setPendingAction({
                                type: 'status',
                                userId: u.id,
                                userName: u.name,
                                newStatus: isUserActive ? 'DEACTIVATED' : 'ACTIVE',
                              })
                            }
                            className="min-h-8 px-3 text-xs font-semibold"
                          >
                            {isUserActive ? 'Deactivate' : 'Activate'}
                          </NavGlowButton>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* All-Events Overview Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#F5F5F5]">
            All-Events Platform Overview
          </h2>
          <span className="text-xs text-[#A3A3A3]">{allEvents.length} events recorded</span>
        </div>

        <div className="tilt-glass admin-glass admin-glass-table rounded-2xl">
          <div className="overflow-x-auto rounded-[inherit]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0B0B0C] text-xs uppercase font-semibold text-[#A3A3A3] border-b border-[#292929]">
                <tr>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Organizer</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Bookings / Cap</th>
                  <th className="py-3 px-4">Start Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#292929]">
                {allEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-[#1A1A1D]/50 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-[#F5F5F5] max-w-xs truncate">
                      {ev.title}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#A3A3A3]">
                      {ev.organizer_name}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6A00] bg-[#FF6A00]/10 px-2 py-0.5 rounded-md border border-[#FF6A00]/20">
                        {ev.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          ev.status === 'PUBLISHED'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : ev.status === 'CANCELLED'
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}
                      >
                        {ev.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-[#F5F5F5]">
                      <strong>{ev.registered_count || 0}</strong> / {ev.capacity}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#A3A3A3]">
                      {new Date(ev.start_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Role and Status Changes */}
      {pendingAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="bg-[#121214] rounded-3xl border border-[#292929] shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#292929] mb-4">
              <div className="flex items-center gap-2 text-[#FF6A00] font-bold">
                <AlertTriangle className="w-5 h-5" />
                <span>Confirm Governance Action</span>
              </div>
              <button onClick={() => setPendingAction(null)} className="text-[#A3A3A3] hover:text-[#F5F5F5] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#A3A3A3] mb-6 leading-relaxed">
              {pendingAction.type === 'role' ? (
                <>
                  Are you sure you want to change the role for{' '}
                  <strong className="text-[#F5F5F5]">"{pendingAction.userName}"</strong> to{' '}
                  <span className="font-bold text-[#FF6A00]">
                    {pendingAction.newRole}
                  </span>
                  ?
                </>
              ) : (
                <>
                  Are you sure you want to set status for{' '}
                  <strong className="text-[#F5F5F5]">"{pendingAction.userName}"</strong> to{' '}
                  <span className="font-bold text-rose-400">
                    {pendingAction.newStatus}
                  </span>
                  ? Disabled accounts cannot log in to the portal.
                </>
              )}
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                className="px-4 py-2 text-sm font-semibold text-[#A3A3A3] hover:text-[#F5F5F5] hover:bg-[#1A1A1C] rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                disabled={submittingAction}
                className="shiny-button shiny-button--orange px-5 py-2 text-sm font-bold transition-all disabled:opacity-50 cursor-pointer"
              >
                {submittingAction ? 'Updating...' : 'Confirm Action'}
              </button>
            </div>
          </div>
        </div>
      )}
    </PrismaHeroBackground>
  );
}
