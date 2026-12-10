import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  CalendarDays,
  Users,
  ShieldCheck,
  LogOut,
  Search,
  Trash2,
  Power,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService';
import { useAuth } from '../../hooks/useAuth';
import StatsCard from '../../components/dashboard/StatsCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { extractApiError, formatDate } from '../../utils/formatters';

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('organizations');
  const [stats, setStats] = useState(null);
  const [organizations, setOrganizations] = useState([]);
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadAdminData = useCallback(async () => {
    try {
      const [statsRes, orgsRes, eventsRes] = await Promise.all([
        adminService.getStats(),
        adminService.getOrganizations({ search }),
        adminService.getEvents({ search }),
      ]);
      setStats(statsRes.stats);
      setOrganizations(orgsRes.organizations || []);
      setEvents(eventsRes.events || []);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load admin console'));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(loadAdminData, 200);
    return () => clearTimeout(timer);
  }, [loadAdminData]);

  const handleToggleOrgStatus = async (org) => {
    const nextStatus = org.status === 'active' ? 'inactive' : 'active';
    try {
      const res = await adminService.updateOrganizationStatus(org._id, nextStatus);
      toast.success(res.message);
      setOrganizations((prev) =>
        prev.map((o) => (o._id === org._id ? { ...o, status: nextStatus } : o))
      );
      loadAdminData();
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleRemoveEvent = async () => {
    if (!confirmDelete) return;
    setActionLoading(true);
    try {
      await adminService.removeEvent(confirmDelete._id);
      toast.success('Event removed from platform');
      setEvents((prev) => prev.filter((e) => e._id !== confirmDelete._id));
      loadAdminData();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setActionLoading(false);
      setConfirmDelete(null);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold tracking-tight text-sm sm:text-base">
                Eventify Admin Console
              </span>
              <span className="block text-[11px] text-slate-400">{user?.email}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" className="text-xs text-slate-300 hover:text-white">
              Public Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {loading && !stats ? (
          <LoadingSpinner label="Loading platform metrics..." />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatsCard
                title="Total Organizations"
                value={stats?.totalOrganizations || 0}
                subtitle={`${stats?.activeOrganizations || 0} active`}
                icon={Building2}
                accent="indigo"
              />
              <StatsCard
                title="Total Events"
                value={stats?.totalEvents || 0}
                subtitle={`${stats?.publishedEvents || 0} published`}
                icon={CalendarDays}
                accent="amber"
              />
              <StatsCard
                title="Total Registrations"
                value={stats?.totalRegistrations || 0}
                subtitle="Across all organizations"
                icon={Users}
                accent="emerald"
              />
            </div>

            <div className="saas-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('organizations')}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                    activeTab === 'organizations'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Organizations ({organizations.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('events')}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                    activeTab === 'events'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  All Events ({events.length})
                </button>
              </div>
              <div className="relative sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search organizations or events..."
                  className="saas-input pl-10"
                />
              </div>
            </div>

            {activeTab === 'organizations' ? (
              <div className="saas-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">Organization</th>
                        <th className="py-3 px-4">Contact</th>
                        <th className="py-3 px-4">Events</th>
                        <th className="py-3 px-4">Registrations</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {organizations.map((org) => (
                        <tr key={org._id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-slate-900">{org.name}</p>
                            <p className="text-xs text-slate-400">
                              Joined {formatDate(org.createdAt)}
                            </p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="text-slate-700">{org.email}</p>
                            <p className="text-xs text-slate-400">{org.phone}</p>
                          </td>
                          <td className="py-3 px-4 font-medium">{org.eventsCount}</td>
                          <td className="py-3 px-4 font-medium">{org.registrationsCount}</td>
                          <td className="py-3 px-4">
                            <StatusBadge status={org.status} />
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleToggleOrgStatus(org)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                                org.status === 'active'
                                  ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                                  : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                              }`}
                            >
                              <Power className="w-3.5 h-3.5" />
                              {org.status === 'active' ? 'Deactivate' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="saas-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">Event</th>
                        <th className="py-3 px-4">Organization</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Registrations</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {events.map((ev) => (
                        <tr key={ev._id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-slate-900">{ev.name}</p>
                            <p className="text-xs text-slate-400">
                              {ev.category} · /event/{ev.slug}
                            </p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="text-slate-700">{ev.organizationId?.name}</p>
                            <p className="text-xs text-slate-400">{ev.organizationId?.email}</p>
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600">
                            {formatDate(ev.date)}
                          </td>
                          <td className="py-3 px-4">
                            {ev.registeredCount} / {ev.maxRegistrations}
                          </td>
                          <td className="py-3 px-4">
                            <StatusBadge status={ev.status} />
                          </td>
                          <td className="py-3 px-4 text-right space-x-2">
                            {ev.status !== 'Draft' && (
                              <Link
                                to={`/event/${ev.slug}`}
                                target="_blank"
                                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                View
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(ev)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Remove Event?"
        message={`Are you sure you want to remove "${confirmDelete?.name}" and all its registrations from the platform?`}
        confirmLabel="Remove Event"
        variant="danger"
        loading={actionLoading}
        onConfirm={handleRemoveEvent}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
