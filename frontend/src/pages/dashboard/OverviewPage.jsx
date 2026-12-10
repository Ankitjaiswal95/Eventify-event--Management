import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  CheckCircle2,
  Users,
  Clock,
  PlusCircle,
  ArrowRight,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import toast from 'react-hot-toast';
import { dashboardService } from '../../services/dashboardService';
import StatsCard from '../../components/dashboard/StatsCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { extractApiError, formatDate } from '../../utils/formatters';

export default function OverviewPage() {
  const [data, setData] = useState(null);
  const [recentRegs, setRecentRegs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [statsRes, regsRes] = await Promise.all([
          dashboardService.getStats(),
          dashboardService.getRecentRegistrations({ limit: 6 }),
        ]);
        setData(statsRes);
        setRecentRegs(regsRes.registrations || []);
      } catch (err) {
        toast.error(extractApiError(err, 'Failed to load dashboard overview'));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading organization analytics..." />;
  }

  const stats = data?.stats || {
    totalEvents: 0,
    activeEvents: 0,
    totalRegistrations: 0,
    upcomingEventsCount: 0,
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time snapshot of your events, seats, and attendee signups.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/dashboard/events" className="btn-secondary">
            Manage Events
          </Link>
          <Link to="/dashboard/events/create" className="btn-primary">
            <PlusCircle className="w-4 h-4" />
            <span>Quick Create Event</span>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard
          title="Total Events"
          value={stats.totalEvents}
          subtitle="All events created"
          icon={CalendarDays}
          accent="indigo"
        />
        <StatsCard
          title="Active Events"
          value={stats.activeEvents}
          subtitle="Currently published & live"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatsCard
          title="Total Registrations"
          value={stats.totalRegistrations}
          subtitle="Confirmed participants"
          icon={Users}
          accent="indigo"
        />
        <StatsCard
          title="Upcoming Events"
          value={stats.upcomingEventsCount}
          subtitle="Scheduled from today"
          icon={Clock}
          accent="amber"
        />
      </div>

      {/* Chart + Recent Registrations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="saas-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Registration Trend</h2>
              <p className="text-xs text-slate-500">Confirmed signups over the past 14 days</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.registrationsOverTime || []}>
                <defs>
                  <linearGradient id="regGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="registrations"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  fill="url(#regGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Registrations */}
        <div className="saas-card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Recent Registrations</h2>
            <Link
              to="/dashboard/registrations"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentRegs.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
              <Users className="w-8 h-8 text-slate-300 mb-2" />
              <p className="text-sm font-medium text-slate-600">No registrations yet</p>
              <p className="text-xs text-slate-400 mt-1">
                Publish an event and share its public link.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentRegs.map((reg) => (
                <div key={reg._id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {reg.participantDetails?.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {reg.eventId?.name || 'Event'} · {reg.ticketCategoryName}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded shrink-0">
                    {reg.registrationId}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upcoming & Past Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Events */}
        <div className="saas-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Upcoming Events</h2>
            <Link
              to="/dashboard/events"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              All events
            </Link>
          </div>
          {!data?.upcomingEvents?.length ? (
            <EmptyState
              icon={CalendarDays}
              title="No upcoming events"
              description="Create and publish an upcoming event to start collecting registrations."
              action={
                <Link to="/dashboard/events/create" className="btn-primary text-xs">
                  Create Event
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {data.upcomingEvents.map((ev) => (
                <div
                  key={ev._id}
                  className="p-3.5 rounded-xl border border-slate-200/80 hover:border-indigo-200 transition flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/dashboard/events/${ev._id}`}
                        className="text-sm font-semibold text-slate-900 hover:text-indigo-600 truncate"
                      >
                        {ev.name}
                      </Link>
                      <StatusBadge status={ev.status} />
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span>
                        {formatDate(ev.date)} · {ev.startTime}
                      </span>
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3" /> {ev.venue}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold text-slate-900">
                      {ev.registeredCount} / {ev.maxRegistrations}
                    </p>
                    <p className="text-[11px] text-slate-400">seats</p>
                    {ev.status === 'Published' && (
                      <Link
                        to={`/event/${ev.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-[11px] text-indigo-600 hover:underline mt-1"
                      >
                        Live <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Past Events */}
        <div className="saas-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Past Events</h2>
          </div>
          {!data?.pastEvents?.length ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No past events recorded yet.
            </div>
          ) : (
            <div className="space-y-3">
              {data.pastEvents.map((ev) => (
                <Link
                  key={ev._id}
                  to={`/dashboard/events/${ev._id}`}
                  className="block p-3.5 rounded-xl border border-slate-200/80 hover:border-slate-300 transition flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {ev.name}
                      </span>
                      <StatusBadge status={ev.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{formatDate(ev.date)}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold text-slate-800">
                      {ev.registeredCount} registered
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
