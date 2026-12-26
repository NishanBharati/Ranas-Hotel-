import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { useRanas } from '../context/RanasContext';
import { SafeImage } from '../components/common/SafeImage';
import { MapSection } from '../components/common/MapSection';
import { EnquiryForm } from '../components/booking/EnquiryForm';
import { OTALinksPanel } from '../components/booking/OTALinksPanel';
import { Lightbox } from '../components/common/Lightbox';
import {
  EditorialTextReveal,
  LineReveal,
  ParallaxFrame,
  RevealMask,
  ScrollZoom,
  SubtleHoverLift,
} from '../components/motion/MotionPrimitives';
import { applySeoMeta, trackEvent } from '../services/seo';

export const PropertyDetailPage: React.FC = () => {
  const { propertySlug } = useParams<{ propertySlug: string }>();
  const { data, publishedProperties, language, t, getMediaItem, setBookingPrefill } = useRanas();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<string>('');
  const [activeFormUnitId, setActiveFormUnitId] = useState<string>('');

  const property = data.properties.find((p) => p.slug === propertySlug && p.published);

  useEffect(() => {
    setSelectedUnitId('');
    setActiveFormUnitId('');
  }, [propertySlug]);

  useEffect(() => {
    if (property) {
      applySeoMeta({
        title: property.seoTitle || `${property.displayName} | ${data.settings.brandName}`,
        description: property.seoDescription || property.shortDescription.en,
        canonicalBaseUrl: data.settings.seo.canonicalBaseUrl,
        path: `/properties/${property.slug}`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'LodgingBusiness',
          name: property.displayName,
          alternateName: property.formerName,
          description: property.overview.en,
          address: {
            '@type': 'PostalAddress',
            streetAddress: property.locationShort.en,
            addressCountry: 'NP',
          },
        },
      });
      trackEvent('property_page_view', { property: property.slug });
    }
  }, [property, data.settings]);

  if (!property) {
    return (
      <div className="pt-36 pb-24 max-w-2xl mx-auto px-6 text-center space-y-6 bg-[#F5F0E7]">
        <h1 className="font-serif text-4xl">Property Not Found</h1>
        <p className="text-sm text-[#5C5850]">
          This property may have been unpublished or moved.
        </p>
        <Link
          to="/properties"
          className="inline-block bg-[#20382F] text-[#F5F0E7] px-6 py-3 text-xs tracking-[0.16em] uppercase"
        >
          {t.nav.allProperties}
        </Link>
      </div>
    );
  }

  const isHeritage = property.theme === 'heritage';

  // Theme tokens keeping parent brand cohesion while giving each stay a distinct soul
  const palette = isHeritage
    ? {
        pageBg: 'bg-[#F2ECE0]',
        bandAlt: 'bg-[#EAE2D3]',
        bandDark: 'bg-[#231A15]',
        heroOverlay:
          'linear-gradient(180deg, rgba(35,26,21,0.45) 0%, rgba(35,26,21,0.12) 40%, rgba(35,26,21,0.88) 100%)',
        accentText: 'text-[#A15E45]',
        accentBg: 'bg-[#A15E45]',
        accentBtn: 'bg-[#A15E45] hover:bg-[#7D4632] text-[#FAF7F2]',
        hairline: 'border-[#D5C9B6]',
        ink: 'text-[#231A15]',
        muted: 'text-[#5E5248]',
      }
    : {
        pageBg: 'bg-[#FAF8F4]',
        bandAlt: 'bg-[#F0EDE6]',
        bandDark: 'bg-[#20382F]',
        heroOverlay:
          'linear-gradient(180deg, rgba(21,38,32,0.42) 0%, rgba(21,38,32,0.1) 42%, rgba(21,38,32,0.86) 100%)',
        accentText: 'text-[#20382F]',
        accentBg: 'bg-[#20382F]',
        accentBtn: 'bg-[#20382F] hover:bg-[#152620] text-[#F5F0E7]',
        hairline: 'border-[#DCD7CC]',
        ink: 'text-[#1C1C1C]',
        muted: 'text-[#595B56]',
      };

  const heroMedia = getMediaItem(property.heroImageId);
  const units = data.units.filter((u) => u.propertyId === property.id && u.status === 'published');
  const facilities = data.facilities.filter((f) => property.facilityIds.includes(f.id));
  const attractions = data.attractions.filter((a) => a.propertyId === property.id);
  const galleryItems = property.galleryImageIds
    .map((id) => getMediaItem(id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const otherProperties = publishedProperties.filter((p) => p.id !== property.id);

  return (
    <div className={`${palette.pageBg} ${palette.ink}`}>
      {/* 1. Property-Specific Cinematic Hero */}
      <section className="relative min-h-[82svh] flex flex-col justify-end overflow-hidden bg-[#152620] text-[#F5F0E7]">
        <div className="absolute inset-0">
          {/* Slow push into the photo as the page scrolls on */}
          <ScrollZoom from={1} to={1.16} start="top top">
            <SafeImage
              src={heroMedia?.url}
              alt={heroMedia?.alt[language] || property.displayName}
              loading="eager"
              fetchPriority="high"
              sizes="max(100vw, 120vh)"
              containerClassName="w-full h-full"
              className="w-full h-full object-cover"
            />
          </ScrollZoom>
          <div className="absolute inset-0" style={{ background: palette.heroOverlay }} />
        </div>

        <div className="hero-copy-scrim relative z-10 max-w-[1440px] mx-auto w-full px-6 md:px-12 pt-28 md:pt-36 pb-12 md:pb-16">
          <nav
            className="text-[11px] tracking-[0.18em] uppercase text-[#F5F0E7]/70 mb-8"
            aria-label="Breadcrumb"
          >
            <Link to="/" className="tap-area hover:text-[#F5F0E7]">Home</Link>
            <span className="mx-2 opacity-50">/</span>
            <Link to="/properties" className="tap-area hover:text-[#F5F0E7]">Properties</Link>
            <span className="mx-2 opacity-50">/</span>
            <span className="text-[#C9A978]">{property.displayName}</span>
          </nav>

          <EditorialTextReveal className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
            <div data-reveal className="lg:col-span-8 space-y-4">
              <p className="text-[11px] tracking-[0.26em] uppercase text-[#C9A978]">
                {property.conceptLabel[language]}
                {property.formerName ? ` · ${t.property.formerName} ${property.formerName}` : ''}
              </p>
              <h1 className="font-serif text-[clamp(2.8rem,6.4vw,5.6rem)] leading-[0.99] font-normal text-balance">
                {property.displayName}
              </h1>
              <p className="inline-flex items-center gap-2 text-sm text-[#F5F0E7]/85 pt-1">
                <MapPin className="w-4 h-4 text-[#C9A978] shrink-0" aria-hidden="true" />
                <span>{property.locationShort[language]}</span>
              </p>
            </div>

            <div data-reveal className="lg:col-span-4 lg:text-right space-y-5">
              <p className="text-sm text-[#F5F0E7]/80 leading-relaxed max-w-sm lg:ml-auto">
                {property.tagline[language]}
              </p>
              <SubtleHoverLift>
                <a
                  href="#enquire"
                  className="inline-block bg-[#F5F0E7] text-[#152620] hover:bg-[#C9A978] transition-colors px-7 py-3.5 text-[11px] tracking-[0.2em] uppercase whitespace-nowrap"
                >
                  {t.property.directEnquiry}
                </a>
              </SubtleHoverLift>
            </div>
          </EditorialTextReveal>
        </div>
      </section>

      {/* 2. Architectural Specification Ribbon */}
      <section className={`border-b ${palette.hairline} ${palette.bandAlt}`}>
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-3 text-[11px] tracking-[0.16em] uppercase">
          {property.highlights.map((hl, i) => (
            <div key={i} className="flex items-center gap-2.5">
              <span className={`${palette.accentText} tabular-nums`}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className={palette.ink}>{hl[language]}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Art-Directed Editorial Story Spread */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 md:py-36">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <EditorialTextReveal className="lg:col-span-5 space-y-7">
            <p data-reveal className={`text-[11px] tracking-[0.24em] uppercase ${palette.accentText}`}>
              {isHeritage ? 'Heritage Story · Mangalbazar' : 'Residential Concept · Ward No. 5'}
            </p>
            <h2
              data-reveal
              className="font-serif text-[clamp(2.3rem,4vw,3.6rem)] leading-[1.06] text-balance"
            >
              {property.storyTitle[language]}
            </h2>
            <p
              data-reveal
              className={`text-[15px] md:text-base ${palette.muted} leading-[1.82]`}
            >
              {property.overview[language]}
            </p>
            <p
              data-reveal
              className={`text-sm md:text-[15px] ${palette.muted} leading-[1.8] border-t ${palette.hairline} pt-6`}
            >
              {property.storyBody[language]}
            </p>
            {isHeritage && (
              <p data-reveal className="text-xs font-serif italic text-[#7D4632]">
                {property.formerName ? `Known locally as ${property.formerName}. ` : ''}
                Concept photography shown until verified property photographs are uploaded.
              </p>
            )}
          </EditorialTextReveal>

          {/* Distinct Photographic Diptych per Property */}
          <div className="lg:col-span-7 grid grid-cols-12 gap-5 items-end">
            {galleryItems[0] && (
              <ParallaxFrame offset={3} className="col-span-7">
                <button
                  type="button"
                  onClick={() => setLightboxIdx(0)}
                  className="block w-full text-left cursor-pointer group"
                >
                  <RevealMask>
                    <SafeImage
                      src={galleryItems[0].url}
                      alt={galleryItems[0].alt[language]}
                      containerClassName="aspect-[3/4] overflow-hidden editorial-image-zoom"
                      className="w-full h-full object-cover"
                    />
                  </RevealMask>
                  <p className={`text-xs font-serif italic mt-2.5 ${palette.muted}`}>
                    Fig. 01 — {galleryItems[0].title[language]}
                  </p>
                </button>
              </ParallaxFrame>
            )}
            <ParallaxFrame offset={-4} className="col-span-5 md:mb-10">
              {galleryItems[1] && (
                <button
                  type="button"
                  onClick={() => setLightboxIdx(1)}
                  className="block w-full text-left cursor-pointer group"
                >
                  <RevealMask delay={0.12}>
                    <SafeImage
                      src={galleryItems[1].url}
                      alt={galleryItems[1].alt[language]}
                      containerClassName="aspect-[4/4] overflow-hidden editorial-image-zoom"
                      className="w-full h-full object-cover"
                    />
                  </RevealMask>
                  <p className={`text-xs font-serif italic mt-2.5 ${palette.muted}`}>
                    Fig. 02 — {galleryItems[1].title[language]}
                  </p>
                </button>
              )}
            </ParallaxFrame>
          </div>
        </div>
      </section>

      {/* 4. Accommodations Showcase (Three Nagarjun Apartments or Editable Patan Heritage Rooms) */}
      <section className={`${palette.bandAlt} border-t border-b ${palette.hairline} py-16 md:py-32`}>
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className={`flex flex-col md:flex-row md:items-end justify-between gap-6 border-b ${palette.hairline} pb-6 mb-10 md:mb-14`}>
            <div>
              <p className={`text-[11px] tracking-[0.24em] uppercase mb-2 ${palette.accentText}`}>
                {t.property.accommodations}
              </p>
              <LineReveal className="font-serif text-[clamp(2.3rem,4.2vw,3.75rem)] leading-[1.06]">
                {property.slug === 'nagarjun'
                  ? 'Three Private 2BHK Apartments'
                  : 'Heritage Room Configurations'}
              </LineReveal>
            </div>
            <p className={`text-xs ${palette.muted} max-w-sm md:text-right`}>
              {property.slug === 'nagarjun'
                ? 'Select any apartment below to inspect its dedicated residence page. Rates and guest limits shown are editable demonstration values.'
                : 'Editable sample room entries shown until verified Patan room categories, capacities, and prices are confirmed.'}
            </p>
          </div>

          <div className={`grid grid-cols-1 ${units.length >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-10`}>
            {units.map((unit, idx) => {
              const unitImg = getMediaItem(unit.images[0]);
              return (
                <article
                  key={unit.id}
                  className={`group flex flex-col justify-between border-b ${palette.hairline} pb-8`}
                >
                  <div className="space-y-5">
                    <Link
                      to={`/properties/${property.slug}/accommodation/${unit.slug}`}
                      className="block aspect-[4/3] overflow-hidden editorial-image-zoom"
                    >
                      <RevealMask className="h-full">
                        <SafeImage
                          src={unitImg?.url}
                          alt={unitImg?.alt[language] || unit.name[language]}
                          containerClassName="w-full h-full"
                          className="w-full h-full object-cover"
                        />
                      </RevealMask>
                    </Link>

                    <EditorialTextReveal className="space-y-5">
                      <div className="flex items-baseline justify-between gap-3 text-[11px] tracking-[0.14em] uppercase">
                        <span className={palette.accentText}>
                          {String(idx + 1).padStart(2, '0')} · {unit.unitType[language]}
                        </span>
                        {unit.isDemoUnit && (
                          <span className={palette.muted}>{t.property.sampleBadge}</span>
                        )}
                      </div>

                      <h3 className="font-serif text-3xl leading-snug group-hover:opacity-75 transition-opacity">
                        <Link to={`/properties/${property.slug}/accommodation/${unit.slug}`}>
                          {unit.name[language]}
                        </Link>
                      </h3>

                      <p className={`text-sm ${palette.muted} leading-[1.7]`}>
                        {unit.shortDescription[language]}
                      </p>
                    </EditorialTextReveal>
                  </div>

                  <div className={`mt-7 pt-5 border-t ${palette.hairline} space-y-5`}>
                    <div className="flex items-baseline justify-between gap-4 tabular-nums">
                      <span className={`text-xs ${palette.muted}`}>
                        {t.home.upToGuests.replace('{n}', String(unit.maxGuests))} · {unit.bedrooms} BR
                      </span>
                      {unit.sampleNightlyRateUSD !== null && (
                        <div className="text-right">
                          <span className={`font-serif text-3xl ${palette.accentText}`}>
                            ${unit.sampleNightlyRateUSD}
                          </span>
                          <span className={`text-xs ml-1 ${palette.muted}`}>/ night (demo)</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <Link
                        to={`/properties/${property.slug}/accommodation/${unit.slug}`}
                        className={`editorial-link text-[11px] tracking-[0.18em] uppercase ${palette.ink}`}
                      >
                        <span>{t.home.viewDetails}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                      <a
                        href="#enquire"
                        onClick={() => {
                          setSelectedUnitId(unit.id);
                          setActiveFormUnitId(unit.id);
                          setBookingPrefill({ propertyId: property.id, unitId: unit.id });
                        }}
                        className={`text-[11px] tracking-[0.18em] uppercase px-5 min-h-[44px] inline-flex items-center transition-colors ${palette.accentBtn}`}
                      >
                        {t.home.enquireNow}
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Dark Atmospheric Signature Chapter — Wellness (Nagarjun) or Cultural Heritage (Patan) */}
      <section className={`${palette.bandDark} text-[#F5F0E7] py-16 md:py-32`}>
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#C9A978]">
              {isHeritage ? 'Living Heritage & Comfort' : 'Facilities & Long-Stay Living'}
            </p>
            <LineReveal className="font-serif text-[clamp(2.3rem,4.2vw,3.6rem)] leading-[1.06] text-balance">
              {isHeritage
                ? 'Timeless Newari setting, thoughtful modern ease.'
                : 'Built for unhurried family & extended stays.'}
            </LineReveal>

            <EditorialTextReveal className="border-t border-[#F5F0E7]/20 divide-y divide-[#F5F0E7]/12 pt-1">
              {facilities.map((fac, idx) => (
                <div key={fac.id} data-reveal className="py-4 flex items-baseline gap-5">
                  <span className="text-[11px] tabular-nums text-[#C9A978] shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="font-serif text-xl text-[#F5F0E7]">{fac.name[language]}</h3>
                    <p className="text-xs text-[#F5F0E7]/65 mt-0.5 leading-relaxed">
                      {fac.description[language]}
                    </p>
                  </div>
                </div>
              ))}
            </EditorialTextReveal>
          </div>

          <div className="lg:col-span-6">
            <RevealMask>
              <SafeImage
                src={
                  getMediaItem(isHeritage ? 'media-hero-nepal' : 'media-nagarjun-sauna')?.url
                }
                alt={
                  isHeritage
                    ? 'Traditional Nepali brick courtyard atmosphere'
                    : 'Private cedar timber sauna room concept'
                }
                containerClassName="aspect-[4/3] overflow-hidden"
                className="w-full h-full object-cover"
              />
            </RevealMask>
            <p className="text-xs font-serif italic text-[#F5F0E7]/65 mt-3">
              {getMediaItem(isHeritage ? 'media-hero-nepal' : 'media-nagarjun-sauna')?.caption[language]}
            </p>
          </div>
        </div>
      </section>

      {/* 6. Nearby Attractions & On-Demand Map */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 md:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className={`text-[11px] tracking-[0.24em] uppercase mb-2 ${palette.accentText}`}>
                {t.property.attractions}
              </p>
              <LineReveal className="font-serif text-4xl leading-[1.08]">
                {isHeritage ? 'Around Mangalbazar & Patan' : 'Nearby Landmarks (Approximate)'}
              </LineReveal>
            </div>
            <EditorialTextReveal className={`divide-y ${palette.hairline} border-t border-b ${palette.hairline}`}>
              {attractions.map((attr) => (
                <div key={attr.id} data-reveal className="py-5">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5">
                    <h3 className="font-serif text-2xl">{attr.name[language]}</h3>
                    <span className={`text-xs tabular-nums shrink-0 ${palette.accentText}`}>
                      {attr.distanceNote[language]}
                    </span>
                  </div>
                  <p className={`text-xs ${palette.muted} mt-1.5 leading-relaxed`}>
                    {attr.description[language]}
                  </p>
                </div>
              ))}
            </EditorialTextReveal>
          </div>

          <EditorialTextReveal className="lg:col-span-7 space-y-4">
            <p className={`text-[11px] tracking-[0.24em] uppercase ${palette.accentText}`}>
              {t.property.location}
            </p>
            <MapSection
              propertyName={property.displayName}
              mapConfig={property.mapConfig}
              language={language}
              accentClass={palette.accentBg}
              labels={{
                loadMap: t.property.loadMap,
                viewOnMap: t.home.viewOnMap,
                getDirections: t.home.getDirections,
                mapDemoNotice: t.property.mapDemoNotice,
              }}
            />
          </EditorialTextReveal>
        </div>
      </section>

      {/* 7. Property-Specific Gallery Grid */}
      {galleryItems.length > 0 && (
        <section className={`${palette.bandAlt} border-t border-b ${palette.hairline} py-20`}>
          <div className="max-w-[1440px] mx-auto px-6 md:px-12">
            <div className="flex items-baseline justify-between gap-4 mb-8 md:mb-10">
              <p className={`text-[11px] tracking-[0.24em] uppercase ${palette.accentText}`}>
                Visual Journal · {property.displayName}
              </p>
              <Link to="/gallery" className={`editorial-link text-[11px] tracking-[0.18em] uppercase ${palette.ink}`}>
                <span className="whitespace-nowrap">All Photos</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {galleryItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group text-left cursor-pointer"
                >
                  <div className="aspect-[4/3] overflow-hidden editorial-image-zoom">
                    <RevealMask className="h-full" delay={(idx % 3) * 0.1}>
                      <SafeImage
                        src={item.url}
                        alt={item.alt[language]}
                        containerClassName="w-full h-full"
                        className="w-full h-full object-cover"
                      />
                    </RevealMask>
                  </div>
                  <p className={`text-xs font-serif italic mt-2.5 ${palette.muted}`}>
                    Fig. {String(idx + 1).padStart(2, '0')} — {item.title[language]}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Direct Booking Enquiry & OTA Options */}
      <section
        id="enquire"
        className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 md:py-32 scroll-mt-24"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8">
            <EnquiryForm
              key={`${property.id}-${selectedUnitId || 'any'}`}
              defaultPropertyId={property.id}
              defaultUnitId={selectedUnitId || undefined}
              compact
              onPropertyChange={(_, uid) => setActiveFormUnitId(uid)}
            />
          </div>
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            {(() => {
              const activeUnit = units.find((u) => u.id === activeFormUnitId);
              const otaLinks =
                activeUnit &&
                (activeUnit.otaLinks.airbnbUrl ||
                  activeUnit.otaLinks.bookingComUrl ||
                  activeUnit.otaLinks.agodaUrl)
                  ? activeUnit.otaLinks
                  : property.otaLinks;
              return (
                <OTALinksPanel
                  otaLinks={otaLinks}
                  propertySlug={property.slug}
                  heading={t.property.bookVia}
                  note={t.booking.otaNote}
                  unavailableLabel={t.property.otaUnavailable}
                />
              );
            })()}
            <div className={`border ${palette.hairline} bg-[#FAF7F2] p-6 space-y-2 text-xs ${palette.muted}`}>
              <p className="uppercase tracking-[0.16em] text-[#1C1C1C] font-medium">
                Direct Contact &amp; Social
              </p>
              <p>Phone: {property.contact.phone || t.footer.notConfigured}</p>
              <p>Email: {property.contact.email || t.footer.notConfigured}</p>
              <p className="pt-2">
                Update phone, email, OTA links, social media, and rates inside{' '}
                <Link to="/admin" className="underline text-[#20382F]">
                  Demo Admin
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Sister Property Recommendation */}
      {otherProperties.length > 0 && (
        <section className={`${palette.bandDark} text-[#F5F0E7] py-20`}>
          <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <EditorialTextReveal>
              <p data-reveal className="text-[11px] tracking-[0.24em] uppercase text-[#C9A978] mb-2">
                {t.property.otherStays}
              </p>
              <h2 data-reveal className="font-serif text-4xl md:text-5xl">
                {otherProperties[0].displayName}
              </h2>
              <p data-reveal className="text-sm text-[#F5F0E7]/75 mt-2 max-w-xl">
                {otherProperties[0].shortDescription[language]}
              </p>
            </EditorialTextReveal>
            <Link
              to={`/properties/${otherProperties[0].slug}`}
              className="editorial-link text-[11px] tracking-[0.2em] uppercase text-[#F5F0E7] hover:text-[#C9A978] whitespace-nowrap shrink-0"
            >
              <span>{t.home.discoverPrefix}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      {/* Subtle Mobile Quick-Enquire Bar (compact, safe-area aware) */}
      <div className={`quick-enquire-bar md:hidden fixed bottom-0 left-0 right-0 z-30 min-h-14 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] px-4 sm:px-5 flex items-center justify-between border-t ${palette.hairline} ${palette.pageBg}`}>
        <span className="text-[10px] tracking-[0.14em] uppercase truncate pr-3">
          {property.slug === 'patan' ? 'Patan Heritage' : 'Nagarjun 2BHK'}
        </span>
        <a
          href="#enquire"
          className={`min-h-[44px] inline-flex items-center px-5 text-[10px] tracking-[0.18em] uppercase whitespace-nowrap ${palette.accentBtn}`}
        >
          {t.home.enquireNow}
        </a>
      </div>

      <Lightbox
        items={galleryItems}
        activeIndex={lightboxIdx}
        language={language}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
        conceptLabel={t.common.conceptImageLabel}
      />
    </div>
  );
};
