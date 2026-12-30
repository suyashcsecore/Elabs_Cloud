import ActivityChart from '../components/ActivityChart';
import CertificateHistory from '../components/CertificateHistory';
import React, { useState, useEffect } from 'react';
import { adminApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import {
  Shield,
  Users,
  Calendar,
  CheckSquare,
  Search,
  TrendingUp,
  AlertTriangle,
  UserCheck,
  UserX,
  X,
  Layers,
  Sparkles,
} from 'lucide-react';
import Skeleton from '../components/Skeleton';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';

const PIE_COLORS = ['#FF6A00', '#FF8C32', '#ef4444'];

export default function AdminDashboard() {
  const toast = useToast();
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');

  // Confirmation modal state
  const [pendingAction, setPendingAction] = useState(null);
  const [submittingAction, setSubmittingAction] = useState(false);

  const fetchSummary = async () => {
    try {
      const res = await adminApi.getSummary();
      setSummary(res.data || null);
    } catch (err) {
      console.error('Failed to load admin summary:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await adminApi.getUsers({ search: userSearch || undefined, limit: 50 });
      setUsers(res.data?.users || []);
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  const fetchAllEvents = async () => {
    try {
      const res = await adminApi.getEvents();
      setAllEvents(res.data?.events || []);
    } catch (err) {
      console.error('Failed to load events:', err);
    }
  };

  const loadAll = async () => {
    setLoading(true);
    await Promise.all([fetchSummary(), fetchUsers(), fetchAllEvents()]);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
    const interval = setInterval(() => {
      fetchSummary();
      fetchAllEvents();
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 300);
    return () => clearTimeout(timer);
  }, [userSearch]);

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
      await fetchUsers();
      await fetchSummary();
    } catch (err) {
      toast.error(err.message || 'Action failed.');
    } finally {
      setSubmittingAction(false);
    }
  };

  // Prepare chart data
  const registrationsLineData = summary?.registrationsLast14Days || [];

  const eventsDonutData = summary?.eventsByStatus
    ? [
        { name: 'Published', value: summary.eventsByStatus.published || 0 },
        { name: 'Draft', value: summary.eventsByStatus.draft || 0 },
        { name: 'Cancelled', value: summary.eventsByStatus.cancelled || 0 },
      ].filter((d) => d.value > 0)
    : [];

  const topEventsBarData = (summary?.topEvents || []).map((e) => ({
    name: e.title.length > 18 ? e.title.substring(0, 18) + '...' : e.title,
    seats: e.active_registrations,
    capacity: e.capacity,
  }));

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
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
      <CertificateHistory />
      <ActivityChart />

      {/* Metrics Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          <Skeleton className="h-32 rounded-2xl bg-[#141414]" />
          <Skeleton className="h-32 rounded-2xl bg-[#141414]" />
          <Skeleton className="h-32 rounded-2xl bg-[#141414]" />
        </div>
      ) : (
        summary && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
            <div className="bg-[#141414] rounded-2xl border border-[#292929] p-6 shadow-sm">
              <div className="flex items-center justify-between text-[#FF6A00] mb-3">
                <span className="text-xs font-bold uppercase tracking-wider">Registered Users</span>
                <Users className="w-5 h-5" />
              </div>
              <div className="text-3xl font-extrabold text-[#F5F5F5]">
                {summary.usersByRole?.total || 0}
              </div>
              <div className="text-xs text-[#A3A3A3] mt-2">
                {summary.usersByRole?.student || 0} Students / {summary.usersByRole?.organizer || 0} Organizers
              </div>
            </div>

            <div className="bg-[#141414] rounded-2xl border border-[#292929] p-6 shadow-sm">
              <div className="flex items-center justify-between text-[#FF8C32] mb-3">
                <span className="text-xs font-bold uppercase tracking-wider">Total Events</span>
                <Calendar className="w-5 h-5" />
              </div>
              <div className="text-3xl font-extrabold text-[#F5F5F5]">
                {summary.eventsByStatus?.total || 0}
              </div>
              <div className="text-xs text-[#A3A3A3] mt-2">
                {summary.eventsByStatus?.published || 0} Published ({summary.eventsByStatus?.totalCapacity || 0} seats capacity)
              </div>
            </div>

            <div className="bg-[#141414] rounded-2xl border border-[#292929] p-6 shadow-sm">
              <div className="flex items-center justify-between text-emerald-400 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider">Active Bookings</span>
                <CheckSquare className="w-5 h-5" />
              </div>
              <div className="text-3xl font-extrabold text-[#F5F5F5]">
                {summary.totalActiveRegistrations || 0}
              </div>
              <div className="text-xs text-[#A3A3A3] mt-2">
                Confirmed reservations ({summary.totalRegistrations - summary.totalActiveRegistrations} cancelled)
              </div>
            </div>
          </div>
        )
      )}

      {/* Analytics Charts Section (Recharts) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Registrations Per Day (Line Chart, 7 cols) */}
        <div className="lg:col-span-7 bg-[#141414] rounded-2xl border border-[#292929] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#F5F5F5] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#FF6A00]" />
              <span>Registrations Velocity (Last 14 Days)</span>
            </h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={registrationsLineData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.08} stroke="#A3A3A3" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#A3A3A3' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#A3A3A3' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181A',
                    borderRadius: '0.75rem',
                    border: '1px solid #292929',
                    color: '#F5F5F5',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="activeCount"
                  name="Active Bookings"
                  stroke="#FF6A00"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#FF6A00' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Events By Status (Donut Chart, 5 cols) */}
        <div className="lg:col-span-5 bg-[#141414] rounded-2xl border border-[#292929] p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-[#F5F5F5] mb-1">
              Events Distribution
            </h3>
            <span className="text-xs text-[#A3A3A3]">By workflow status</span>
          </div>
          <div className="h-56 w-full flex items-center justify-center">
            {eventsDonutData.length === 0 ? (
              <span className="text-xs text-[#A3A3A3]">No events data</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={eventsDonutData}
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {eventsDonutData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181A',
                      borderRadius: '0.75rem',
                      border: '1px solid #292929',
                      color: '#F5F5F5',
                      fontSize: '12px',
                    }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', color: '#A3A3A3' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Top 5 Events By Registrations (Bar Chart, full 12 cols) */}
        {topEventsBarData.length > 0 && (
          <div className="lg:col-span-12 bg-[#141414] rounded-2xl border border-[#292929] p-6 shadow-sm">
            <h3 className="text-base font-bold text-[#F5F5F5] mb-4">
              Top Events by Active Registrations
            </h3>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topEventsBarData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.08} stroke="#A3A3A3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#A3A3A3' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#A3A3A3' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181A',
                      borderRadius: '0.75rem',
                      border: '1px solid #292929',
                      color: '#F5F5F5',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="seats" name="Booked Seats" fill="#FF8C32" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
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

        <div className="bg-[#141414] rounded-2xl border border-[#292929] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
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
                          <button
                            onClick={() =>
                              setPendingAction({
                                type: 'status',
                                userId: u.id,
                                userName: u.name,
                                newStatus: isUserActive ? 'DEACTIVATED' : 'ACTIVE',
                              })
                            }
                            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              isUserActive
                                ? 'text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20'
                                : 'text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20'
                            }`}
                          >
                            {isUserActive ? 'Deactivate' : 'Activate'}
                          </button>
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

        <div className="bg-[#141414] rounded-2xl border border-[#292929] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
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
                className="px-5 py-2 text-sm font-bold text-[#0B0B0C] bg-[#FF6A00] hover:bg-[#FF8C32] rounded-xl shadow-md shadow-orange-950/30 transition-all disabled:opacity-50 cursor-pointer"
              >
                {submittingAction ? 'Updating...' : 'Confirm Action'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
