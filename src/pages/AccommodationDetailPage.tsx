import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BedDouble, Users } from 'lucide-react';
import { useRanas } from '../context/RanasContext';
import { SafeImage } from '../components/common/SafeImage';
import { FacilityIcon } from '../components/common/FacilityIcon';
import { EnquiryForm } from '../components/booking/EnquiryForm';
import { OTALinksPanel } from '../components/booking/OTALinksPanel';
import { Lightbox } from '../components/common/Lightbox';
import { EditorialTextReveal, RevealMask, SubtleHoverLift } from '../components/motion/MotionPrimitives';
import { applySeoMeta } from '../services/seo';

export const AccommodationDetailPage: React.FC = () => {
  const { propertySlug, unitSlug } = useParams<{ propertySlug: string; unitSlug: string }>();
  const { data, language, t, getMediaItem } = useRanas();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const property = data.properties.find((p) => p.slug === propertySlug);
  const unit = data.units.find((u) => u.slug === unitSlug && u.propertyId === property?.id);
  const siblingUnits = property
    ? data.units.filter((u) => u.propertyId === property.id && u.status === 'published')
    : [];

  useEffect(() => {
    if (property && unit) {
      applySeoMeta({
        title: `${unit.name.en} — ${property.displayName}`,
        description: unit.shortDescription.en,
        canonicalBaseUrl: data.settings.seo.canonicalBaseUrl,
        path: `/properties/${property.slug}/accommodation/${unit.slug}`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Accommodation',
          name: `${unit.name.en} — ${property.displayName}`,
          description: unit.fullDescription.en,
          occupancy: {
            '@type': 'QuantitativeValue',
            maxValue: unit.maxGuests,
          },
        },
      });
    }
  }, [property, unit, data.settings]);

  if (!property || !unit) {
    return (
      <div className="pt-36 pb-24 max-w-xl mx-auto px-6 text-center space-y-4">
        <h1 className="font-serif text-4xl">Accommodation Not Found</h1>
        <Link to="/properties" className="inline-block underline text-sm text-[#20382F]">
          {t.nav.allProperties}
        </Link>
      </div>
    );
  }

  const isHeritage = property.theme === 'heritage';
  const pageBg = isHeritage ? 'bg-[#F2ECE0]' : 'bg-[#FAF8F4]';
  const accentText = isHeritage ? 'text-[#A15E45]' : 'text-[#20382F]';
  const accentBtn = isHeritage
    ? 'bg-[#A15E45] hover:bg-[#7D4632] text-[#FAF7F2]'
    : 'bg-[#20382F] hover:bg-[#152620] text-[#F5F0E7]';
  const hairline = isHeritage ? 'border-[#D5C9B6]' : 'border-[#DCD7CC]';

  const gallery = unit.images
    .map((id) => getMediaItem(id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const unitFacilities = data.facilities.filter((f) => unit.facilityIds.includes(f.id));
  const activeOta =
    unit.otaLinks.airbnbUrl || unit.otaLinks.bookingComUrl || unit.otaLinks.agodaUrl
      ? unit.otaLinks
      : property.otaLinks;

  return (
    <div className={`pt-28 md:pt-36 pb-24 ${pageBg} text-[#1C1C1C]`}>
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        {/* Top Breadcrumb & Sibling Residence Switcher (Apartment 01 / 02 / 03) */}
        <div className={`flex flex-col md:flex-row md:items-center justify-between gap-4 border-b ${hairline} pb-3 md:pb-5 mb-8 md:mb-12`}>
          <Link
            to={`/properties/${property.slug}`}
            className="inline-flex items-center gap-2 min-h-[44px] text-[11px] tracking-[0.18em] uppercase text-[#5C5850] hover:text-[#1C1C1C]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{property.displayName}</span>
          </Link>

          {siblingUnits.length > 1 && (
            <div className="flex flex-wrap items-center gap-x-5" aria-label="Switch between accommodations">
              {siblingUnits.map((sib, idx) => {
                const isCurrent = sib.id === unit.id;
                return (
                  <Link
                    key={sib.id}
                    to={`/properties/${property.slug}/accommodation/${sib.slug}`}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`tap-area text-[11px] tracking-[0.16em] uppercase pb-1 border-b transition-colors whitespace-nowrap ${
                      isCurrent
                        ? `${accentText} border-current`
                        : 'text-[#5C5850] border-transparent hover:text-[#1C1C1C]'
                    }`}
                  >
                    {property.slug === 'nagarjun'
                      ? `Apartment 0${idx + 1}`
                      : `Room 0${idx + 1}`}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Hero Asymmetric Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start mb-14 md:mb-20">
          <div className="lg:col-span-7 space-y-5">
            <button
              type="button"
              onClick={() => setLightboxIdx(0)}
              className="block w-full text-left cursor-pointer"
            >
              <RevealMask>
                <SafeImage
                  src={gallery[0]?.url}
                  alt={gallery[0]?.alt[language] || unit.name[language]}
                  loading="eager"
                  fetchPriority="high"
                  containerClassName="aspect-[16/11] overflow-hidden editorial-image-zoom"
                  className="w-full h-full object-cover"
                />
              </RevealMask>
            </button>

            {gallery.length > 1 && (
              <div className="grid grid-cols-3 gap-4">
                {gallery.slice(1).map((img, i) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setLightboxIdx(i + 1)}
                    className="aspect-[4/3] overflow-hidden cursor-pointer editorial-image-zoom"
                  >
                    <RevealMask className="h-full" delay={0.12 + i * 0.1}>
                      <SafeImage
                        src={img.url}
                        alt={img.alt[language]}
                        containerClassName="w-full h-full"
                        className="w-full h-full object-cover"
                      />
                    </RevealMask>
                  </button>
                ))}
              </div>
            )}
            <p className="text-xs font-serif italic text-[#5C5850]">
              {gallery[0]?.caption[language]}
            </p>
          </div>

          <EditorialTextReveal className="lg:col-span-5 space-y-7 lg:sticky lg:top-28">
            <div data-reveal className="space-y-3">
              <p className={`text-[11px] tracking-[0.22em] uppercase ${accentText}`}>
                {unit.unitType[language]}
                {unit.isDemoUnit ? ` · ${t.property.sampleBadge}` : ''}
              </p>
              <h1 className="font-serif text-[clamp(2.4rem,4.2vw,3.75rem)] leading-[1.06]">
                {unit.name[language]}
              </h1>
            </div>

            <div data-reveal className={`grid grid-cols-3 gap-2 sm:gap-4 py-5 border-t border-b ${hairline} text-xs sm:text-sm`}>
              <div>
                <span className="block text-[10px] tracking-[0.14em] sm:tracking-[0.18em] uppercase text-[#5C5850] mb-1">
                  Capacity
                </span>
                <span className="inline-flex items-center gap-1 sm:gap-1.5 tabular-nums font-medium">
                  <Users className={`w-3.5 h-3.5 shrink-0 ${accentText}`} aria-hidden="true" />
                  <span>{unit.maxGuests} <span className="hidden sm:inline">(demo)</span></span>
                </span>
              </div>
              <div>
                <span className="block text-[10px] tracking-[0.14em] sm:tracking-[0.18em] uppercase text-[#5C5850] mb-1">
                  Layout
                </span>
                <span className="inline-flex items-center gap-1 sm:gap-1.5 tabular-nums font-medium">
                  <BedDouble className={`w-3.5 h-3.5 shrink-0 ${accentText}`} aria-hidden="true" />
                  {unit.bedrooms} BR
                </span>
              </div>
              <div>
                <span className="block text-[10px] tracking-[0.14em] sm:tracking-[0.18em] uppercase text-[#5C5850] mb-1">
                  Demo Rate
                </span>
                {unit.sampleNightlyRateUSD !== null && (
                  <span className={`font-serif text-xl sm:text-2xl tabular-nums ${accentText}`}>
                    ${unit.sampleNightlyRateUSD}
                    <span className="text-[11px] sm:text-xs font-sans text-[#5C5850] ml-0.5">/n</span>
                  </span>
                )}
              </div>
            </div>

            <p data-reveal className="text-[15px] text-[#5C5850] leading-[1.8]">
              {unit.fullDescription[language]}
            </p>

            {unit.sizeNote && (
              <p className="text-xs text-[#A15E45]">{unit.sizeNote[language]}</p>
            )}

            <div data-reveal className="pt-1">
              <SubtleHoverLift>
                <a
                  href="#unit-enquire"
                  className={`inline-flex items-center gap-2 px-8 py-3.5 text-[11px] tracking-[0.2em] uppercase transition-colors ${accentBtn}`}
                >
                  <span>Enquire About This Stay</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </SubtleHoverLift>
            </div>

            <div data-reveal className={`pt-5 border-t ${hairline}`}>
              <h2 className="text-[11px] tracking-[0.2em] uppercase text-[#5C5850] mb-4">
                {t.property.facilities}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {unitFacilities.map((fac) => (
                  <div key={fac.id} className="flex items-center gap-2.5 text-sm text-[#1C1C1C]">
                    <FacilityIcon name={fac.icon} className={`w-4 h-4 ${accentText}`} />
                    <span>{fac.name[language]}</span>
                  </div>
                ))}
              </div>
            </div>
          </EditorialTextReveal>
        </div>

        {/* Dedicated Unit Conversion Section */}
        <div id="unit-enquire" className={`grid grid-cols-1 lg:grid-cols-12 gap-10 pt-16 border-t ${hairline} scroll-mt-24`}>
          <div className="lg:col-span-8">
            <EnquiryForm key={unit.id} defaultPropertyId={property.id} defaultUnitId={unit.id} />
          </div>
          <div className="lg:col-span-4 space-y-6">
            <OTALinksPanel
              otaLinks={activeOta}
              propertySlug={property.slug}
              heading={t.property.bookVia}
              note={t.booking.otaNote}
              unavailableLabel={t.property.otaUnavailable}
            />
            <div className={`border ${hairline} bg-[#FAF7F2] p-6 text-xs text-[#5C5850] space-y-2 leading-relaxed`}>
              <p className="font-medium uppercase tracking-[0.14em] text-[#1C1C1C]">
                Editable Demo Listing
              </p>
              <p>
                Update this unit’s nightly rate, occupancy limit, gallery photographs, and OTA URLs inside{' '}
                <Link to="/admin" className="underline text-[#20382F]">
                  Demo Admin
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>

      <Lightbox
        items={gallery}
        activeIndex={lightboxIdx}
        language={language}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
        conceptLabel={t.common.conceptImageLabel}
      />
    </div>
  );
};
