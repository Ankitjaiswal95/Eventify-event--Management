import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Users, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { dashboardService } from '../../services/dashboardService';
import { eventService } from '../../services/eventService';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { extractApiError, formatDate } from '../../utils/formatters';

export default function RegistrationsPage() {
  const [registrations, setRegistrations] = useState([]);
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedEventId, setSelectedEventId] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventService
      .getEvents({ limit: 50 })
      .then((res) => setEvents(res.events || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchRegs = async () => {
      setLoading(true);
      try {
        const res = await dashboardService.getRecentRegistrations({
          search,
          eventId: selectedEventId,
          page,
          limit: 15,
        });
        setRegistrations(res.registrations || []);
        setPagination(res.pagination || { total: 0, pages: 1 });
      } catch (err) {
        toast.error(extractApiError(err, 'Failed to load registrations'));
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(fetchRegs, 250);
    return () => clearTimeout(timer);
  }, [search, selectedEventId, page]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">All Registrations</h1>
        <p className="mt-1 text-sm text-slate-500">
          View attendees across every event in your organization.
        </p>
      </div>

      <div className="saas-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by Registration ID, name, email, or phone..."
            className="saas-input pl-10"
          />
        </div>
        <select
          value={selectedEventId}
          onChange={(e) => {
            setSelectedEventId(e.target.value);
            setPage(1);
          }}
          className="saas-input sm:w-64"
        >
          <option value="All">All Events</option>
          {events.map((ev) => (
            <option key={ev._id} value={ev._id}>
              {ev.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading registrations..." />
      ) : registrations.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching registrations"
          description="Try adjusting your search or event filter."
        />
      ) : (
        <div className="saas-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Registration ID</th>
                  <th className="py-3 px-4">Participant</th>
                  <th className="py-3 px-4">Event</th>
                  <th className="py-3 px-4">Ticket Pass</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {registrations.map((reg) => (
                  <tr key={reg._id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-indigo-600">
                      {reg.registrationId}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900">{reg.participantDetails?.name}</p>
                      <p className="text-xs text-slate-500">
                        {reg.participantDetails?.email}
                        {reg.participantDetails?.phone ? ` · ${reg.participantDetails.phone}` : ''}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      {reg.eventId ? (
                        <Link
                          to={`/dashboard/events/${reg.eventId._id}`}
                          className="inline-flex items-center gap-1 font-medium text-slate-800 hover:text-indigo-600"
                        >
                          <span>{reg.eventId.name}</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{reg.ticketCategoryName}</td>
                    <td className="py-3 px-4 text-slate-500 text-xs">
                      {formatDate(reg.registrationDate)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={reg.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>
                Page {page} of {pagination.pages} ({pagination.total} total)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="btn-secondary py-1 px-3 text-xs"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="btn-secondary py-1 px-3 text-xs"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
