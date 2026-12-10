import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  CalendarDays,
  MapPin,
  Users,
  Search,
  ArrowRight,
  Layers,
  ClipboardList,
  Ticket,
} from 'lucide-react';
import { publicService } from '../../services/publicService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, getAssetUrl } from '../../utils/formatters';

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPublicEvents = async () => {
      setLoading(true);
      try {
        const res = await publicService.listEvents({ search });
        setEvents(res.events || []);
      } catch {
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(loadPublicEvents, 200);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div>
      {/* Hero */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              Eventify Platform
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Launch custom event pages & manage registrations effortlessly.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              Build no-code event landing pages, craft dynamic registration forms, manage free
              ticket capacity safely, and track attendees from a unified SaaS dashboard.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary px-6 py-3">
                <span>Start Hosting Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#explore-events" className="btn-secondary px-6 py-3">
                Explore Live Events
              </a>
            </div>
          </div>

          {/* Highlights */}
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/80">
              <Layers className="w-5 h-5 text-indigo-600 mb-2.5" />
              <h3 className="text-sm font-semibold text-slate-900">Visual Page Builder</h3>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                Customize templates, themes, speakers, schedules, FAQs, and sponsors with live
                preview.
              </p>
            </div>
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/80">
              <ClipboardList className="w-5 h-5 text-indigo-600 mb-2.5" />
              <h3 className="text-sm font-semibold text-slate-900">Dynamic Form Engine</h3>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                Add custom fields, dropdowns, radios, checkboxes, and validations without writing
                code.
              </p>
            </div>
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/80">
              <Ticket className="w-5 h-5 text-indigo-600 mb-2.5" />
              <h3 className="text-sm font-semibold text-slate-900">Atomic Seat Capacity</h3>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                Create free ticket passes with real-time seat tracking and race-safe overbooking
                protection.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Live Public Events */}
      <section id="explore-events" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Discover Published Events
            </h2>
            <p className="text-sm text-slate-500">
              Open any event page below to register for free passes.
            </p>
          </div>
          <div className="relative sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search live events..."
              className="saas-input pl-10"
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Discovering published events..." />
        ) : events.length === 0 ? (
          <div className="saas-card p-12 text-center">
            <CalendarDays className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-900">No published events yet</h3>
            <p className="text-sm text-slate-500 mt-1">
              Be the first organization to publish an event on Eventify.
            </p>
            <Link to="/register" className="btn-primary mt-5">
              Create Organization
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((ev) => (
              <Link
                key={ev._id}
                to={`/event/${ev.slug}`}
                className="saas-card overflow-hidden flex flex-col hover:shadow-md hover:border-indigo-200 transition group"
              >
                <div className="h-44 bg-gradient-to-br from-indigo-600 to-slate-900 relative overflow-hidden">
                  {ev.banner ? (
                    <img
                      src={getAssetUrl(ev.banner)}
                      alt={ev.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/25">
                      <CalendarDays className="w-12 h-12" />
                    </div>
                  )}
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/90 text-slate-800">
                    {ev.category}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs font-medium text-indigo-600">{ev.organization?.name}</p>
                  <h3 className="mt-1 text-lg font-bold text-slate-900 group-hover:text-indigo-600 line-clamp-1">
                    {ev.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">{ev.description}</p>

                  <div className="mt-auto pt-4 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {formatDate(ev.date)} · {ev.startTime}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">
                        {ev.eventType} · {ev.venue}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                        <Users className="w-3.5 h-3.5" />
                        {ev.remainingSeats} seats left
                      </span>
                      <span className="font-semibold text-indigo-600 inline-flex items-center gap-1">
                        Register Free <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
