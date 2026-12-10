import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  LayoutTemplate,
  Monitor,
  Palette,
  Plus,
  Save,
  Smartphone,
  Trash2,
  Upload,
  Loader2,
  Layers,
  Image as ImageIcon,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { eventService } from '../../services/eventService';
import { uploadService } from '../../services/uploadService';
import LandingPageRenderer from '../../components/landing/LandingPageRenderer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { extractApiError, getAssetUrl } from '../../utils/formatters';

const TEMPLATES = [
  {
    id: 'modern-saas',
    name: 'Modern SaaS Summit',
    description: 'Vibrant gradient hero with crisp cards and clean hierarchy.',
  },
  {
    id: 'minimal-editorial',
    name: 'Minimal Editorial',
    description: 'Centered classic typography with clean gallery framing.',
  },
  {
    id: 'tech-conference',
    name: 'Tech Conference Dark',
    description: 'High-contrast dark canvas built for developer & tech events.',
  },
];

const SECTION_CATALOG = [
  { type: 'hero', title: 'Hero Section', defaultData: { badge: 'Featured Event', subheading: 'Reserve your free seat today.' } },
  { type: 'about', title: 'About the Event', defaultData: { heading: 'About the Event', content: 'Share your event story and mission.' } },
  { type: 'highlights', title: 'Event Highlights', defaultData: { heading: 'Why Attend', items: [{ title: 'Expert Talks', description: 'Learn from leaders.' }] } },
  { type: 'schedule', title: 'Event Schedule', defaultData: { heading: 'Schedule & Agenda', items: [{ time: '10:00 AM', title: 'Opening Keynote', speaker: 'Host', description: '' }] } },
  { type: 'speakers', title: 'Speakers / Guests', defaultData: { heading: 'Speakers', items: [{ name: 'Jane Doe', role: 'Principal Architect', company: 'Acme', bio: '', avatar: '' }] } },
  { type: 'sponsors', title: 'Sponsors', defaultData: { heading: 'Sponsors & Partners', items: [{ name: 'Partner Inc', tier: 'Gold', website: '', logo: '' }] } },
  { type: 'venue', title: 'Venue Details', defaultData: { heading: 'Venue Details', address: 'Main Auditorium', instructions: 'Carry your Registration ID.' } },
  { type: 'faqs', title: 'FAQs', defaultData: { heading: 'Frequently Asked Questions', items: [{ question: 'Is entry free?', answer: 'Yes, registration is free.' }] } },
  { type: 'contact', title: 'Contact Information', defaultData: { heading: 'Contact Organizer', organizerName: '', email: '', phone: '' } },
];

export default function LandingPageBuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [landingPage, setLandingPage] = useState(null);
  const [activeTab, setActiveTab] = useState('sections');
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const [expandedSectionId, setExpandedSectionId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const res = await eventService.getEventById(id);
        setEvent(res.event);
        setLandingPage(res.event.landingPage);
        if (res.event.landingPage?.sections?.[0]) {
          setExpandedSectionId(res.event.landingPage.sections[0].id);
        }
      } catch (err) {
        toast.error(extractApiError(err, 'Failed to load landing page builder'));
        navigate('/dashboard/events');
      } finally {
        setLoading(false);
      }
    };
    loadEvent();
  }, [id, navigate]);

  const updateTheme = (key, val) => {
    setLandingPage((prev) => ({
      ...prev,
      theme: { ...(prev.theme || {}), [key]: val },
    }));
  };

  const updateHero = (key, val) => {
    setLandingPage((prev) => ({
      ...prev,
      hero: { ...(prev.hero || {}), [key]: val },
    }));
  };

  const handleImageUpload = async (file, onSuccess) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadService.uploadImage(file, 'landing');
      onSuccess(url);
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(extractApiError(err, 'Image upload failed'));
    } finally {
      setUploading(false);
    }
  };

  const addSection = (catalogItem) => {
    const newSec = {
      id: `sec-${catalogItem.type}-${Date.now()}`,
      type: catalogItem.type,
      title: catalogItem.title,
      enabled: true,
      order: landingPage.sections.length,
      data: JSON.parse(JSON.stringify(catalogItem.defaultData)),
    };
    setLandingPage((prev) => ({
      ...prev,
      sections: [...prev.sections, newSec],
    }));
    setExpandedSectionId(newSec.id);
  };

  const removeSection = (secId) => {
    setLandingPage((prev) => ({
      ...prev,
      sections: prev.sections
        .filter((s) => s.id !== secId)
        .map((s, idx) => ({ ...s, order: idx })),
    }));
  };

  const toggleSection = (secId) => {
    setLandingPage((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === secId ? { ...s, enabled: !s.enabled } : s
      ),
    }));
  };

  const moveSection = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= landingPage.sections.length) return;
    const copy = [...landingPage.sections];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    setLandingPage((prev) => ({
      ...prev,
      sections: copy.map((s, idx) => ({ ...s, order: idx })),
    }));
  };

  const updateSectionData = (secId, dataUpdates) => {
    setLandingPage((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === secId ? { ...s, data: { ...(s.data || {}), ...dataUpdates } } : s
      ),
    }));
  };

  const updateSectionArrayItem = (secId, itemIdx, key, val) => {
    setLandingPage((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => {
        if (s.id !== secId) return s;
        const items = [...(s.data?.items || [])];
        items[itemIdx] = { ...items[itemIdx], [key]: val };
        return { ...s, data: { ...s.data, items } };
      }),
    }));
  };

  const addSectionArrayItem = (secId, templateItem) => {
    setLandingPage((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => {
        if (s.id !== secId) return s;
        const items = [...(s.data?.items || []), templateItem];
        return { ...s, data: { ...s.data, items } };
      }),
    }));
  };

  const removeSectionArrayItem = (secId, itemIdx) => {
    setLandingPage((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => {
        if (s.id !== secId) return s;
        const items = (s.data?.items || []).filter((_, i) => i !== itemIdx);
        return { ...s, data: { ...s.data, items } };
      }),
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await eventService.updateLandingPage(id, landingPage);
      setEvent(res.event);
      setLandingPage(res.landingPage);
      toast.success('Landing page design saved!');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save landing page'));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !landingPage) {
    return <LoadingSpinner label="Loading Landing Page Studio..." />;
  }

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to={`/dashboard/events/${id}`}
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Landing Page Builder
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              {event?.name} · Customize templates, theme, sections & preview in real time
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          {event?.status !== 'Draft' && (
            <Link to={`/event/${event.slug}`} target="_blank" className="btn-secondary">
              <ExternalLink className="w-4 h-4" />
              <span>View Live</span>
            </Link>
          )}
          <button type="button" onClick={handleSave} disabled={saving} className="btn-primary">
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Design</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Studio Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT CONTROLS */}
        <div className="xl:col-span-5 saas-card overflow-hidden">
          <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50">
            {[
              { id: 'sections', label: 'Sections', icon: Layers },
              { id: 'hero', label: 'Hero & Media', icon: ImageIcon },
              { id: 'theme', label: 'Template & Style', icon: Palette },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-3 px-2 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition ${
                    activeTab === tab.id
                      ? 'border-indigo-600 text-indigo-700 bg-white'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-5 max-h-[75vh] overflow-y-auto space-y-5">
            {/* TAB 1: TEMPLATE & STYLE */}
            {activeTab === 'theme' && (
              <div className="space-y-5">
                <div>
                  <label className="saas-label flex items-center gap-1.5">
                    <LayoutTemplate className="w-3.5 h-3.5" /> Select Template
                  </label>
                  <div className="space-y-2.5">
                    {TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() =>
                          setLandingPage((prev) => ({ ...prev, templateId: tpl.id }))
                        }
                        className={`w-full text-left p-3.5 rounded-xl border transition ${
                          landingPage.templateId === tpl.id
                            ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600/20'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <p className="text-sm font-semibold text-slate-900">{tpl.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{tpl.description}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="saas-label">Primary Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={landingPage.theme?.primaryColor || '#4f46e5'}
                        onChange={(e) => updateTheme('primaryColor', e.target.value)}
                        className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={landingPage.theme?.primaryColor || '#4f46e5'}
                        onChange={(e) => updateTheme('primaryColor', e.target.value)}
                        className="saas-input py-2 text-xs font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="saas-label">Secondary Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={landingPage.theme?.secondaryColor || '#0f172a'}
                        onChange={(e) => updateTheme('secondaryColor', e.target.value)}
                        className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={landingPage.theme?.secondaryColor || '#0f172a'}
                        onChange={(e) => updateTheme('secondaryColor', e.target.value)}
                        className="saas-input py-2 text-xs font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="saas-label">Background Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={landingPage.theme?.backgroundColor || '#ffffff'}
                        onChange={(e) => updateTheme('backgroundColor', e.target.value)}
                        className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={landingPage.theme?.backgroundColor || '#ffffff'}
                        onChange={(e) => updateTheme('backgroundColor', e.target.value)}
                        className="saas-input py-2 text-xs font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="saas-label">Card Surface Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={landingPage.theme?.surfaceColor || '#f8fafc'}
                        onChange={(e) => updateTheme('surfaceColor', e.target.value)}
                        className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={landingPage.theme?.surfaceColor || '#f8fafc'}
                        onChange={(e) => updateTheme('surfaceColor', e.target.value)}
                        className="saas-input py-2 text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="saas-label">Font Style</label>
                  <select
                    value={landingPage.theme?.fontFamily || 'Inter'}
                    onChange={(e) => updateTheme('fontFamily', e.target.value)}
                    className="saas-input"
                  >
                    <option value="Inter">Inter (Clean Sans)</option>
                    <option value="Plus Jakarta Sans">Plus Jakarta Sans (Modern Geometric)</option>
                    <option value="Space Grotesk">Space Grotesk (Tech Display)</option>
                    <option value="Playfair Display">Playfair Display (Editorial Serif)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="saas-label">Button Style</label>
                    <select
                      value={landingPage.theme?.buttonStyle || 'solid'}
                      onChange={(e) => updateTheme('buttonStyle', e.target.value)}
                      className="saas-input"
                    >
                      <option value="solid">Solid Fill</option>
                      <option value="outline">Outline</option>
                    </select>
                  </div>
                  <div>
                    <label className="saas-label">Button Corners</label>
                    <select
                      value={landingPage.theme?.buttonRadius || 'rounded-lg'}
                      onChange={(e) => updateTheme('buttonRadius', e.target.value)}
                      className="saas-input"
                    >
                      <option value="rounded-none">Sharp</option>
                      <option value="rounded-lg">Rounded</option>
                      <option value="rounded-full">Pill</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: HERO & MEDIA */}
            {activeTab === 'hero' && (
              <div className="space-y-4">
                <div>
                  <label className="saas-label">Event Heading</label>
                  <input
                    type="text"
                    value={landingPage.hero?.heading || ''}
                    onChange={(e) => updateHero('heading', e.target.value)}
                    className="saas-input"
                  />
                </div>
                <div>
                  <label className="saas-label">Event Description</label>
                  <textarea
                    rows={4}
                    value={landingPage.hero?.description || ''}
                    onChange={(e) => updateHero('description', e.target.value)}
                    className="saas-input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="saas-label">CTA Button Label</label>
                    <input
                      type="text"
                      value={landingPage.hero?.ctaText || 'Register Now'}
                      onChange={(e) => updateHero('ctaText', e.target.value)}
                      className="saas-input"
                    />
                  </div>
                  <div className="pt-6">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={landingPage.hero?.showLogo !== false}
                        onChange={(e) => updateHero('showLogo', e.target.checked)}
                        className="rounded text-indigo-600"
                      />
                      Show Event Logo
                    </label>
                  </div>
                </div>

                {/* Banner Upload */}
                <div className="pt-2 border-t border-slate-100">
                  <label className="saas-label">Hero Banner Image</label>
                  {landingPage.hero?.bannerUrl && (
                    <img
                      src={getAssetUrl(landingPage.hero.bannerUrl)}
                      alt="Banner"
                      className="w-full h-32 object-cover rounded-xl mb-2 border border-slate-200"
                    />
                  )}
                  <label className="btn-secondary py-1.5 px-3 text-xs cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? 'Uploading...' : 'Upload Banner Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0], (url) =>
                          updateHero('bannerUrl', url)
                        )
                      }
                    />
                  </label>
                </div>

                {/* Additional Images */}
                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="saas-label mb-0">Additional Gallery Images</label>
                    <label className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer">
                      + Upload Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageUpload(e.target.files?.[0], (url) =>
                            setLandingPage((prev) => ({
                              ...prev,
                              additionalImages: [...(prev.additionalImages || []), url],
                            }))
                          )
                        }
                      />
                    </label>
                  </div>

                  {(landingPage.additionalImages || []).length === 0 ? (
                    <p className="text-xs text-slate-400">No additional images uploaded yet.</p>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      {landingPage.additionalImages.map((imgUrl, i) => (
                        <div key={i} className="relative group rounded-lg overflow-hidden h-20 border border-slate-200">
                          <img
                            src={getAssetUrl(imgUrl)}
                            alt="Gallery"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setLandingPage((prev) => ({
                                ...prev,
                                additionalImages: prev.additionalImages.filter(
                                  (_, idx) => idx !== i
                                ),
                              }))
                            }
                            className="absolute top-1 right-1 p-1 rounded bg-rose-600 text-white opacity-90 hover:opacity-100"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: SECTIONS MANAGER */}
            {activeTab === 'sections' && (
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <label className="saas-label">Add Section to Page</label>
                  <div className="flex flex-wrap gap-1.5">
                    {SECTION_CATALOG.map((cat) => (
                      <button
                        key={cat.type}
                        type="button"
                        onClick={() => addSection(cat)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white border border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-indigo-700 inline-flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        {cat.title}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {landingPage.sections.map((sec, index) => {
                    const isOpen = expandedSectionId === sec.id;
                    const data = sec.data || {};
                    return (
                      <div
                        key={sec.id}
                        className={`rounded-xl border transition ${
                          sec.enabled
                            ? 'border-slate-200 bg-white'
                            : 'border-slate-200/70 bg-slate-50 opacity-75'
                        }`}
                      >
                        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedSectionId(isOpen ? null : sec.id)
                            }
                            className="text-left flex-1 min-w-0"
                          >
                            <p className="text-xs font-semibold text-slate-900 truncate">
                              {sec.title}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {sec.enabled ? 'Visible' : 'Hidden'} · Click to edit
                            </p>
                          </button>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => toggleSection(sec.id)}
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                              title={sec.enabled ? 'Disable section' : 'Enable section'}
                            >
                              {sec.enabled ? (
                                <Eye className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={index === 0}
                              onClick={() => moveSection(index, -1)}
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                              title="Move Up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={index === landingPage.sections.length - 1}
                              onClick={() => moveSection(index, 1)}
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                              title="Move Down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeSection(sec.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                              title="Remove Section"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {isOpen && (
                          <div className="px-3.5 pb-4 pt-2 border-t border-slate-100 space-y-3 text-xs">
                            {sec.type === 'hero' && (
                              <>
                                <div>
                                  <label className="saas-label">Hero Badge</label>
                                  <input
                                    type="text"
                                    value={data.badge || ''}
                                    onChange={(e) =>
                                      updateSectionData(sec.id, { badge: e.target.value })
                                    }
                                    className="saas-input py-2"
                                  />
                                </div>
                                <div>
                                  <label className="saas-label">Subheading</label>
                                  <input
                                    type="text"
                                    value={data.subheading || ''}
                                    onChange={(e) =>
                                      updateSectionData(sec.id, { subheading: e.target.value })
                                    }
                                    className="saas-input py-2"
                                  />
                                </div>
                              </>
                            )}

                            {sec.type !== 'hero' && (
                              <div>
                                <label className="saas-label">Section Heading</label>
                                <input
                                  type="text"
                                  value={data.heading || ''}
                                  onChange={(e) =>
                                    updateSectionData(sec.id, { heading: e.target.value })
                                  }
                                  className="saas-input py-2"
                                />
                              </div>
                            )}

                            {sec.type === 'about' && (
                              <div>
                                <label className="saas-label">About Content</label>
                                <textarea
                                  rows={4}
                                  value={data.content || ''}
                                  onChange={(e) =>
                                    updateSectionData(sec.id, { content: e.target.value })
                                  }
                                  className="saas-input py-2"
                                />
                              </div>
                            )}

                            {sec.type === 'highlights' && (
                              <div className="space-y-2">
                                {(data.items || []).map((item, i) => (
                                  <div
                                    key={i}
                                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
                                  >
                                    <div className="flex justify-between items-center">
                                      <span className="font-semibold text-slate-600">
                                        Highlight #{i + 1}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => removeSectionArrayItem(sec.id, i)}
                                        className="text-rose-500"
                                      >
                                        Remove
                                      </button>
                                    </div>
                                    <input
                                      type="text"
                                      placeholder="Title"
                                      value={item.title || ''}
                                      onChange={(e) =>
                                        updateSectionArrayItem(sec.id, i, 'title', e.target.value)
                                      }
                                      className="saas-input py-1.5"
                                    />
                                    <input
                                      type="text"
                                      placeholder="Description"
                                      value={item.description || ''}
                                      onChange={(e) =>
                                        updateSectionArrayItem(
                                          sec.id,
                                          i,
                                          'description',
                                          e.target.value
                                        )
                                      }
                                      className="saas-input py-1.5"
                                    />
                                  </div>
                                ))}
                                <button
                                  type="button"
                                  onClick={() =>
                                    addSectionArrayItem(sec.id, {
                                      title: 'New Highlight',
                                      description: 'Describe this benefit.',
                                    })
                                  }
                                  className="text-indigo-600 font-semibold"
                                >
                                  + Add Highlight
                                </button>
                              </div>
                            )}

                            {sec.type === 'schedule' && (
                              <div className="space-y-2">
                                {(data.items || []).map((item, i) => (
                                  <div
                                    key={i}
                                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
                                  >
                                    <div className="flex justify-between items-center">
                                      <span className="font-semibold text-slate-600">
                                        Session #{i + 1}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => removeSectionArrayItem(sec.id, i)}
                                        className="text-rose-500"
                                      >
                                        Remove
                                      </button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                      <input
                                        type="text"
                                        placeholder="Time (e.g. 10:00 AM)"
                                        value={item.time || ''}
                                        onChange={(e) =>
                                          updateSectionArrayItem(sec.id, i, 'time', e.target.value)
                                        }
                                        className="saas-input py-1.5"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Speaker"
                                        value={item.speaker || ''}
                                        onChange={(e) =>
                                          updateSectionArrayItem(
                                            sec.id,
                                            i,
                                            'speaker',
                                            e.target.value
                                          )
                                        }
                                        className="saas-input py-1.5"
                                      />
                                    </div>
                                    <input
                                      type="text"
                                      placeholder="Session Title"
                                      value={item.title || ''}
                                      onChange={(e) =>
                                        updateSectionArrayItem(sec.id, i, 'title', e.target.value)
                                      }
                                      className="saas-input py-1.5"
                                    />
                                    <input
                                      type="text"
                                      placeholder="Session Description"
                                      value={item.description || ''}
                                      onChange={(e) =>
                                        updateSectionArrayItem(
                                          sec.id,
                                          i,
                                          'description',
                                          e.target.value
                                        )
                                      }
                                      className="saas-input py-1.5"
                                    />
                                  </div>
                                ))}
                                <button
                                  type="button"
                                  onClick={() =>
                                    addSectionArrayItem(sec.id, {
                                      time: '11:30 AM',
                                      title: 'New Session',
                                      speaker: 'Speaker Name',
                                      description: '',
                                    })
                                  }
                                  className="text-indigo-600 font-semibold"
                                >
                                  + Add Schedule Item
                                </button>
                              </div>
                            )}

                            {sec.type === 'speakers' && (
                              <div className="space-y-2">
                                {(data.items || []).map((sp, i) => (
                                  <div
                                    key={i}
                                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
                                  >
                                    <div className="flex justify-between items-center">
                                      <span className="font-semibold text-slate-600">
                                        Speaker #{i + 1}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => removeSectionArrayItem(sec.id, i)}
                                        className="text-rose-500"
                                      >
                                        Remove
                                      </button>
                                    </div>
                                    <input
                                      type="text"
                                      placeholder="Full Name"
                                      value={sp.name || ''}
                                      onChange={(e) =>
                                        updateSectionArrayItem(sec.id, i, 'name', e.target.value)
                                      }
                                      className="saas-input py-1.5"
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                      <input
                                        type="text"
                                        placeholder="Role"
                                        value={sp.role || ''}
                                        onChange={(e) =>
                                          updateSectionArrayItem(sec.id, i, 'role', e.target.value)
                                        }
                                        className="saas-input py-1.5"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Company"
                                        value={sp.company || ''}
                                        onChange={(e) =>
                                          updateSectionArrayItem(
                                            sec.id,
                                            i,
                                            'company',
                                            e.target.value
                                          )
                                        }
                                        className="saas-input py-1.5"
                                      />
                                    </div>
                                    <input
                                      type="text"
                                      placeholder="Short Bio"
                                      value={sp.bio || ''}
                                      onChange={(e) =>
                                        updateSectionArrayItem(sec.id, i, 'bio', e.target.value)
                                      }
                                      className="saas-input py-1.5"
                                    />
                                    <label className="inline-flex items-center gap-1.5 text-indigo-600 font-medium cursor-pointer">
                                      <Upload className="w-3 h-3" />
                                      <span>{sp.avatar ? 'Change Avatar' : 'Upload Avatar'}</span>
                                      <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) =>
                                          handleImageUpload(e.target.files?.[0], (url) =>
                                            updateSectionArrayItem(sec.id, i, 'avatar', url)
                                          )
                                        }
                                      />
                                    </label>
                                  </div>
                                ))}
                                <button
                                  type="button"
                                  onClick={() =>
                                    addSectionArrayItem(sec.id, {
                                      name: 'New Speaker',
                                      role: 'Speaker',
                                      company: '',
                                      bio: '',
                                      avatar: '',
                                    })
                                  }
                                  className="text-indigo-600 font-semibold"
                                >
                                  + Add Speaker
                                </button>
                              </div>
                            )}

                            {sec.type === 'sponsors' && (
                              <div className="space-y-2">
                                {(data.items || []).map((sp, i) => (
                                  <div
                                    key={i}
                                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
                                  >
                                    <div className="flex justify-between items-center">
                                      <span className="font-semibold text-slate-600">
                                        Sponsor #{i + 1}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => removeSectionArrayItem(sec.id, i)}
                                        className="text-rose-500"
                                      >
                                        Remove
                                      </button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                      <input
                                        type="text"
                                        placeholder="Sponsor Name"
                                        value={sp.name || ''}
                                        onChange={(e) =>
                                          updateSectionArrayItem(sec.id, i, 'name', e.target.value)
                                        }
                                        className="saas-input py-1.5"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Tier (Gold, Silver...)"
                                        value={sp.tier || ''}
                                        onChange={(e) =>
                                          updateSectionArrayItem(sec.id, i, 'tier', e.target.value)
                                        }
                                        className="saas-input py-1.5"
                                      />
                                    </div>
                                    <label className="inline-flex items-center gap-1.5 text-indigo-600 font-medium cursor-pointer">
                                      <Upload className="w-3 h-3" />
                                      <span>{sp.logo ? 'Change Logo' : 'Upload Logo'}</span>
                                      <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) =>
                                          handleImageUpload(e.target.files?.[0], (url) =>
                                            updateSectionArrayItem(sec.id, i, 'logo', url)
                                          )
                                        }
                                      />
                                    </label>
                                  </div>
                                ))}
                                <button
                                  type="button"
                                  onClick={() =>
                                    addSectionArrayItem(sec.id, {
                                      name: 'Sponsor Name',
                                      tier: 'Partner',
                                      logo: '',
                                    })
                                  }
                                  className="text-indigo-600 font-semibold"
                                >
                                  + Add Sponsor
                                </button>
                              </div>
                            )}

                            {sec.type === 'venue' && (
                              <>
                                <div>
                                  <label className="saas-label">Venue Address / Link</label>
                                  <input
                                    type="text"
                                    value={data.address || ''}
                                    onChange={(e) =>
                                      updateSectionData(sec.id, { address: e.target.value })
                                    }
                                    className="saas-input py-2"
                                  />
                                </div>
                                <div>
                                  <label className="saas-label">Arrival / Joining Instructions</label>
                                  <textarea
                                    rows={2}
                                    value={data.instructions || ''}
                                    onChange={(e) =>
                                      updateSectionData(sec.id, { instructions: e.target.value })
                                    }
                                    className="saas-input py-2"
                                  />
                                </div>
                              </>
                            )}

                            {sec.type === 'faqs' && (
                              <div className="space-y-2">
                                {(data.items || []).map((faq, i) => (
                                  <div
                                    key={i}
                                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
                                  >
                                    <div className="flex justify-between items-center">
                                      <span className="font-semibold text-slate-600">
                                        FAQ #{i + 1}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => removeSectionArrayItem(sec.id, i)}
                                        className="text-rose-500"
                                      >
                                        Remove
                                      </button>
                                    </div>
                                    <input
                                      type="text"
                                      placeholder="Question"
                                      value={faq.question || ''}
                                      onChange={(e) =>
                                        updateSectionArrayItem(
                                          sec.id,
                                          i,
                                          'question',
                                          e.target.value
                                        )
                                      }
                                      className="saas-input py-1.5"
                                    />
                                    <textarea
                                      rows={2}
                                      placeholder="Answer"
                                      value={faq.answer || ''}
                                      onChange={(e) =>
                                        updateSectionArrayItem(sec.id, i, 'answer', e.target.value)
                                      }
                                      className="saas-input py-1.5"
                                    />
                                  </div>
                                ))}
                                <button
                                  type="button"
                                  onClick={() =>
                                    addSectionArrayItem(sec.id, {
                                      question: 'New question?',
                                      answer: 'Helpful answer.',
                                    })
                                  }
                                  className="text-indigo-600 font-semibold"
                                >
                                  + Add FAQ
                                </button>
                              </div>
                            )}

                            {sec.type === 'contact' && (
                              <div className="space-y-2">
                                <input
                                  type="text"
                                  placeholder="Organizer Name"
                                  value={data.organizerName || ''}
                                  onChange={(e) =>
                                    updateSectionData(sec.id, { organizerName: e.target.value })
                                  }
                                  className="saas-input py-1.5"
                                />
                                <input
                                  type="email"
                                  placeholder="Contact Email"
                                  value={data.email || ''}
                                  onChange={(e) =>
                                    updateSectionData(sec.id, { email: e.target.value })
                                  }
                                  className="saas-input py-1.5"
                                />
                                <input
                                  type="tel"
                                  placeholder="Contact Phone"
                                  value={data.phone || ''}
                                  onChange={(e) =>
                                    updateSectionData(sec.id, { phone: e.target.value })
                                  }
                                  className="saas-input py-1.5"
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT LIVE PREVIEW */}
        <div className="xl:col-span-7 saas-card overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-semibold text-slate-700">Live Preview</span>
              <span className="text-[11px] text-slate-400 font-mono">
                /event/{event?.slug}
              </span>
            </div>
            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`p-1.5 rounded-md ${
                  previewDevice === 'desktop'
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Desktop Preview"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`p-1.5 rounded-md ${
                  previewDevice === 'mobile'
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Mobile Preview"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="bg-slate-100 p-4 max-h-[75vh] overflow-y-auto flex justify-center">
            <div
              className={`bg-white rounded-xl overflow-hidden shadow-card border border-slate-200 transition-all ${
                previewDevice === 'mobile' ? 'w-[375px]' : 'w-full'
              }`}
            >
              <LandingPageRenderer
                event={event}
                landingPage={landingPage}
                isPreview
                onRegisterClick={() =>
                  toast('Register Now scrolls visitors to the ticket & form section on the live page.')
                }
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
