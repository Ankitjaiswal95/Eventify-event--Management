import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Save, Loader2, Ticket } from 'lucide-react';
import toast from 'react-hot-toast';
import { eventService } from '../../services/eventService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { extractApiError, formatDateTimeLocal } from '../../utils/formatters';

export default function TicketBuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [maxRegistrations, setMaxRegistrations] = useState(100);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const res = await eventService.getEventById(id);
        const ev = res.event;
        setEvent(ev);
        setMaxRegistrations(ev.maxRegistrations || 100);
        setTickets(
          (ev.ticketCategories || []).map((t) => ({
            _id: t._id,
            name: t.name,
            description: t.description || '',
            quantity: t.quantity,
            bookedCount: t.bookedCount || 0,
            startDate: formatDateTimeLocal(t.startDate),
            endDate: formatDateTimeLocal(t.endDate),
          }))
        );
      } catch (err) {
        toast.error(extractApiError(err, 'Failed to load tickets'));
        navigate('/dashboard/events');
      } finally {
        setLoading(false);
      }
    };
    loadEvent();
  }, [id, navigate]);

  const addTicketCategory = () => {
    const now = new Date();
    const eventEnd = event?.date ? new Date(event.date) : new Date(Date.now() + 30 * 86400000);
    eventEnd.setHours(23, 59, 0, 0);

    setTickets((prev) => [
      ...prev,
      {
        name: 'Student Pass',
        description: 'Free pass for students and attendees.',
        quantity: 50,
        bookedCount: 0,
        startDate: formatDateTimeLocal(now),
        endDate: formatDateTimeLocal(eventEnd > now ? eventEnd : new Date(Date.now() + 14 * 86400000)),
      },
    ]);
  };

  const updateTicketField = (index, key, value) => {
    setTickets((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [key]: value } : item))
    );
  };

  const removeTicket = (index) => {
    if (tickets[index].bookedCount > 0) {
      toast.error('Cannot remove a ticket category that already has registrations');
      return;
    }
    if (tickets.length <= 1) {
      toast.error('At least one ticket category is required');
      return;
    }
    setTickets((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        maxRegistrations: Number(maxRegistrations),
        ticketCategories: tickets.map((t) => ({
          ...(t._id ? { _id: t._id } : {}),
          name: t.name,
          description: t.description,
          quantity: Number(t.quantity),
          startDate: new Date(t.startDate).toISOString(),
          endDate: new Date(t.endDate).toISOString(),
        })),
      };
      const res = await eventService.updateTickets(id, payload);
      setEvent(res.event);
      toast.success('Ticket categories & capacity saved!');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save ticket settings'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading ticket categories..." />;
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to={`/dashboard/events/${id}`}
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Ticket Categories & Capacity
            </h1>
            <p className="text-sm text-slate-500">
              All passes on Eventify are 100% free. Configure quantities and registration windows.
            </p>
          </div>
        </div>
        <button type="button" onClick={addTicketCategory} className="btn-secondary">
          <Plus className="w-4 h-4" />
          <span>Add Ticket Category</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="saas-card p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Event-Level Maximum Capacity
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Hard cap on total confirmed registrations across all ticket categories (currently{' '}
                <strong>{event?.registeredCount || 0}</strong> booked).
              </p>
            </div>
            <div className="w-40">
              <input
                type="number"
                min={Math.max(1, event?.registeredCount || 1)}
                value={maxRegistrations}
                onChange={(e) => setMaxRegistrations(e.target.value)}
                className="saas-input font-semibold"
                required
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {tickets.map((ticket, index) => {
            const remaining = Math.max(0, Number(ticket.quantity || 0) - ticket.bookedCount);
            return (
              <div key={ticket._id || index} className="saas-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <Ticket className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-slate-900">
                        {ticket.name || `Ticket #${index + 1}`}
                      </span>
                      <span className="ml-2 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700">
                        FREE · {remaining} / {ticket.quantity} available
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeTicket(index)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    title="Remove category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="saas-label">Ticket Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. General Pass, Student Pass, VIP Pass"
                      value={ticket.name}
                      onChange={(e) => updateTicketField(index, 'name', e.target.value)}
                      className="saas-input"
                    />
                  </div>
                  <div>
                    <label className="saas-label">
                      Quantity * (Booked: {ticket.bookedCount})
                    </label>
                    <input
                      type="number"
                      required
                      min={Math.max(1, ticket.bookedCount)}
                      value={ticket.quantity}
                      onChange={(e) => updateTicketField(index, 'quantity', e.target.value)}
                      className="saas-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="saas-label">Description</label>
                  <input
                    type="text"
                    placeholder="What is included in this pass?"
                    value={ticket.description}
                    onChange={(e) => updateTicketField(index, 'description', e.target.value)}
                    className="saas-input"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="saas-label">Registration Start Date *</label>
                    <input
                      type="datetime-local"
                      required
                      value={ticket.startDate}
                      onChange={(e) => updateTicketField(index, 'startDate', e.target.value)}
                      className="saas-input"
                    />
                  </div>
                  <div>
                    <label className="saas-label">Registration End Date *</label>
                    <input
                      type="datetime-local"
                      required
                      value={ticket.endDate}
                      onChange={(e) => updateTicketField(index, 'endDate', e.target.value)}
                      className="saas-input"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end gap-3">
          <Link to={`/dashboard/events/${id}`} className="btn-secondary">
            Back to Event
          </Link>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Tickets & Capacity</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
