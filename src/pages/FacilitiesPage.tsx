import React, { useEffect, useState } from 'react';
import { useRanas } from '../context/RanasContext';
import { SafeImage } from '../components/common/SafeImage';
import { EditorialTextReveal, RevealMask } from '../components/motion/MotionPrimitives';
import { applySeoMeta } from '../services/seo';

export const FacilitiesPage: React.FC = () => {
  const { data, publishedProperties, language, t, getMediaItem } = useRanas();
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    applySeoMeta({
      title: `Facilities & Amenities | ${data.settings.brandName}`,
      description: 'Confirmed facilities at Nagarjun Stay – Kathmandu and heritage amenities at Ranas Stay – Patan.',
      canonicalBaseUrl: data.settings.seo.canonicalBaseUrl,
      path: '/facilities',
    });
  }, [data.settings]);

  const list =
    filter === 'all'
      ? data.facilities
      : data.facilities.filter((f) => f.propertyIds.includes(filter));

  return (
    <div className="pt-28 md:pt-36 pb-24 bg-[#F5F0E7] text-[#1C1C1C]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-10">
        <EditorialTextReveal className="max-w-2xl mb-12">
          <p data-reveal className="text-xs tracking-[0.22em] uppercase text-[#A15E45] mb-3">
            {t.home.facilitiesLabel}
          </p>
          <h1 data-reveal className="font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.06]">
            {t.home.facilitiesHeading}
          </h1>
        </EditorialTextReveal>

        <div
          className="flex flex-nowrap md:flex-wrap gap-6 border-b border-[#DED6C6] pb-3 mb-12 overflow-x-auto no-scrollbar"
          role="tablist"
          aria-label="Filter facilities by property"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            onClick={() => setFilter('all')}
            className={`text-[11px] tracking-[0.18em] uppercase pb-1.5 border-b cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              filter === 'all' ? 'text-[#1C1C1C] border-[#20382F]' : 'text-[#5C5850] border-transparent hover:text-[#1C1C1C]'
            }`}
          >
            {t.common.filterAll}
          </button>
          {publishedProperties.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={filter === p.id}
              onClick={() => setFilter(p.id)}
              className={`text-[11px] tracking-[0.18em] uppercase pb-1.5 border-b cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                filter === p.id ? 'text-[#1C1C1C] border-[#20382F]' : 'text-[#5C5850] border-transparent hover:text-[#1C1C1C]'
              }`}
            >
              {p.displayName}
            </button>
          ))}
        </div>

        <EditorialTextReveal
          key={filter}
          stagger={0.05}
          className="grid grid-cols-1 md:grid-cols-2 border-t border-[#1C1C1C]/20 mb-14 md:mb-24"
        >
          {list.map((fac, idx) => (
            <div key={fac.id} data-reveal className="py-6 md:py-8 md:pr-12 border-b border-[#DED6C6] flex items-baseline gap-6">
              <span className="text-[11px] tabular-nums text-[#B18B55] shrink-0">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <div className="space-y-2">
                <h2 className="font-serif text-2xl md:text-3xl text-[#1C1C1C]">{fac.name[language]}</h2>
                <p className="text-sm text-[#5C5850] leading-relaxed">{fac.description[language]}</p>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#A15E45] pt-1">
                  {fac.propertyIds
                    .map((id) => publishedProperties.find((p) => p.id === id)?.displayName)
                    .filter(Boolean)
                    .join(' / ')}
                </p>
              </div>
            </div>
          ))}
        </EditorialTextReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {['media-nagarjun-kitchen', 'media-nagarjun-sauna', 'media-patan-suite'].map((id) => {
            const media = getMediaItem(id);
            return (
              <div key={id}>
                <RevealMask>
                  <SafeImage
                    src={media?.url}
                    alt={media?.alt[language] || 'Facility feature'}
                    containerClassName="aspect-[4/3] overflow-hidden"
                    className="w-full h-full object-cover"
                  />
                </RevealMask>
                <p className="font-serif text-xl mt-3">{media?.title[language]}</p>
                <p className="text-xs text-[#5C5850] mt-1">{media?.caption[language]}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
