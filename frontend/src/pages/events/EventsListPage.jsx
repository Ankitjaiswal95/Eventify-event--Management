import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Search,
  CalendarDays,
  MapPin,
  Users,
  ExternalLink,
  Palette,
  ClipboardList,
  Ticket,
  Settings2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { eventService } from '../../services/eventService';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { extractApiError, formatDate, getAssetUrl } from '../../utils/formatters';

const STATUS_TABS = ['All', 'Published', 'Draft', 'Closed', 'Cancelled'];

export default function EventsListPage() {
  const [events, setEvents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEvents = async () => {
      setLoading(true);
      try {
        const res = await eventService.getEvents({
          status: statusFilter,
          search,
          limit: 30,
        });
        setEvents(res.events || []);
      } catch (err) {
        toast.error(extractApiError(err, 'Failed to fetch events'));
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(loadEvents, 200);
    return () => clearTimeout(timer);
  }, [statusFilter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Events</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, customize landing pages, configure registration forms, and manage attendees.
          </p>
        </div>
        <Link to="/dashboard/events/create" className="btn-primary">
          <PlusCircle className="w-4 h-4" />
          <span>Create Event</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="saas-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                statusFilter === tab
                  ? 'bg-indigo-600 text-white shadow-subtle'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="relative md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events..."
            className="saas-input pl-10"
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your events..." />
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No events found"
          description="Create your first event to launch a custom landing page and start accepting registrations."
          action={
            <Link to="/dashboard/events/create" className="btn-primary">
              <PlusCircle className="w-4 h-4" />
              <span>Create First Event</span>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {events.map((ev) => {
            const pct = Math.min(
              100,
              Math.round(((ev.registeredCount || 0) / (ev.maxRegistrations || 1)) * 100)
            );
            return (
              <div
                key={ev._id}
                className="saas-card overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                <div className="h-36 bg-gradient-to-br from-indigo-600 to-slate-900 relative overflow-hidden">
                  {ev.banner ? (
                    <img
                      src={getAssetUrl(ev.banner)}
                      alt={ev.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/25">
                      <CalendarDays className="w-12 h-12" />
                    </div>
                  )}
                  <div className="absolute top-3 right-3">
                    <StatusBadge status={ev.status} className="shadow-sm" />
                  </div>
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/90 text-slate-800 backdrop-blur">
                      {ev.category}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <Link
                    to={`/dashboard/events/${ev._id}`}
                    className="text-base font-bold text-slate-900 hover:text-indigo-600 line-clamp-1"
                  >
                    {ev.name}
                  </Link>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">{ev.description}</p>

                  <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        {formatDate(ev.date)} · {ev.startTime} - {ev.endTime}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {ev.eventType} · {ev.venue}
                      </span>
                    </div>
                  </div>

                  {/* Capacity progress */}
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        {ev.registeredCount} / {ev.maxRegistrations} registered
                      </span>
                      <span className="text-slate-400">{pct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Quick Builder Links */}
                  <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
                    <Link
                      to={`/dashboard/events/${ev._id}`}
                      className="btn-secondary py-1.5 px-2.5 text-xs justify-center"
                    >
                      <Settings2 className="w-3.5 h-3.5" />
                      <span>Manage</span>
                    </Link>
                    <Link
                      to={`/dashboard/events/${ev._id}/landing-page`}
                      className="btn-secondary py-1.5 px-2.5 text-xs justify-center"
                    >
                      <Palette className="w-3.5 h-3.5" />
                      <span>Page Builder</span>
                    </Link>
                    <Link
                      to={`/dashboard/events/${ev._id}/form-builder`}
                      className="btn-secondary py-1.5 px-2.5 text-xs justify-center"
                    >
                      <ClipboardList className="w-3.5 h-3.5" />
                      <span>Form Builder</span>
                    </Link>
                    <Link
                      to={`/dashboard/events/${ev._id}/tickets`}
                      className="btn-secondary py-1.5 px-2.5 text-xs justify-center"
                    >
                      <Ticket className="w-3.5 h-3.5" />
                      <span>Tickets</span>
                    </Link>
                  </div>

                  {ev.status !== 'Draft' && (
                    <Link
                      to={`/event/${ev.slug}`}
                      target="_blank"
                      className="mt-3 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                    >
                      <span>Open Public Page (/event/{ev.slug})</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
