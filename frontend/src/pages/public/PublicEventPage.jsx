import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Ticket,
  Users,
  CalendarDays,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { publicService } from '../../services/publicService';
import LandingPageRenderer, {
  getButtonProps,
} from '../../components/landing/LandingPageRenderer';
import DynamicFormRenderer from '../../components/forms/DynamicFormRenderer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { extractApiError, formatDate, getAssetUrl } from '../../utils/formatters';

export default function PublicEventPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [selectedTicketId, setSelectedTicketId] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadEvent = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await publicService.getEventBySlug(slug);
        setEvent(res.event);
        const firstAvailable = res.event.ticketCategories?.find((t) => t.isAvailable);
        if (firstAvailable) {
          setSelectedTicketId(firstAvailable._id);
        } else if (res.event.ticketCategories?.[0]) {
          setSelectedTicketId(res.event.ticketCategories[0]._id);
        }
      } catch (err) {
        setErrorMsg(extractApiError(err, 'Event not found or unavailable.'));
      } finally {
        setLoading(false);
      }
    };
    loadEvent();
  }, [slug]);

  const scrollToRegister = () => {
    document.getElementById('register-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRegistrationSubmit = async (responses) => {
    if (!selectedTicketId) {
      toast.error('Please select a ticket pass');
      return;
    }
    setSubmitting(true);
    try {
      const res = await publicService.registerForEvent(slug, {
        ticketCategoryId: selectedTicketId,
        responses,
      });
      toast.success('Registration confirmed!');
      navigate(`/event/${slug}/confirmation/${res.confirmation.registrationId}`, {
        state: { confirmation: res.confirmation },
      });
    } catch (err) {
      toast.error(extractApiError(err, 'Registration failed'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading event page..." />;
  }

  if (errorMsg || !event) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="saas-card p-8 max-w-md w-full text-center">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-slate-900">Event Unavailable</h1>
          <p className="mt-2 text-sm text-slate-500">{errorMsg}</p>
          <Link to="/" className="btn-primary mt-6">
            Explore Other Events
          </Link>
        </div>
      </div>
    );
  }

  const isPublished = event.status === 'Published';
  const hasAvailableTickets = event.ticketCategories?.some((t) => t.isAvailable);
  const canRegister = isPublished && event.remainingSeats > 0 && hasAvailableTickets;
  const selectedTicket = event.ticketCategories?.find((t) => t._id === selectedTicketId);
  const btnProps = getButtonProps(event.landingPage?.theme);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>Eventify</span>
            </Link>
            <span className="text-slate-300">/</span>
            {event.organization?.logo && (
              <img
                src={getAssetUrl(event.organization.logo)}
                alt={event.organization.name}
                className="w-5 h-5 rounded object-cover shrink-0"
              />
            )}
            <span className="text-xs font-medium text-slate-700 truncate">
              {event.organization?.name}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <StatusBadge status={event.status} />
            {canRegister && (
              <button
                type="button"
                onClick={scrollToRegister}
                style={btnProps.style}
                className={`px-4 py-1.5 text-xs font-semibold transition ${btnProps.className}`}
              >
                Register Now
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Customized Landing Page Content */}
      <LandingPageRenderer
        event={event}
        landingPage={event.landingPage}
        onRegisterClick={scrollToRegister}
      />

      {/* Ticket Selection & Dynamic Registration Section */}
      <section
        id="register-section"
        className="bg-slate-50 border-t border-slate-200 py-14 px-4 sm:px-6"
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
              <Ticket className="w-3.5 h-3.5" />
              Free Registration
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Reserve Your Spot
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              {event.remainingSeats > 0 ? (
                <>
                  <strong>{event.remainingSeats}</strong> of {event.maxRegistrations} total event
                  seats remaining
                </>
              ) : (
                'This event has reached full capacity.'
              )}
            </p>
          </div>

          {!isPublished ? (
            <div className="saas-card p-8 text-center max-w-xl mx-auto">
              <AlertCircle className="w-9 h-9 text-amber-500 mx-auto mb-2" />
              <h3 className="text-lg font-bold text-slate-900">
                {event.status === 'Closed'
                  ? 'Registrations Closed'
                  : 'Event Cancelled'}
              </h3>
              <p className="mt-1.5 text-sm text-slate-500">
                {event.status === 'Closed'
                  ? 'The organizer has closed registrations for this event.'
                  : 'This event has been cancelled by the organizer.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Ticket Categories */}
              <div className="lg:col-span-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-indigo-600" />
                  1. Select Free Ticket Category
                </h3>

                {(event.ticketCategories || []).map((tc) => {
                  const isSelected = selectedTicketId === tc._id;
                  return (
                    <button
                      key={tc._id}
                      type="button"
                      disabled={!tc.isAvailable}
                      onClick={() => setSelectedTicketId(tc._id)}
                      className={`w-full text-left p-4 rounded-xl border transition ${
                        !tc.isAvailable
                          ? 'bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed'
                          : isSelected
                          ? 'bg-white border-indigo-600 ring-2 ring-indigo-600/20 shadow-card'
                          : 'bg-white border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-slate-900 text-sm">{tc.name}</p>
                          {tc.description && (
                            <p className="text-xs text-slate-500 mt-0.5">{tc.description}</p>
                          )}
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 shrink-0">
                          FREE
                        </span>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1 text-slate-600">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          {tc.remainingSeats} / {tc.quantity} seats left
                        </span>
                        <span
                          className={`font-medium ${
                            tc.isAvailable ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {tc.availabilityReason}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400 inline-flex items-center gap-1">
                        <CalendarDays className="w-3 h-3" />
                        Window: {formatDate(tc.startDate)} – {formatDate(tc.endDate)}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Form */}
              <div className="lg:col-span-7 saas-card p-6 sm:p-8">
                <div className="pb-4 mb-5 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      2. Attendee Information
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedTicket
                        ? `Selected Pass: ${selectedTicket.name}`
                        : 'Select an available ticket pass to register'}
                    </p>
                  </div>
                  {selectedTicket?.isAvailable && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  )}
                </div>

                {!canRegister ? (
                  <div className="py-8 text-center text-sm text-slate-500">
                    All passes are currently unavailable or event capacity is full.
                  </div>
                ) : (
                  <DynamicFormRenderer
                    fields={event.registrationForm?.fields || []}
                    onSubmit={handleRegistrationSubmit}
                    submitting={submitting}
                    disabled={!selectedTicket?.isAvailable}
                    submitLabel="Complete Free Registration"
                    buttonStyleObj={btnProps.style}
                    buttonClass={btnProps.className}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
