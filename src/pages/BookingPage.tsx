import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Layers } from 'lucide-react';
import { useRanas } from '../context/RanasContext';
import { EnquiryForm } from '../components/booking/EnquiryForm';
import { OTALinksPanel } from '../components/booking/OTALinksPanel';
import { applySeoMeta } from '../services/seo';

export const BookingPage: React.FC = () => {
  const { data, publishedProperties, bookingPrefill, t } = useRanas();
  const [searchParams] = useSearchParams();

  // Resolve URL search params first (supports refreshes & shared deep links), then context prefill
  const paramProperty = searchParams.get('property');
  const paramUnit = searchParams.get('unit');
  const paramCheckIn = searchParams.get('checkIn') || undefined;
  const paramCheckOut = searchParams.get('checkOut') || undefined;
  const paramAdults = searchParams.get('adults');
  const paramChildren = searchParams.get('children');
  const parsedAdults = paramAdults ? Number(paramAdults) : undefined;
  const parsedChildren = paramChildren ? Number(paramChildren) : undefined;

  const resolvedProperty =
    publishedProperties.find((p) => p.slug === paramProperty || p.id === paramProperty) ||
    publishedProperties.find((p) => p.id === bookingPrefill.propertyId) ||
    publishedProperties[0];

  const resolvedUnit = resolvedProperty
    ? data.units.find(
        (u) =>
          u.propertyId === resolvedProperty.id &&
          u.status === 'published' &&
          (paramUnit
            ? u.slug === paramUnit || u.id === paramUnit
            : !paramProperty && u.id === bookingPrefill.unitId)
      )
    : undefined;

  const [activePropertyId, setActivePropertyId] = useState(resolvedProperty?.id || '');
  const [activeUnitId, setActiveUnitId] = useState(resolvedUnit?.id || '');

  useEffect(() => {
    setActivePropertyId(resolvedProperty?.id || '');
    setActiveUnitId(resolvedUnit?.id || '');
  }, [resolvedProperty?.id, resolvedUnit?.id]);

  useEffect(() => {
    applySeoMeta({
      title: `Book Your Stay | ${data.settings.brandName}`,
      description: 'Submit a direct stay enquiry for Ranas Stay – Patan or Nagarjun Stay – Kathmandu.',
      canonicalBaseUrl: data.settings.seo.canonicalBaseUrl,
      path: '/booking',
    });
  }, [data.settings]);

  const activeProperty =
    publishedProperties.find((p) => p.id === activePropertyId) || resolvedProperty;
  const activeUnit = data.units.find((u) => u.id === activeUnitId);

  const activeOtaLinks =
    activeUnit &&
    (activeUnit.otaLinks.airbnbUrl ||
      activeUnit.otaLinks.bookingComUrl ||
      activeUnit.otaLinks.agodaUrl)
      ? activeUnit.otaLinks
      : activeProperty?.otaLinks || { airbnbUrl: '', bookingComUrl: '', agodaUrl: '' };

  return (
    <div className="pt-28 md:pt-36 pb-24 bg-[#F5F0E7] text-[#1C1C1C]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 space-y-12">
        <div className="max-w-2xl">
          <p className="text-[11px] tracking-[0.24em] uppercase text-[#A15E45] mb-3">
            {t.booking.pageLabel}
          </p>
          <h1 className="font-serif text-[clamp(2.6rem,5vw,4.5rem)] leading-[1.04]">
            {t.booking.pageHeading}
          </h1>
          <p className="text-base text-[#5C5850] mt-4 leading-relaxed">
            {t.booking.pageSub}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8">
            <EnquiryForm
              key={`${resolvedProperty?.id || 'default'}-${resolvedUnit?.id || 'any'}-${paramCheckIn || ''}-${paramCheckOut || ''}-${paramAdults || ''}-${paramChildren || ''}`}
              defaultPropertyId={resolvedProperty?.id}
              defaultUnitId={resolvedUnit?.id}
              defaultCheckIn={paramCheckIn}
              defaultCheckOut={paramCheckOut}
              defaultAdults={Number.isFinite(parsedAdults) ? parsedAdults : undefined}
              defaultChildren={Number.isFinite(parsedChildren) ? parsedChildren : undefined}
              onPropertyChange={(pid, uid) => {
                setActivePropertyId(pid);
                setActiveUnitId(uid);
              }}
            />
          </div>

          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            {activeProperty && (
              <OTALinksPanel
                otaLinks={activeOtaLinks}
                propertySlug={activeProperty.slug}
                heading={`${activeProperty.displayName} — ${t.booking.otaHeading}`}
                note={t.booking.otaNote}
                unavailableLabel={t.property.otaUnavailable}
              />
            )}

            <div className="border border-[#DED6C6] bg-[#FAF7F2] p-6 space-y-2.5 text-xs text-[#5C5850]">
              <div className="flex items-center gap-2 text-[#1C1C1C] font-medium uppercase tracking-[0.12em]">
                <Layers className="w-4 h-4 text-[#20382F]" aria-hidden="true" />
                <span>Channel Manager Ready</span>
              </div>
              <p className="leading-relaxed">{t.booking.channelNote}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
