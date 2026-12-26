import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Info } from 'lucide-react';
import { useRanas } from '../context/RanasContext';
import { HeroSection } from '../components/home/HeroSection';
import { BookingBar } from '../components/booking/BookingBar';
import { PinnedPropertyShowcase } from '../components/home/PinnedPropertyShowcase';
import { HorizontalGallery } from '../components/home/HorizontalGallery';
import { SafeImage } from '../components/common/SafeImage';
import { MapSection } from '../components/common/MapSection';
import {
  EditorialTextReveal,
  LineReveal,
  ParallaxFrame,
  RevealMask,
  ScrollZoom,
  SubtleHoverLift,
} from '../components/motion/MotionPrimitives';
import { applySeoMeta, trackEvent } from '../services/seo';
import type { GuestReview, Language } from '../types/hospitality';

const reviewSlide = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 48 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] as const } },
  leave: (dir: number) => ({ opacity: 0, x: dir * -48, transition: { duration: 0.18 } }),
};

const ReviewQuote: React.FC<{ review: GuestReview; language: Language; hidden?: boolean }> = ({
  review,
  language,
  hidden = false,
}) => (
  <div
    aria-hidden={hidden || undefined}
    className={`space-y-8 ${hidden ? '[grid-area:1/1] invisible' : ''}`}
  >
    <blockquote className="font-serif italic text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.28] text-[#20382F] text-balance">
      “{review.reviewText[language]}”
    </blockquote>
    <div className="text-[11px] tracking-[0.18em] uppercase text-[#5C5850]">
      <span>{review.guestName}</span>
      <span className="mx-2 opacity-40">/</span>
      <span>{review.source}</span>
      <span className="mx-2 opacity-40">/</span>
      <span>{review.date}</span>
    </div>
  </div>
);

export const HomePage: React.FC = () => {
  const { data, publishedProperties, language, t, getMediaItem, setBookingPrefill } = useRanas();

  const [stayFilter, setStayFilter] = useState<string>('all');
  const [facFilter, setFacFilter] = useState<string>('all');
  const [reviewIdx, setReviewIdx] = useState<number>(0);
  const [reviewDir, setReviewDir] = useState<number>(1);

  useEffect(() => {
    applySeoMeta({
      title: data.settings.seo.defaultTitle,
      description: data.settings.seo.defaultDescription,
      canonicalBaseUrl: data.settings.seo.canonicalBaseUrl,
      path: '/',
    });
  }, [data.settings.seo]);

  const filteredUnits = useMemo(() => {
    const publishedPropIds = new Set(publishedProperties.map((p) => p.id));
    const list = data.units.filter(
      (u) => u.status === 'published' && publishedPropIds.has(u.propertyId)
    );
    if (stayFilter === 'all') return list;
    return list.filter((u) => u.propertyId === stayFilter);
  }, [data.units, publishedProperties, stayFilter]);

  const filteredFacilities = useMemo(() => {
    if (facFilter === 'all') return data.facilities;
    return data.facilities.filter((f) => f.propertyIds.includes(facFilter));
  }, [data.facilities, facFilter]);

  const approvedReviews = useMemo(
    () => data.reviews.filter((r) => r.approved),
    [data.reviews]
  );

  const publishedArticles = useMemo(
    () => data.articles.filter((a) => a.published).slice(0, 3),
    [data.articles]
  );

  const safeReviewIdx = approvedReviews.length > 0 ? reviewIdx % approvedReviews.length : 0;
  const currentReview = approvedReviews[safeReviewIdx];
  const stepReview = (dir: 1 | -1) => {
    setReviewDir(dir);
    setReviewIdx((safeReviewIdx + dir + approvedReviews.length) % approvedReviews.length);
  };
  const leadArticle = publishedArticles[0];
  const secondaryArticles = publishedArticles.slice(1);

  const facilitiesPhotoId =
    facFilter === 'prop-patan'
      ? 'media-patan-suite'
      : 'media-nagarjun-sauna';

  return (
    <div className="bg-[#F5F0E7] text-[#1C1C1C]">
      {/* 01. Cinematic Full-Bleed Hero */}
      <HeroSection />

      {/* 02. Flush Architectural Booking Ledger */}
      <BookingBar />

      {/* 03. Editorial Brand Spread (Asymmetric Magazine Composition) */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-20 md:py-40">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
          <div className="lg:col-span-3 pt-2">
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#A15E45]">
              {t.home.introLabel}
            </p>
          </div>

          <div className="lg:col-span-9 space-y-12">
            <LineReveal
              className="font-serif text-[clamp(2.6rem,5.4vw,4.9rem)] leading-[1.03] font-normal tracking-[-0.01em] text-balance max-w-4xl"
            >
              <span>{t.home.introHeading1}</span>{' '}
              <span className="italic text-[#20382F]">{t.home.introHeading2}</span>
            </LineReveal>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
              <EditorialTextReveal className="md:col-span-5 space-y-6">
                <p data-reveal className="text-[15px] md:text-base text-[#5C5850] leading-[1.8]">
                  {t.home.introBody}
                </p>
                <p data-reveal className="text-xs text-[#5C5850]/75 flex items-start gap-2 pt-3 border-t border-[#DED6C6]">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#B18B55]" aria-hidden="true" />
                  <span>{t.home.introNote}</span>
                </p>
              </EditorialTextReveal>

              {/* Offset Museum Diptych with Mask Reveal + Subtle Layered Parallax */}
              <div className="md:col-span-7 grid grid-cols-12 gap-5 items-end">
                <ParallaxFrame offset={4} className="col-span-7">
                  <figure>
                    <RevealMask>
                      <SafeImage
                        src={getMediaItem('media-patan-suite')?.url}
                        alt={getMediaItem('media-patan-suite')?.alt[language] || 'Heritage bedroom concept'}
                        containerClassName="aspect-[3/4] w-full overflow-hidden"
                        className="w-full h-full object-cover"
                      />
                    </RevealMask>
                    <figcaption className="text-xs font-serif italic text-[#5C5850] mt-2.5">
                      Fig. 01 — Patan Heritage Living (Concept imagery)
                    </figcaption>
                  </figure>
                </ParallaxFrame>
                <ParallaxFrame offset={-5} className="col-span-5 md:mb-10">
                  <figure>
                    <RevealMask delay={0.14}>
                      <SafeImage
                        src={getMediaItem('media-nagarjun-kitchen')?.url}
                        alt={getMediaItem('media-nagarjun-kitchen')?.alt[language] || 'Contemporary kitchen concept'}
                        containerClassName="aspect-[4/4] w-full overflow-hidden"
                        className="w-full h-full object-cover"
                      />
                    </RevealMask>
                    <figcaption className="text-xs font-serif italic text-[#5C5850] mt-2.5">
                      Fig. 02 — Nagarjun 2BHK Living (Concept imagery)
                    </figcaption>
                  </figure>
                </ParallaxFrame>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04. Signature Split-Bleed Pinned Property Showcase */}
      <PinnedPropertyShowcase />

      {/* 05. The Ranas Difference — Editorial Manifesto (Replaces generic 3x2 grid) */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-20 md:py-36">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-8">
            <div>
              <p className="text-[11px] tracking-[0.24em] uppercase text-[#A15E45] mb-3">
                {t.home.diffLabel}
              </p>
              <LineReveal className="font-serif text-[clamp(2.4rem,4vw,3.6rem)] leading-[1.06] text-balance">
                {t.home.diffHeading}
              </LineReveal>
            </div>

            <figure className="hidden lg:block max-w-sm">
              <SafeImage
                src={getMediaItem('media-patan-exterior')?.url}
                alt="Traditional carved timber craftsmanship in Patan"
                containerClassName="aspect-[4/5] overflow-hidden"
                className="w-full h-full object-cover"
              />
              <figcaption className="text-xs font-serif italic text-[#5C5850] mt-2.5">
                Newari timber detail inspiration — concept imagery
              </figcaption>
            </figure>
          </div>

          <EditorialTextReveal className="lg:col-span-7 border-t border-[#1C1C1C]/20" stagger={0.07}>
            {t.home.diffItems.map((item) => (
              <div
                key={item.num}
                data-reveal
                className="py-8 md:py-10 border-b border-[#DED6C6] grid grid-cols-12 gap-4 items-baseline"
              >
                <span className="col-span-2 sm:col-span-1 text-xs tracking-[0.14em] text-[#B18B55] tabular-nums">
                  {item.num}
                </span>
                <div className="col-span-10 sm:col-span-5">
                  <h3 className="font-serif text-2xl md:text-[28px] leading-snug text-[#1C1C1C]">
                    {item.title}
                  </h3>
                </div>
                <p className="col-span-10 col-start-3 sm:col-span-6 sm:col-start-auto text-sm text-[#5C5850] leading-[1.7]">
                  {item.desc}
                </p>
              </div>
            ))}
          </EditorialTextReveal>
        </div>
      </section>

      {/* 06. Rooms & Apartments — Asymmetric Architectural Showcase */}
      <section className="bg-[#FAF7F2] border-t border-b border-[#DED6C6] py-20 md:py-36">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-[#DED6C6] pb-6 mb-10 md:mb-14">
            <div>
              <p className="text-[11px] tracking-[0.24em] uppercase text-[#A15E45] mb-3">
                {t.home.staysLabel}
              </p>
              <LineReveal className="font-serif text-[clamp(2.4rem,4.5vw,3.75rem)] leading-[1.05] text-[#1C1C1C]">
                {t.home.staysHeading}
              </LineReveal>
            </div>

            <div
              className="flex flex-nowrap md:flex-wrap gap-6 overflow-x-auto no-scrollbar max-w-full pb-1"
              role="tablist"
              aria-label="Filter accommodations by property"
            >
              <button
                type="button"
                role="tab"
                aria-selected={stayFilter === 'all'}
                onClick={() => setStayFilter('all')}
                className={`text-[11px] tracking-[0.18em] uppercase pb-1 border-b transition-colors cursor-pointer whitespace-nowrap ${
                  stayFilter === 'all'
                    ? 'text-[#1C1C1C] border-[#20382F]'
                    : 'text-[#5C5850] border-transparent hover:text-[#1C1C1C]'
                }`}
              >
                {t.home.allStays}
              </button>
              {publishedProperties.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={stayFilter === p.id}
                  onClick={() => setStayFilter(p.id)}
                  className={`text-[11px] tracking-[0.18em] uppercase pb-1 border-b transition-colors cursor-pointer whitespace-nowrap ${
                    stayFilter === p.id
                      ? 'text-[#1C1C1C] border-[#20382F]'
                      : 'text-[#5C5850] border-transparent hover:text-[#1C1C1C]'
                  }`}
                >
                  {p.slug === 'patan' ? 'Patan' : p.slug === 'nagarjun' ? 'Nagarjun' : p.displayName}
                </button>
              ))}
            </div>
          </div>

          {/* Keyed by filter so the matching stays re-enter with their reveal */}
          <div key={stayFilter} className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-14 md:gap-y-16">
            {filteredUnits.map((unit, idx) => {
              const prop = publishedProperties.find((p) => p.id === unit.propertyId);
              if (!prop) return null;
              const img = getMediaItem(unit.images[0]);
              const isLead = idx === 0 && filteredUnits.length >= 3;

              return (
                <article
                  key={unit.id}
                  className={`group flex flex-col justify-between ${
                    isLead
                      ? 'md:col-span-2 md:grid md:grid-cols-12 md:gap-12 md:items-center pb-12 border-b border-[#DED6C6]'
                      : 'pb-10 border-b border-[#DED6C6]'
                  }`}
                >
                  <div className={isLead ? 'md:col-span-7' : ''}>
                    <Link
                      to={`/properties/${prop.slug}/accommodation/${unit.slug}`}
                      className={`block editorial-image-zoom overflow-hidden bg-[#20382F]/10 ${
                        isLead ? 'aspect-[16/10]' : 'aspect-[4/3] mb-6'
                      }`}
                    >
                      <RevealMask className="h-full">
                        <SafeImage
                          src={img?.url}
                          alt={img?.alt[language] || unit.name[language]}
                          containerClassName="w-full h-full"
                          className="w-full h-full object-cover"
                        />
                      </RevealMask>
                    </Link>
                  </div>

                  <EditorialTextReveal className={isLead ? 'md:col-span-5 flex flex-col justify-between space-y-6 pt-6 md:pt-0' : 'flex-1 flex flex-col justify-between space-y-5'}>
                    <div data-reveal className="space-y-3">
                      <p className="text-[11px] tracking-[0.14em] uppercase text-[#5C5850]">
                        <span>{prop.displayName}</span>
                        {unit.isDemoUnit && (
                          <>
                            <span className="mx-1.5 opacity-50">·</span>
                            <span className="text-[#A15E45]">{t.property.sampleBadge}</span>
                          </>
                        )}
                      </p>

                      <h3 className={`font-serif text-[#1C1C1C] group-hover:text-[#20382F] transition-colors ${
                        isLead ? 'text-4xl md:text-5xl leading-[1.06]' : 'text-3xl leading-snug'
                      }`}>
                        <Link to={`/properties/${prop.slug}/accommodation/${unit.slug}`}>
                          {unit.name[language]}
                        </Link>
                      </h3>

                      <p className="text-sm text-[#5C5850] leading-[1.7] max-w-md">
                        {unit.shortDescription[language]}
                      </p>
                    </div>

                    <div data-reveal className="pt-5 border-t border-[#DED6C6]/70 space-y-5">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="text-xs text-[#5C5850] tabular-nums">
                          {t.home.upToGuests.replace('{n}', String(unit.maxGuests))} · {unit.bedrooms} BR
                        </span>
                        {unit.sampleNightlyRateUSD !== null && (
                          <div className="text-right tabular-nums">
                            <span className="font-serif text-2xl md:text-3xl text-[#20382F]">
                              ${unit.sampleNightlyRateUSD}
                            </span>
                            <span className="text-xs text-[#5C5850] ml-1">{t.home.perNight}</span>
                            {unit.isSampleRate && (
                              <span className="block text-[10px] tracking-[0.06em] text-[#A15E45]">
                                {t.home.illustrativeRate}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-6">
                        <Link
                          to={`/properties/${prop.slug}/accommodation/${unit.slug}`}
                          className="editorial-link text-[11px] tracking-[0.18em] uppercase text-[#1C1C1C] hover:text-[#A15E45]"
                        >
                          <span>{t.home.viewDetails}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                        <Link
                          to={`/booking?property=${encodeURIComponent(prop.slug)}&unit=${encodeURIComponent(unit.slug)}`}
                          onClick={() =>
                            setBookingPrefill({
                              propertyId: prop.id,
                              unitId: unit.id,
                            })
                          }
                          className="tap-area text-[11px] tracking-[0.18em] uppercase text-[#20382F] hover:text-[#A15E45] transition-colors"
                        >
                          {t.home.enquireNow}
                        </Link>
                      </div>
                    </div>
                  </EditorialTextReveal>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 07. Facilities & Amenities — Quiet Spa-Menu Ledger */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-20 md:py-36">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
          <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-28">
            <div>
              <p className="text-[11px] tracking-[0.24em] uppercase text-[#A15E45] mb-3">
                {t.home.facilitiesLabel}
              </p>
              <LineReveal className="font-serif text-[clamp(2.4rem,4vw,3.6rem)] leading-[1.06] text-balance">
                {t.home.facilitiesHeading}
              </LineReveal>
            </div>

            <div
              className="flex flex-wrap gap-6 border-b border-[#DED6C6] pb-3"
              role="tablist"
              aria-label="Filter facilities by property"
            >
              <button
                type="button"
                role="tab"
                aria-selected={facFilter === 'all'}
                onClick={() => setFacFilter('all')}
                className={`text-[11px] tracking-[0.18em] uppercase pb-1 border-b cursor-pointer transition-colors ${
                  facFilter === 'all'
                    ? 'text-[#1C1C1C] border-[#20382F]'
                    : 'text-[#5C5850] border-transparent hover:text-[#1C1C1C]'
                }`}
              >
                {t.common.filterAll}
              </button>
              {publishedProperties.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={facFilter === p.id}
                  onClick={() => setFacFilter(p.id)}
                  className={`text-[11px] tracking-[0.18em] uppercase pb-1 border-b cursor-pointer transition-colors ${
                    facFilter === p.id
                      ? 'text-[#1C1C1C] border-[#20382F]'
                      : 'text-[#5C5850] border-transparent hover:text-[#1C1C1C]'
                  }`}
                >
                  {p.slug === 'patan' ? 'Patan' : p.slug === 'nagarjun' ? 'Nagarjun' : p.displayName}
                </button>
              ))}
            </div>

            <figure>
              <RevealMask key={facilitiesPhotoId}>
                <SafeImage
                  src={getMediaItem(facilitiesPhotoId)?.url}
                  alt={getMediaItem(facilitiesPhotoId)?.alt[language] || 'Wellness amenity'}
                  containerClassName="aspect-[4/3] w-full overflow-hidden"
                  className="w-full h-full object-cover"
                />
              </RevealMask>
              <figcaption className="text-xs font-serif italic text-[#5C5850] mt-2.5">
                {getMediaItem(facilitiesPhotoId)?.caption[language]}
              </figcaption>
            </figure>
          </div>

          <EditorialTextReveal
            key={facFilter}
            className="lg:col-span-7 border-t border-[#1C1C1C]/20"
            stagger={0.05}
          >
            {filteredFacilities.map((fac, i) => (
              <div
                key={fac.id}
                data-reveal
                className="py-6 border-b border-[#DED6C6] grid grid-cols-12 gap-4 items-baseline"
              >
                <span className="col-span-2 sm:col-span-1 text-[11px] tabular-nums text-[#B18B55]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="col-span-10 sm:col-span-7">
                  <h3 className="font-serif text-2xl text-[#1C1C1C]">{fac.name[language]}</h3>
                  <p className="text-sm text-[#5C5850] mt-1 leading-relaxed">
                    {fac.description[language]}
                  </p>
                </div>
                <div className="col-span-10 col-start-3 sm:col-span-4 sm:col-start-auto sm:text-right text-[10px] tracking-[0.16em] uppercase text-[#5C5850]">
                  {fac.propertyIds
                    .map((id) => {
                      const p = publishedProperties.find((x) => x.id === id);
                      return p
                        ? p.slug === 'patan'
                          ? 'Patan'
                          : p.slug === 'nagarjun'
                            ? 'Nagarjun'
                            : p.displayName
                        : '';
                    })
                    .filter(Boolean)
                    .join(' / ')}
                </div>
              </div>
            ))}
          </EditorialTextReveal>
        </div>
      </section>

      {/* 08. Visual Journal Horizontal Gallery */}
      <HorizontalGallery />

      {/* 09. Nearby Attractions — Dramatic Charcoal Contrast Chapter */}
      <section className="bg-[#1C1C1C] text-[#F5F0E7] py-20 md:py-36">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12 md:mb-20">
            <div className="lg:col-span-7">
              <p className="text-[11px] tracking-[0.24em] uppercase text-[#C9A978] mb-3">
                {t.home.attractionsLabel}
              </p>
              <LineReveal className="font-serif text-[clamp(2.4rem,4.5vw,3.9rem)] leading-[1.05] text-balance">
                {t.home.attractionsHeading}
              </LineReveal>
            </div>
            <div className="lg:col-span-5 lg:text-right">
              <Link
                to="/nearby-attractions"
                className="editorial-link text-[11px] tracking-[0.2em] uppercase text-[#F5F0E7] hover:text-[#C9A978]"
              >
                <span>{t.home.exploreNearby}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-20">
            {publishedProperties.map((prop) => {
              const propAttractions = data.attractions.filter((a) => a.propertyId === prop.id);
              return (
                <EditorialTextReveal key={prop.id} className="space-y-2">
                  <div data-reveal className="border-b border-[#F5F0E7]/25 pb-4 flex items-baseline justify-between gap-4">
                    <h3 className="font-serif text-3xl text-[#F5F0E7]">{prop.displayName}</h3>
                    <Link
                      to={`/properties/${prop.slug}`}
                      className="tap-area text-[10px] uppercase tracking-[0.2em] text-[#C9A978] hover:underline whitespace-nowrap"
                    >
                      {t.home.discoverPrefix}
                    </Link>
                  </div>
                  <div className="divide-y divide-[#F5F0E7]/12">
                    {propAttractions.map((attr) => (
                      <div
                        key={attr.id}
                        data-reveal
                        className="py-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3"
                      >
                        <div className="pr-4 max-w-md">
                          <h4 className="font-serif text-2xl text-[#F5F0E7]">
                            {attr.name[language]}
                          </h4>
                          <p className="text-sm text-[#F5F0E7]/65 mt-1.5 leading-relaxed">
                            {attr.description[language]}
                          </p>
                        </div>
                        <span className="text-xs text-[#C9A978] whitespace-nowrap shrink-0 tabular-nums">
                          {attr.distanceNote[language]}
                        </span>
                      </div>
                    ))}
                  </div>
                </EditorialTextReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. Location & On-Demand Maps */}
      <section className="bg-[#FAF7F2] border-b border-[#DED6C6] py-20 md:py-36">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="mb-10 md:mb-14">
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#A15E45] mb-3">
              {t.home.locationsLabel}
            </p>
            <LineReveal className="font-serif text-[clamp(2.4rem,4.5vw,3.75rem)] leading-[1.06] text-[#1C1C1C]">
              {t.home.locationsHeading}
            </LineReveal>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {publishedProperties.map((prop) => (
              <EditorialTextReveal key={prop.id} className="space-y-4">
                <div className="flex items-baseline justify-between gap-4 border-b border-[#DED6C6] pb-3">
                  <h3 className="font-serif text-2xl text-[#1C1C1C]">{prop.displayName}</h3>
                  <span className="text-xs text-[#5C5850] text-right">
                    {prop.locationShort[language]}
                  </span>
                </div>
                <MapSection
                  propertyName={prop.displayName}
                  mapConfig={prop.mapConfig}
                  language={language}
                  accentClass={prop.theme === 'heritage' ? 'bg-[#A15E45]' : 'bg-[#20382F]'}
                  labels={{
                    loadMap: t.property.loadMap,
                    viewOnMap: t.home.viewOnMap,
                    getDirections: t.home.getDirections,
                    mapDemoNotice: t.property.mapDemoNotice,
                  }}
                />
              </EditorialTextReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Guest Voices — Quiet Editorial Pull Quote */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-20 md:py-36">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <p className="text-[11px] tracking-[0.24em] uppercase text-[#A15E45]">
            {t.home.reviewsLabel}
          </p>

          {currentReview && (
            <>
              <div
                role="group"
                aria-roledescription="carousel"
                aria-label={t.home.reviewsLabel}
                className="border-t border-b border-[#DED6C6] py-12 md:py-16 grid overflow-hidden"
              >
                {/* Invisible copies reserve the tallest quote so the controls never move */}
                {approvedReviews.map((r) => (
                  <ReviewQuote key={r.id} review={r} language={language} hidden />
                ))}
                <AnimatePresence mode="wait" initial={false} custom={reviewDir}>
                  <motion.div
                    key={currentReview.id}
                    custom={reviewDir}
                    variants={reviewSlide}
                    initial="enter"
                    animate="center"
                    exit="leave"
                    drag={approvedReviews.length > 1 ? 'x' : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.35}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -56 || info.velocity.x < -450) stepReview(1);
                      else if (info.offset.x > 56 || info.velocity.x > 450) stepReview(-1);
                    }}
                    aria-live="polite"
                    className="[grid-area:1/1] self-center touch-pan-y cursor-grab active:cursor-grabbing"
                  >
                    <ReviewQuote review={currentReview} language={language} />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-[#5C5850]/80 text-left max-w-lg">
                  {t.home.reviewsDemoBanner}
                </p>

                {approvedReviews.length > 1 && (
                  <div className="flex items-center gap-5 shrink-0">
                    <button
                      type="button"
                      aria-label={t.common.previous}
                      onClick={() => stepReview(-1)}
                      className="text-[#1C1C1C]/70 hover:text-[#1C1C1C] cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
                    >
                      <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
                    </button>
                    <span className="text-xs tabular-nums text-[#5C5850]">
                      {String(safeReviewIdx + 1).padStart(2, '0')} / {String(approvedReviews.length).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      aria-label={t.common.next}
                      onClick={() => stepReview(1)}
                      className="text-[#1C1C1C]/70 hover:text-[#1C1C1C] cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
                    >
                      <ArrowRight className="w-4 h-4 stroke-[1.5]" />
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>

      {/* 12. Travel Guide — Editorial 3-Tier Salience Hierarchy */}
      <section className="bg-[#FAF7F2] border-t border-[#DED6C6] py-20 md:py-36">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#DED6C6] pb-6 mb-10 md:mb-14">
            <div>
              <p className="text-[11px] tracking-[0.24em] uppercase text-[#A15E45] mb-3">
                {t.home.guideLabel}
              </p>
              <LineReveal className="font-serif text-[clamp(2.4rem,4.5vw,3.75rem)] leading-[1.05] text-[#1C1C1C]">
                {t.home.guideHeading}
              </LineReveal>
            </div>
            <Link
              to="/travel-guide"
              className="editorial-link text-[11px] tracking-[0.2em] uppercase text-[#20382F] hover:text-[#A15E45] whitespace-nowrap"
            >
              <span>{t.home.viewAllGuides}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {leadArticle && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              {/* Lead Feature */}
              <article className="lg:col-span-7 group space-y-5">
                <Link
                  to={`/travel-guide/${leadArticle.slug}`}
                  className="block aspect-[16/10] overflow-hidden editorial-image-zoom"
                >
                  <RevealMask className="h-full">
                    <SafeImage
                      src={getMediaItem(leadArticle.coverImageId)?.url}
                      alt={leadArticle.title[language]}
                      containerClassName="w-full h-full"
                      className="w-full h-full object-cover"
                    />
                  </RevealMask>
                </Link>
                <EditorialTextReveal className="space-y-5">
                  <p className="text-[11px] tracking-[0.16em] uppercase text-[#5C5850]">
                    {leadArticle.category[language]} · {leadArticle.readMinutes} min read
                  </p>
                  <h3 className="font-serif text-3xl md:text-4xl text-[#1C1C1C] group-hover:text-[#A15E45] transition-colors leading-[1.12]">
                    <Link to={`/travel-guide/${leadArticle.slug}`}>{leadArticle.title[language]}</Link>
                  </h3>
                  <p className="text-sm md:text-[15px] text-[#5C5850] leading-[1.7] max-w-xl">
                    {leadArticle.excerpt[language]}
                  </p>
                  <Link
                    to={`/travel-guide/${leadArticle.slug}`}
                    className="editorial-link text-[11px] tracking-[0.18em] uppercase text-[#20382F] hover:text-[#A15E45]"
                  >
                    <span>{t.home.readGuide}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </EditorialTextReveal>
              </article>

              {/* Stacked Secondary Editorial Stories */}
              <div className="lg:col-span-5 divide-y divide-[#DED6C6] border-t lg:border-t-0 lg:border-l border-[#DED6C6] lg:pl-12">
                {secondaryArticles.map((art) => (
                  <article key={art.id} className="py-8 first:pt-0 group space-y-4">
                    <Link
                      to={`/travel-guide/${art.slug}`}
                      className="block aspect-[16/9] overflow-hidden editorial-image-zoom"
                    >
                      <RevealMask className="h-full">
                        <SafeImage
                          src={getMediaItem(art.coverImageId)?.url}
                          alt={art.title[language]}
                          containerClassName="w-full h-full"
                          className="w-full h-full object-cover"
                        />
                      </RevealMask>
                    </Link>
                    <EditorialTextReveal className="space-y-4">
                      <p className="text-[10px] tracking-[0.18em] uppercase text-[#5C5850]">
                        {art.category[language]} · {art.readMinutes} min read
                      </p>
                      <h3 className="font-serif text-2xl text-[#1C1C1C] group-hover:text-[#A15E45] transition-colors leading-snug">
                        <Link to={`/travel-guide/${art.slug}`}>{art.title[language]}</Link>
                      </h3>
                      <p className="text-sm text-[#5C5850] leading-relaxed line-clamp-2">
                        {art.excerpt[language]}
                      </p>
                    </EditorialTextReveal>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 13. Final Architectural Booking Call-to-Action (Asymmetric) */}
      <section className="relative py-20 md:py-40 overflow-hidden bg-[#20382F] text-[#F5F0E7]">
        <div className="absolute inset-0">
          <ScrollZoom>
            <SafeImage
              src={getMediaItem('media-hero-nepal')?.url}
              alt="Evening ambiance in Kathmandu Valley"
              containerClassName="w-full h-full"
              className="w-full h-full object-cover opacity-30"
            />
          </ScrollZoom>
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(21,38,32,0.92) 0%, rgba(21,38,32,0.68) 60%, rgba(21,38,32,0.82) 100%)',
            }}
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8 space-y-5">
            <p className="text-[11px] tracking-[0.26em] uppercase text-[#C9A978]">
              {t.home.finalCtaLabel}
            </p>
            <LineReveal className="font-serif text-[clamp(2.8rem,5.8vw,5.25rem)] leading-[1.02] text-balance">
              {t.home.finalCtaHeading}
            </LineReveal>
          </div>

          <EditorialTextReveal className="lg:col-span-4 space-y-7 pb-1">
            <p data-reveal className="text-sm md:text-[15px] text-[#F5F0E7]/80 leading-[1.75]">
              {t.home.finalCtaBody}
            </p>
            <div data-reveal className="flex flex-wrap items-center gap-x-7 gap-y-4">
              <SubtleHoverLift>
                <Link
                  to="/booking"
                  onClick={() => trackEvent('book_now_click', { location: 'final_cta' })}
                  className="inline-block bg-[#F5F0E7] text-[#152620] hover:bg-[#B18B55] hover:text-[#152620] transition-colors px-8 py-4 text-[11px] tracking-[0.2em] uppercase whitespace-nowrap"
                >
                  {t.nav.bookNow}
                </Link>
              </SubtleHoverLift>
              <Link
                to="/contact"
                className="editorial-link text-[11px] tracking-[0.2em] uppercase text-[#F5F0E7] hover:text-[#C9A978] whitespace-nowrap"
              >
                <span>{t.home.contactUs}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </EditorialTextReveal>
        </div>
      </section>
    </div>
  );
};
