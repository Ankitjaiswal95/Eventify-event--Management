import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  CalendarDays,
  MapPin,
  Ticket,
  User,
  ArrowLeft,
  Printer,
  Sparkles,
} from 'lucide-react';
import { publicService } from '../../services/publicService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

export default function ConfirmationPage() {
  const { slug, registrationId } = useParams();
  const location = useLocation();
  const [confirmation, setConfirmation] = useState(location.state?.confirmation || null);
  const [loading, setLoading] = useState(!location.state?.confirmation);

  useEffect(() => {
    if (confirmation) return;
    const fetchConfirmation = async () => {
      try {
        const res = await publicService.getConfirmation(registrationId);
        setConfirmation(res.confirmation);
      } catch {
        setConfirmation(null);
      } finally {
        setLoading(false);
      }
    };
    fetchConfirmation();
  }, [confirmation, registrationId]);

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading your pass confirmation..." />;
  }

  if (!confirmation) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="saas-card p-8 max-w-md w-full text-center">
          <h1 className="text-lg font-bold text-slate-900">Confirmation Not Found</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            We could not find registration ID {registrationId}.
          </p>
          <Link to={`/event/${slug}`} className="btn-primary mt-5">
            Return to Event Page
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-xl mx-auto space-y-6">
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 mb-4">
            <Sparkles className="w-4 h-4" />
            <span>Eventify Digital Pass</span>
          </div>
        </div>

        <div className="saas-card overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-8 text-white text-center">
            <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Registration Confirmed!</h1>
            <p className="mt-1.5 text-sm text-emerald-50">
              A confirmation email has been sent to {confirmation.participantEmail}.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                Registration ID
              </p>
              <p className="mt-1 text-2xl font-mono font-bold text-indigo-900 tracking-wider">
                {confirmation.registrationId}
              </p>
            </div>

            <div className="space-y-3.5 text-sm">
              <div className="flex items-start justify-between gap-4 py-2 border-b border-slate-100">
                <span className="text-slate-500 inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-slate-400" /> Event Name
                </span>
                <span className="font-semibold text-slate-900 text-right">
                  {confirmation.eventName}
                </span>
              </div>

              <div className="flex items-start justify-between gap-4 py-2 border-b border-slate-100">
                <span className="text-slate-500 inline-flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-400" /> Participant Name
                </span>
                <span className="font-semibold text-slate-900 text-right">
                  {confirmation.participantName}
                </span>
              </div>

              <div className="flex items-start justify-between gap-4 py-2 border-b border-slate-100">
                <span className="text-slate-500 inline-flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-slate-400" /> Ticket Category
                </span>
                <span className="font-semibold text-emerald-700 text-right">
                  {confirmation.ticketCategory} (Free)
                </span>
              </div>

              <div className="flex items-start justify-between gap-4 py-2 border-b border-slate-100">
                <span className="text-slate-500 inline-flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-slate-400" /> Event Date
                </span>
                <span className="font-semibold text-slate-900 text-right">
                  {formatDate(confirmation.eventDate)}
                  {confirmation.startTime ? ` · ${confirmation.startTime}` : ''}
                </span>
              </div>

              <div className="flex items-start justify-between gap-4 py-2">
                <span className="text-slate-500 inline-flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400" /> Event Location
                </span>
                <span className="font-semibold text-slate-900 text-right">
                  {confirmation.eventLocation}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-secondary flex-1"
              >
                <Printer className="w-4 h-4" />
                <span>Print Pass</span>
              </button>
              <Link to={`/event/${slug}`} className="btn-primary flex-1">
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Event Page</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
