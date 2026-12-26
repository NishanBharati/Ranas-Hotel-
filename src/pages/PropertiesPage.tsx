import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { useRanas } from '../context/RanasContext';
import { SafeImage } from '../components/common/SafeImage';
import { EditorialTextReveal, RevealMask } from '../components/motion/MotionPrimitives';
import { applySeoMeta } from '../services/seo';

export const PropertiesPage: React.FC = () => {
  const { publishedProperties, data, language, t, getMediaItem } = useRanas();

  useEffect(() => {
    applySeoMeta({
      title: `Our Properties | ${data.settings.brandName}`,
      description: 'Explore heritage accommodation in Patan and modern 2BHK serviced apartments in Nagarjun, Kathmandu.',
      canonicalBaseUrl: data.settings.seo.canonicalBaseUrl,
      path: '/properties',
    });
  }, [data.settings]);

  return (
    <div className="pt-28 md:pt-36 pb-24 bg-[#F5F0E7]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-10">
        <EditorialTextReveal className="max-w-2xl mb-10 md:mb-16">
          <p data-reveal className="text-xs tracking-[0.22em] uppercase text-[#A15E45] mb-3">
            {t.nav.properties}
          </p>
          <h1 data-reveal className="font-serif text-5xl md:text-6xl leading-[1.06]">
            {t.home.introHeading1}{' '}
            <span className="italic text-[#20382F]">{t.home.introHeading2}</span>
          </h1>
          <p data-reveal className="text-base text-[#5C5850] mt-5 leading-relaxed">
            {t.home.introBody}
          </p>
        </EditorialTextReveal>

        <div className="space-y-14 md:space-y-24">
          {publishedProperties.map((prop, idx) => {
            const media = getMediaItem(prop.cardImageId);
            const unitCount = data.units.filter(
              (u) => u.propertyId === prop.id && u.status === 'published'
            ).length;
            const isHeritage = prop.theme === 'heritage';

            return (
              <article
                key={prop.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center border-t border-[#DED6C6] pt-8 md:pt-12"
              >
                <div className={`lg:col-span-7 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <Link
                    to={`/properties/${prop.slug}`}
                    className="block aspect-[4/3] overflow-hidden editorial-image-zoom"
                  >
                    <RevealMask className="h-full">
                      <SafeImage
                        src={media?.url}
                        alt={media?.alt[language] || prop.displayName}
                        containerClassName="w-full h-full"
                        className="w-full h-full object-cover"
                      />
                    </RevealMask>
                  </Link>
                </div>

                <EditorialTextReveal className={`lg:col-span-5 space-y-5 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                  <div data-reveal className="text-xs tracking-[0.2em] uppercase tabular-nums text-[#5C5850]">
                    <span className={isHeritage ? 'text-[#A15E45]' : 'text-[#20382F]'}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="mx-2">·</span>
                    <span>{prop.conceptLabel[language]}</span>
                    <span className="mx-2">·</span>
                    <span>{unitCount} listings</span>
                  </div>

                  <h2 data-reveal className="font-serif text-4xl md:text-5xl text-[#1C1C1C]">
                    {prop.displayName}
                  </h2>

                  {prop.formerName && (
                    <p data-reveal className="text-xs uppercase tracking-[0.14em] text-[#A15E45]">
                      {t.property.formerName}: {prop.formerName}
                    </p>
                  )}

                  <p data-reveal className="text-sm text-[#5C5850] leading-relaxed">
                    {prop.overview[language]}
                  </p>

                  <p data-reveal className="inline-flex items-start gap-2 text-xs text-[#5C5850]">
                    <MapPin className="w-4 h-4 shrink-0 text-[#A15E45]" aria-hidden="true" />
                    <span>{prop.locationShort[language]}</span>
                  </p>

                  <div data-reveal className="pt-4 flex flex-wrap items-center gap-6">
                    <Link
                      to={`/properties/${prop.slug}`}
                      className={`inline-flex items-center gap-2 px-7 py-3.5 text-xs tracking-[0.16em] uppercase text-[#F5F0E7] transition-colors ${
                        isHeritage ? 'bg-[#A15E45] hover:bg-[#7D4632]' : 'bg-[#20382F] hover:bg-[#152620]'
                      }`}
                    >
                      <span>{t.home.viewDetails}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/booking?property=${encodeURIComponent(prop.slug)}`}
                      className="editorial-link text-xs tracking-[0.16em] uppercase text-[#20382F] hover:text-[#A15E45]"
                    >
                      <span>{t.home.enquireNow}</span>
                    </Link>
                  </div>
                </EditorialTextReveal>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
