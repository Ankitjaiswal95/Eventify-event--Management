import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Upload, Loader2, Save, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { eventService } from '../../services/eventService';
import { useAuth } from '../../hooks/useAuth';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { extractApiError, formatDateInput, getAssetUrl } from '../../utils/formatters';

const CATEGORIES = [
  'Conference',
  'Hackathon',
  'Workshop',
  'Tech Talk',
  'Webinar',
  'Meetup',
  'Cultural Fest',
  'Bootcamp',
  'Other',
];

export default function EventFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState('');
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      eventType: 'Offline',
      category: 'Conference',
      maxRegistrations: 200,
      organizerName: user?.name || '',
      contactEmail: user?.email || '',
      contactPhone: user?.phone || '',
    },
  });

  useEffect(() => {
    if (!isEdit) return;
    const loadEvent = async () => {
      try {
        const res = await eventService.getEventById(id);
        const ev = res.event;
        reset({
          name: ev.name,
          slug: ev.slug,
          description: ev.description,
          category: ev.category,
          date: formatDateInput(ev.date),
          startTime: ev.startTime,
          endTime: ev.endTime,
          venue: ev.venue,
          eventType: ev.eventType,
          maxRegistrations: ev.maxRegistrations,
          organizerName: ev.organizerDetails?.name || '',
          contactEmail: ev.organizerDetails?.email || '',
          contactPhone: ev.organizerDetails?.phone || '',
        });
        if (ev.banner) setBannerPreview(getAssetUrl(ev.banner));
        if (ev.logo) setLogoPreview(getAssetUrl(ev.logo));
      } catch (err) {
        toast.error(extractApiError(err, 'Failed to load event'));
        navigate('/dashboard/events');
      } finally {
        setLoading(false);
      }
    };
    loadEvent();
  }, [id, isEdit, reset, navigate]);

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', values.name);
      if (values.slug) formData.append('slug', values.slug);
      formData.append('description', values.description);
      formData.append('category', values.category);
      formData.append('date', values.date);
      formData.append('startTime', values.startTime);
      formData.append('endTime', values.endTime);
      formData.append('venue', values.venue);
      formData.append('eventType', values.eventType);
      formData.append('maxRegistrations', values.maxRegistrations);
      formData.append(
        'organizerDetails',
        JSON.stringify({
          name: values.organizerName,
          email: values.contactEmail,
          phone: values.contactPhone,
        })
      );
      if (bannerFile) formData.append('banner', bannerFile);
      if (logoFile) formData.append('logo', logoFile);

      if (isEdit) {
        await eventService.updateEvent(id, formData);
        toast.success('Event updated successfully!');
        navigate(`/dashboard/events/${id}`);
      } else {
        const res = await eventService.createEvent(formData);
        toast.success('Event created! Customize your landing page & tickets next.');
        navigate(`/dashboard/events/${res.event._id}`);
      }
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save event'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading event details..." />;
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to={isEdit ? `/dashboard/events/${id}` : '/dashboard/events'}
          className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {isEdit ? 'Edit Event Details' : 'Create New Event'}
          </h1>
          <p className="text-sm text-slate-500">
            {isEdit
              ? 'Update schedule, venue, capacity, or media assets.'
              : 'Enter your event details. You can design the landing page and custom form right after.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Media Upload */}
        <div className="saas-card p-6 space-y-5">
          <h2 className="text-base font-semibold text-slate-900">Event Media</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-2">
              <label className="saas-label">Event Banner (16:9 recommended)</label>
              <div className="h-40 rounded-xl border border-dashed border-slate-300 bg-slate-50 overflow-hidden flex items-center justify-center relative">
                {bannerPreview ? (
                  <img
                    src={bannerPreview}
                    alt="Banner preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center text-slate-400">
                    <ImageIcon className="w-8 h-8 mx-auto mb-1" />
                    <p className="text-xs">No banner uploaded</p>
                  </div>
                )}
              </div>
              <label className="btn-secondary mt-2.5 py-1.5 px-3 text-xs cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{bannerPreview ? 'Replace Banner' : 'Upload Banner'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setBannerFile(f);
                      setBannerPreview(URL.createObjectURL(f));
                    }
                  }}
                />
              </label>
            </div>

            <div>
              <label className="saas-label">Event Logo</label>
              <div className="h-40 rounded-xl border border-dashed border-slate-300 bg-slate-50 overflow-hidden flex items-center justify-center">
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center text-slate-400">
                    <ImageIcon className="w-7 h-7 mx-auto mb-1" />
                    <p className="text-xs">Square logo</p>
                  </div>
                )}
              </div>
              <label className="btn-secondary mt-2.5 py-1.5 px-3 text-xs cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{logoPreview ? 'Replace Logo' : 'Upload Logo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setLogoFile(f);
                      setLogoPreview(URL.createObjectURL(f));
                    }
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Basic Information */}
        <div className="saas-card p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Basic Details</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="saas-label">Event Name *</label>
              <input
                type="text"
                placeholder="TechFest Summit 2027"
                className="saas-input"
                {...register('name', { required: 'Event name is required' })}
              />
              {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
            </div>

            {isEdit && (
              <div className="md:col-span-2">
                <label className="saas-label">Public URL Slug</label>
                <div className="flex items-center">
                  <span className="px-3 py-2.5 bg-slate-100 border border-r-0 border-slate-200 rounded-l-lg text-xs text-slate-500">
                    /event/
                  </span>
                  <input
                    type="text"
                    className="saas-input rounded-l-none"
                    {...register('slug')}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="saas-label">Event Category *</label>
              <select className="saas-input" {...register('category', { required: true })}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="saas-label">Event Type *</label>
              <select className="saas-input" {...register('eventType', { required: true })}>
                <option value="Offline">Offline (In-Person)</option>
                <option value="Online">Online (Virtual)</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="saas-label">Event Description *</label>
              <textarea
                rows={4}
                placeholder="Describe what makes this event exciting, who should attend, and what they will learn..."
                className="saas-input"
                {...register('description', { required: 'Event description is required' })}
              />
              {errors.description && (
                <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Date, Time & Venue */}
        <div className="saas-card p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Schedule, Venue & Capacity</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="saas-label">Event Date *</label>
              <input
                type="date"
                className="saas-input"
                {...register('date', { required: 'Event date is required' })}
              />
              {errors.date && <p className="mt-1 text-xs text-rose-600">{errors.date.message}</p>}
            </div>

            <div>
              <label className="saas-label">Start Time *</label>
              <input
                type="time"
                className="saas-input"
                {...register('startTime', { required: 'Start time is required' })}
              />
              {errors.startTime && (
                <p className="mt-1 text-xs text-rose-600">{errors.startTime.message}</p>
              )}
            </div>

            <div>
              <label className="saas-label">End Time *</label>
              <input
                type="time"
                className="saas-input"
                {...register('endTime', { required: 'End time is required' })}
              />
              {errors.endTime && (
                <p className="mt-1 text-xs text-rose-600">{errors.endTime.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="saas-label">Venue / Meeting Location *</label>
              <input
                type="text"
                placeholder="Convention Center Hall A, Bengaluru or Zoom Live Stream"
                className="saas-input"
                {...register('venue', { required: 'Venue or location is required' })}
              />
              {errors.venue && (
                <p className="mt-1 text-xs text-rose-600">{errors.venue.message}</p>
              )}
            </div>

            <div>
              <label className="saas-label">Max Event Capacity *</label>
              <input
                type="number"
                min={1}
                className="saas-input"
                {...register('maxRegistrations', {
                  required: 'Capacity is required',
                  min: { value: 1, message: 'Minimum 1' },
                })}
              />
              {errors.maxRegistrations && (
                <p className="mt-1 text-xs text-rose-600">{errors.maxRegistrations.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Organizer Contact */}
        <div className="saas-card p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Organizer Contact Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="saas-label">Organizer Name *</label>
              <input
                type="text"
                className="saas-input"
                {...register('organizerName', { required: 'Organizer name is required' })}
              />
              {errors.organizerName && (
                <p className="mt-1 text-xs text-rose-600">{errors.organizerName.message}</p>
              )}
            </div>
            <div>
              <label className="saas-label">Contact Email *</label>
              <input
                type="email"
                className="saas-input"
                {...register('contactEmail', { required: 'Contact email is required' })}
              />
              {errors.contactEmail && (
                <p className="mt-1 text-xs text-rose-600">{errors.contactEmail.message}</p>
              )}
            </div>
            <div>
              <label className="saas-label">Contact Phone *</label>
              <input
                type="tel"
                className="saas-input"
                {...register('contactPhone', { required: 'Contact phone is required' })}
              />
              {errors.contactPhone && (
                <p className="mt-1 text-xs text-rose-600">{errors.contactPhone.message}</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link
            to={isEdit ? `/dashboard/events/${id}` : '/dashboard/events'}
            className="btn-secondary"
          >
            Cancel
          </Link>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>{isEdit ? 'Save Event Changes' : 'Create Event'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
