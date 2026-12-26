import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useRanas } from '../context/RanasContext';
import { SafeImage } from '../components/common/SafeImage';
import { EditorialTextReveal, RevealMask } from '../components/motion/MotionPrimitives';
import { applySeoMeta } from '../services/seo';

export const AttractionsPage: React.FC = () => {
  const { data, publishedProperties, language, t, getMediaItem } = useRanas();

  useEffect(() => {
    applySeoMeta({
      title: `Nearby Attractions | ${data.settings.brandName}`,
      description: 'Discover Patan Durbar Square, Golden Temple, Swayambhunath, White Gumba, and Sitapaila near Ranas Stay.',
      canonicalBaseUrl: data.settings.seo.canonicalBaseUrl,
      path: '/nearby-attractions',
    });
  }, [data.settings]);

  return (
    <div className="pt-28 md:pt-36 pb-24 bg-[#F5F0E7] text-[#1C1C1C]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 space-y-14 md:space-y-20">
        <EditorialTextReveal className="max-w-2xl">
          <p data-reveal className="text-xs tracking-[0.22em] uppercase text-[#A15E45] mb-3">
            {t.home.attractionsLabel}
          </p>
          <h1 data-reveal className="font-serif text-5xl md:text-6xl leading-[1.06]">
            {t.home.attractionsHeading}
          </h1>
          <p data-reveal className="text-sm text-[#5C5850] mt-4">
            Distances noted for Nagarjun landmarks are approximate distances supplied by the property owner. Exact walking or drive times are intentionally omitted.
          </p>
        </EditorialTextReveal>

        {publishedProperties.map((prop) => {
          const items = data.attractions.filter((a) => a.propertyId === prop.id);
          return (
            <section key={prop.id} className="space-y-8 border-t border-[#DED6C6] pt-12">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#5C5850]">
                    {prop.locationShort[language]}
                  </p>
                  <h2 className="font-serif text-4xl mt-1">{prop.displayName}</h2>
                </div>
                <Link
                  to={`/properties/${prop.slug}`}
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-xs tracking-[0.14em] uppercase text-[#20382F] hover:text-[#A15E45]"
                >
                  <span>{t.home.discoverPrefix}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {items.map((attr) => {
                  const media = getMediaItem(attr.imageId);
                  return (
                    <article key={attr.id} className="border-b border-[#DED6C6] pb-6 space-y-3">
                      <RevealMask>
                        <SafeImage
                          src={media?.url}
                          alt={attr.name[language]}
                          containerClassName="aspect-[4/3] overflow-hidden"
                          className="w-full h-full object-cover"
                        />
                      </RevealMask>
                      <EditorialTextReveal className="space-y-3">
                        <p className="text-[11px] uppercase tracking-[0.12em] text-[#A15E45]">
                          {attr.category[language]} · {attr.distanceNote[language]}
                        </p>
                        <h3 className="font-serif text-2xl">{attr.name[language]}</h3>
                        <p className="text-sm text-[#5C5850] leading-relaxed">
                          {attr.description[language]}
                        </p>
                      </EditorialTextReveal>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
