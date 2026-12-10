import {
  CalendarDays,
  Clock,
  MapPin,
  Sparkles,
  User,
  Mail,
  Phone,
  HelpCircle,
  CheckCircle2,
  Building2,
  ArrowRight,
} from 'lucide-react';
import { formatDate, getAssetUrl } from '../../utils/formatters';

const FONT_MAP = {
  Inter: "'Inter', system-ui, sans-serif",
  'Plus Jakarta Sans': "'Plus Jakarta Sans', system-ui, sans-serif",
  'Space Grotesk': "'Space Grotesk', system-ui, sans-serif",
  'Playfair Display': "'Playfair Display', Georgia, serif",
};

export const getButtonProps = (theme = {}) => {
  const primary = theme.primaryColor || '#4f46e5';
  const radius = theme.buttonRadius || 'rounded-lg';
  const style = theme.buttonStyle || 'solid';

  const styleObj =
    style === 'outline'
      ? {
          backgroundColor: 'transparent',
          color: primary,
          border: `2px solid ${primary}`,
        }
      : {
          backgroundColor: primary,
          color: '#ffffff',
          border: `2px solid ${primary}`,
        };

  return { className: radius, style: styleObj };
};

export default function LandingPageRenderer({
  event,
  landingPage,
  onRegisterClick,
  isPreview = false,
}) {
  if (!event) return null;

  const lp = landingPage || event.landingPage || {};
  const templateId = lp.templateId || 'modern-saas';
  const theme = {
    backgroundColor: '#ffffff',
    surfaceColor: '#f8fafc',
    primaryColor: '#4f46e5',
    secondaryColor: '#0f172a',
    textColor: '#0f172a',
    fontFamily: 'Inter',
    buttonStyle: 'solid',
    buttonRadius: 'rounded-lg',
    ...(lp.theme || {}),
  };

  const hero = {
    heading: event.name,
    description: event.description,
    ctaText: 'Register Now',
    bannerUrl: event.banner || '',
    showLogo: true,
    ...(lp.hero || {}),
  };

  const sections = [...(lp.sections || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const enabledSections = sections.filter((s) => s.enabled);
  const heroSection = enabledSections.find((s) => s.type === 'hero');
  const otherSections = enabledSections.filter((s) => s.type !== 'hero');

  const btnProps = getButtonProps(theme);
  const bannerSrc = getAssetUrl(hero.bannerUrl || event.banner);
  const logoSrc = getAssetUrl(event.logo);
  const additionalImages = lp.additionalImages || [];

  const isDarkTech = templateId === 'tech-conference';
  const isMinimal = templateId === 'minimal-editorial';

  const containerStyle = {
    backgroundColor: isDarkTech ? '#090d16' : theme.backgroundColor,
    color: isDarkTech ? '#f8fafc' : theme.textColor,
    fontFamily: FONT_MAP[theme.fontFamily] || FONT_MAP.Inter,
  };

  const cardStyle = {
    backgroundColor: isDarkTech ? '#111827' : theme.surfaceColor,
    borderColor: isDarkTech ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)',
  };

  const mutedTextClass = isDarkTech ? 'text-slate-300' : 'text-slate-600';

  return (
    <div style={containerStyle} className="w-full transition-colors">
      {/* HERO SECTION */}
      {heroSection !== undefined && (
        <section
          className={`relative overflow-hidden ${
            isMinimal ? 'py-16 sm:py-24 border-b border-slate-200/70' : 'py-14 sm:py-20'
          }`}
          style={
            !isMinimal && !isDarkTech
              ? {
                  background: `linear-gradient(135deg, ${theme.secondaryColor} 0%, ${theme.primaryColor} 100%)`,
                  color: '#ffffff',
                }
              : isDarkTech
              ? {
                  background: `radial-gradient(circle at top right, ${theme.primaryColor}35, #090d16 65%)`,
                  color: '#ffffff',
                }
              : {}
          }
        >
          {bannerSrc && !isMinimal && (
            <div className="absolute inset-0 opacity-20 pointer-events-none">
              <img src={bannerSrc} alt={hero.heading} className="w-full h-full object-cover" />
            </div>
          )}

          <div className="relative max-w-5xl mx-auto px-5 sm:px-8">
            <div className={isMinimal ? 'text-center max-w-3xl mx-auto' : 'max-w-3xl'}>
              <div
                className={`flex items-center gap-3 mb-5 ${
                  isMinimal ? 'justify-center' : 'justify-start'
                }`}
              >
                {hero.showLogo && logoSrc && (
                  <img
                    src={logoSrc}
                    alt="Event logo"
                    className="w-12 h-12 rounded-xl object-cover bg-white p-0.5 shadow-sm"
                  />
                )}
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase"
                  style={
                    isMinimal
                      ? { backgroundColor: `${theme.primaryColor}15`, color: theme.primaryColor }
                      : { backgroundColor: 'rgba(255,255,255,0.16)', color: '#ffffff' }
                  }
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {heroSection?.data?.badge || event.category}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                {hero.heading}
              </h1>
              <p
                className={`mt-4 text-base sm:text-lg leading-relaxed ${
                  isMinimal ? 'text-slate-600' : 'text-white/85'
                }`}
              >
                {hero.description}
              </p>

              {heroSection?.data?.subheading && (
                <p
                  className={`mt-2 text-sm ${
                    isMinimal ? 'text-slate-500' : 'text-white/75'
                  }`}
                >
                  {heroSection.data.subheading}
                </p>
              )}

              {/* Event Quick Metadata */}
              <div
                className={`mt-6 flex flex-wrap gap-3 text-xs sm:text-sm ${
                  isMinimal ? 'justify-center text-slate-700' : 'text-white/90'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/10 backdrop-blur-xs">
                  <CalendarDays className="w-4 h-4" />
                  {formatDate(event.date)}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/10 backdrop-blur-xs">
                  <Clock className="w-4 h-4" />
                  {event.startTime} - {event.endTime}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/10 backdrop-blur-xs">
                  <MapPin className="w-4 h-4" />
                  {event.eventType} · {event.venue}
                </span>
              </div>

              <div className={`mt-8 flex flex-wrap gap-3 ${isMinimal ? 'justify-center' : ''}`}>
                <button
                  type="button"
                  onClick={onRegisterClick}
                  style={btnProps.style}
                  className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold shadow-sm hover:opacity-90 transition ${btnProps.className}`}
                >
                  <span>{hero.ctaText || 'Register Now'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {bannerSrc && isMinimal && (
              <div className="mt-10 rounded-2xl overflow-hidden border border-slate-200 shadow-card max-h-96">
                <img src={bannerSrc} alt={hero.heading} className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        </section>
      )}

      {/* ADDITIONAL GALLERY IMAGES */}
      {additionalImages.length > 0 && (
        <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {additionalImages.map((imgUrl, idx) => (
              <div
                key={idx}
                className="h-44 rounded-xl overflow-hidden border"
                style={{ borderColor: cardStyle.borderColor }}
              >
                <img
                  src={getAssetUrl(imgUrl)}
                  alt={`Event visual ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* DYNAMIC SECTIONS */}
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-12 space-y-14">
        {otherSections.map((section) => {
          const data = section.data || {};

          if (section.type === 'about') {
            return (
              <section key={section.id} className="space-y-3">
                <h2 className="text-2xl font-bold tracking-tight">
                  {data.heading || section.title}
                </h2>
                <p className={`text-base leading-relaxed whitespace-pre-line ${mutedTextClass}`}>
                  {data.content}
                </p>
              </section>
            );
          }

          if (section.type === 'highlights') {
            return (
              <section key={section.id} className="space-y-5">
                <h2 className="text-2xl font-bold tracking-tight">
                  {data.heading || section.title}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {(data.items || []).map((item, idx) => (
                    <div
                      key={idx}
                      style={cardStyle}
                      className="p-5 rounded-xl border space-y-2"
                    >
                      <CheckCircle2
                        className="w-5 h-5"
                        style={{ color: theme.primaryColor }}
                      />
                      <h3 className="font-semibold text-base">{item.title}</h3>
                      <p className={`text-sm ${mutedTextClass}`}>{item.description}</p>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (section.type === 'schedule') {
            return (
              <section key={section.id} className="space-y-5">
                <h2 className="text-2xl font-bold tracking-tight">
                  {data.heading || section.title}
                </h2>
                <div className="space-y-3">
                  {(data.items || []).map((item, idx) => (
                    <div
                      key={idx}
                      style={cardStyle}
                      className="p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center gap-4"
                    >
                      <span
                        className="px-3 py-1 rounded-lg text-xs font-semibold shrink-0 self-start sm:self-center"
                        style={{
                          backgroundColor: `${theme.primaryColor}18`,
                          color: theme.primaryColor,
                        }}
                      >
                        {item.time}
                      </span>
                      <div className="flex-1">
                        <h3 className="font-semibold text-base">{item.title}</h3>
                        {item.speaker && (
                          <p className={`text-xs font-medium mt-0.5 ${mutedTextClass}`}>
                            Speaker: {item.speaker}
                          </p>
                        )}
                        {item.description && (
                          <p className={`text-sm mt-1 ${mutedTextClass}`}>{item.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (section.type === 'speakers') {
            return (
              <section key={section.id} className="space-y-5">
                <h2 className="text-2xl font-bold tracking-tight">
                  {data.heading || section.title}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {(data.items || []).map((sp, idx) => (
                    <div
                      key={idx}
                      style={cardStyle}
                      className="p-5 rounded-xl border flex flex-col gap-3"
                    >
                      <div className="flex items-center gap-3">
                        {sp.avatar ? (
                          <img
                            src={getAssetUrl(sp.avatar)}
                            alt={sp.name}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        ) : (
                          <div
                            className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: `${theme.primaryColor}20`,
                              color: theme.primaryColor,
                            }}
                          >
                            <User className="w-5 h-5" />
                          </div>
                        )}
                        <div>
                          <h3 className="font-semibold text-base">{sp.name}</h3>
                          <p className={`text-xs ${mutedTextClass}`}>
                            {sp.role}
                            {sp.company ? ` · ${sp.company}` : ''}
                          </p>
                        </div>
                      </div>
                      {sp.bio && <p className={`text-sm ${mutedTextClass}`}>{sp.bio}</p>}
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (section.type === 'sponsors') {
            return (
              <section key={section.id} className="space-y-5">
                <h2 className="text-2xl font-bold tracking-tight">
                  {data.heading || section.title}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {(data.items || []).map((sponsor, idx) => (
                    <div
                      key={idx}
                      style={cardStyle}
                      className="p-4 rounded-xl border text-center flex flex-col items-center justify-center gap-2"
                    >
                      {sponsor.logo ? (
                        <img
                          src={getAssetUrl(sponsor.logo)}
                          alt={sponsor.name}
                          className="h-10 object-contain"
                        />
                      ) : (
                        <Building2 className="w-6 h-6 opacity-60" />
                      )}
                      <p className="font-semibold text-sm">{sponsor.name}</p>
                      {sponsor.tier && (
                        <span
                          className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                          style={{
                            backgroundColor: `${theme.primaryColor}15`,
                            color: theme.primaryColor,
                          }}
                        >
                          {sponsor.tier}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (section.type === 'venue') {
            return (
              <section key={section.id} className="space-y-4">
                <h2 className="text-2xl font-bold tracking-tight">
                  {data.heading || section.title}
                </h2>
                <div style={cardStyle} className="p-6 rounded-xl border space-y-2">
                  <div className="flex items-center gap-2 font-semibold">
                    <MapPin className="w-4 h-4" style={{ color: theme.primaryColor }} />
                    <span>{data.address || event.venue}</span>
                  </div>
                  {data.instructions && (
                    <p className={`text-sm ${mutedTextClass}`}>{data.instructions}</p>
                  )}
                </div>
              </section>
            );
          }

          if (section.type === 'faqs') {
            return (
              <section key={section.id} className="space-y-4">
                <h2 className="text-2xl font-bold tracking-tight">
                  {data.heading || section.title}
                </h2>
                <div className="space-y-3">
                  {(data.items || []).map((faq, idx) => (
                    <div key={idx} style={cardStyle} className="p-5 rounded-xl border space-y-1.5">
                      <h3 className="font-semibold text-sm flex items-center gap-2">
                        <HelpCircle
                          className="w-4 h-4 shrink-0"
                          style={{ color: theme.primaryColor }}
                        />
                        {faq.question}
                      </h3>
                      <p className={`text-sm pl-6 ${mutedTextClass}`}>{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (section.type === 'contact') {
            return (
              <section key={section.id} className="space-y-4">
                <h2 className="text-2xl font-bold tracking-tight">
                  {data.heading || section.title}
                </h2>
                <div
                  style={cardStyle}
                  className="p-6 rounded-xl border grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <User className="w-4 h-4" style={{ color: theme.primaryColor }} />
                    <span>{data.organizerName || event.organizerDetails?.name}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4" style={{ color: theme.primaryColor }} />
                    <span>{data.email || event.organizerDetails?.email}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4" style={{ color: theme.primaryColor }} />
                    <span>{data.phone || event.organizerDetails?.phone}</span>
                  </div>
                </div>
              </section>
            );
          }

          return null;
        })}

        {isPreview && enabledSections.length === 0 && (
          <div className="text-center py-12 border border-dashed border-slate-300 rounded-xl text-sm text-slate-500">
            All sections are currently disabled. Enable at least one section in the editor.
          </div>
        )}
      </div>
    </div>
  );
}
