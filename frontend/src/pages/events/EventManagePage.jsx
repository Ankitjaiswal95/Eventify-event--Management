import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Download,
  Edit3,
  Eye,
  ExternalLink,
  Globe,
  Lock,
  Palette,
  Search,
  Ticket,
  Trash2,
  Users,
  XCircle,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { eventService } from '../../services/eventService';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import StatsCard from '../../components/dashboard/StatsCard';
import { extractApiError, formatDate } from '../../utils/formatters';

export default function EventManagePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [ticketFilter, setTicketFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [formFields, setFormFields] = useState([]);
  const [confirmAction, setConfirmAction] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadEvent = useCallback(async () => {
    try {
      const res = await eventService.getEventById(id);
      setEvent(res.event);
      setFormFields(res.event.registrationForm?.fields || []);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load event'));
      navigate('/dashboard/events');
    }
  }, [id, navigate]);

  const loadRegistrations = useCallback(async () => {
    try {
      const res = await eventService.getRegistrations(id, {
        search,
        ticketCategoryId: ticketFilter,
        startDate,
        endDate,
        page,
        limit: 15,
      });
      setRegistrations(res.registrations || []);
      setStats(res.stats || null);
      setPagination(res.pagination || { total: 0, pages: 1 });
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load participants'));
    } finally {
      setLoading(false);
    }
  }, [id, search, ticketFilter, startDate, endDate, page]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  useEffect(() => {
    const timer = setTimeout(loadRegistrations, 200);
    return () => clearTimeout(timer);
  }, [loadRegistrations]);

  const handleTogglePublish = async () => {
    setActionLoading(true);
    try {
      const next = event.status === 'Published' ? 'Draft' : 'Published';
      const res = await eventService.togglePublish(id, next);
      setEvent(res.event);
      toast.success(res.message);
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    setActionLoading(true);
    try {
      if (confirmAction.type === 'delete') {
        await eventService.deleteEvent(id);
        toast.success('Event deleted');
        navigate('/dashboard/events');
      } else if (confirmAction.type === 'close') {
        const res = await eventService.closeOrCancel(id, 'Closed');
        setEvent(res.event);
        toast.success(res.message);
      } else if (confirmAction.type === 'cancel') {
        const res = await eventService.closeOrCancel(id, 'Cancelled');
        setEvent(res.event);
        toast.success(res.message);
      }
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setActionLoading(false);
      setConfirmAction(null);
    }
  };

  const handleExportCsv = async () => {
    try {
      const response = await eventService.exportRegistrationsCsv(id, {
        search,
        ticketCategoryId: ticketFilter,
        startDate,
        endDate,
      });
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${event?.slug || 'event'}-registrations.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('CSV exported!');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to export CSV'));
    }
  };

  const openParticipantDetail = async (reg) => {
    try {
      const res = await eventService.getRegistrationDetail(id, reg.registrationId);
      setSelectedParticipant(res.registration);
      if (res.formFields) setFormFields(res.formFields);
    } catch {
      setSelectedParticipant(reg);
    }
  };

  if (loading || !event) {
    return <LoadingSpinner label="Loading event command center..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link
            to="/dashboard/events"
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 mt-0.5"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{event.name}</h1>
              <StatusBadge status={event.status} />
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {formatDate(event.date)} · {event.startTime} - {event.endTime} · {event.venue}
            </p>
          </div>
        </div>

        {/* Event Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={actionLoading}
            onClick={handleTogglePublish}
            className={event.status === 'Published' ? 'btn-secondary' : 'btn-primary'}
          >
            <Globe className="w-4 h-4" />
            <span>{event.status === 'Published' ? 'Unpublish' : 'Publish Event'}</span>
          </button>

          {event.status !== 'Draft' && (
            <Link to={`/event/${event.slug}`} target="_blank" className="btn-secondary">
              <ExternalLink className="w-4 h-4" />
              <span>Public Page</span>
            </Link>
          )}

          {event.status === 'Published' && (
            <button
              type="button"
              onClick={() =>
                setConfirmAction({
                  type: 'close',
                  title: 'Close Registrations?',
                  message:
                    'Visitors will still be able to view the event landing page, but new registrations will be disabled.',
                  confirmLabel: 'Close Registrations',
                  variant: 'primary',
                })
              }
              className="btn-secondary"
            >
              <Lock className="w-4 h-4" />
              <span>Close Regs</span>
            </button>
          )}

          {event.status !== 'Cancelled' && (
            <button
              type="button"
              onClick={() =>
                setConfirmAction({
                  type: 'cancel',
                  title: 'Cancel Event?',
                  message: 'This marks the event as Cancelled and stops all new registrations.',
                  confirmLabel: 'Cancel Event',
                  variant: 'danger',
                })
              }
              className="btn-secondary text-rose-600 hover:bg-rose-50"
            >
              <XCircle className="w-4 h-4" />
              <span>Cancel Event</span>
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              setConfirmAction({
                type: 'delete',
                title: 'Delete Event Permanently?',
                message:
                  'This permanently removes the event and all participant registration records. This cannot be undone.',
                confirmLabel: 'Delete Event',
                variant: 'danger',
              })
            }
            className="btn-danger"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Builder & Config Shortcuts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Link
          to={`/dashboard/events/${id}/edit`}
          className="saas-card p-4 hover:border-indigo-300 transition flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
            <Edit3 className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Edit Event</p>
            <p className="text-xs text-slate-500">Details & media</p>
          </div>
        </Link>

        <Link
          to={`/dashboard/events/${id}/landing-page`}
          className="saas-card p-4 hover:border-indigo-300 transition flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Palette className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Landing Page</p>
            <p className="text-xs text-slate-500">Visual builder</p>
          </div>
        </Link>

        <Link
          to={`/dashboard/events/${id}/form-builder`}
          className="saas-card p-4 hover:border-indigo-300 transition flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ClipboardList className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Form Builder</p>
            <p className="text-xs text-slate-500">
              {event.registrationForm?.fields?.length || 0} fields
            </p>
          </div>
        </Link>

        <Link
          to={`/dashboard/events/${id}/tickets`}
          className="saas-card p-4 hover:border-indigo-300 transition flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Ticket className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Ticket Passes</p>
            <p className="text-xs text-slate-500">
              {event.ticketCategories?.length || 0} categories
            </p>
          </div>
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Registrations"
          value={stats?.totalRegistrations ?? event.registeredCount}
          subtitle="Confirmed attendees"
          icon={Users}
          accent="indigo"
        />
        <StatsCard
          title="Remaining Seats"
          value={
            stats?.remainingSeats ??
            Math.max(0, event.maxRegistrations - event.registeredCount)
          }
          subtitle="Available spots"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatsCard
          title="Event Capacity"
          value={stats?.maxRegistrations ?? event.maxRegistrations}
          subtitle="Maximum allowed"
          icon={CalendarDays}
          accent="slate"
        />
        <StatsCard
          title="Ticket Categories"
          value={stats?.ticketStats?.length ?? event.ticketCategories?.length ?? 0}
          subtitle="Free pass tiers"
          icon={Ticket}
          accent="amber"
        />
      </div>

      {/* Per Ticket Category Breakdown */}
      {stats?.ticketStats?.length > 0 && (
        <div className="saas-card p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">
            Registrations per Ticket Category
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {stats.ticketStats.map((tc) => {
              const pct = Math.min(100, Math.round((tc.bookedCount / (tc.quantity || 1)) * 100));
              return (
                <div
                  key={tc._id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900">{tc.name}</span>
                    <span className="text-xs font-medium text-indigo-600">
                      {tc.remainingSeats} left
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {tc.bookedCount} booked of {tc.quantity} seats
                  </p>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full mt-2 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Participant Management Table */}
      <div className="saas-card overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Registered Participants</h2>
            <p className="text-xs text-slate-500">
              Search, filter by ticket or date, inspect custom responses, or export to CSV.
            </p>
          </div>
          <button type="button" onClick={handleExportCsv} className="btn-secondary">
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="p-4 bg-slate-50/70 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, phone..."
              className="saas-input pl-10"
            />
          </div>

          <select
            value={ticketFilter}
            onChange={(e) => {
              setTicketFilter(e.target.value);
              setPage(1);
            }}
            className="saas-input"
          >
            <option value="All">All Ticket Categories</option>
            {event.ticketCategories?.map((tc) => (
              <option key={tc._id} value={tc._id}>
                {tc.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
            className="saas-input"
            title="Registered from date"
          />

          <input
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
            className="saas-input"
            title="Registered until date"
          />
        </div>

        {registrations.length === 0 ? (
          <div className="p-10 text-center">
            <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">No participants found</p>
            <p className="text-xs text-slate-400 mt-1">
              {event.status === 'Draft'
                ? 'Publish this event to start accepting registrations.'
                : 'No registrations match the current filters.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Registration ID</th>
                  <th className="py-3 px-4">Participant Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Ticket Category</th>
                  <th className="py-3 px-4">Registration Date</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {registrations.map((reg) => (
                  <tr key={reg._id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-indigo-600">
                      {reg.registrationId}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {reg.participantDetails?.name}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{reg.participantDetails?.email}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {reg.participantDetails?.phone || '—'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                        {reg.ticketCategoryName}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500">
                      {formatDate(reg.registrationDate)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openParticipantDetail(reg)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Page {page} of {pagination.pages} ({pagination.total} participants)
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

      {/* Participant Detail Modal */}
      {selectedParticipant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-elevated max-w-lg w-full max-h-[85vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-xs font-mono font-semibold text-indigo-600">
                  {selectedParticipant.registrationId}
                </p>
                <h3 className="text-lg font-bold text-slate-900">
                  {selectedParticipant.participantDetails?.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedParticipant(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <p className="text-xs text-slate-500">Ticket Pass</p>
                  <p className="font-semibold text-slate-900">
                    {selectedParticipant.ticketCategoryName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Registered On</p>
                  <p className="font-semibold text-slate-900">
                    {formatDate(selectedParticipant.registrationDate)}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Submitted Form Responses
                </h4>
                {Object.entries(selectedParticipant.customResponses || {}).map(([key, val]) => {
                  const matchedField = formFields.find((f) => f.name === key);
                  const displayVal = Array.isArray(val) ? val.join(', ') : String(val || '—');
                  return (
                    <div
                      key={key}
                      className="py-2 border-b border-slate-100 flex flex-col sm:flex-row sm:justify-between gap-1"
                    >
                      <span className="text-xs font-medium text-slate-500">
                        {matchedField?.label || key}
                      </span>
                      <span className="text-sm font-medium text-slate-900 sm:text-right">
                        {displayVal}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.title}
        message={confirmAction?.message}
        confirmLabel={confirmAction?.confirmLabel}
        variant={confirmAction?.variant}
        loading={actionLoading}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
