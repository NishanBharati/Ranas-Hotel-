import React, { useEffect, useMemo, useState } from 'react';
import { Maximize2, Play } from 'lucide-react';
import { useRanas } from '../context/RanasContext';
import type { MediaCategory } from '../types/hospitality';
import { SafeImage } from '../components/common/SafeImage';
import { EditorialTextReveal, RevealMask } from '../components/motion/MotionPrimitives';
import { Lightbox } from '../components/common/Lightbox';
import { applySeoMeta } from '../services/seo';

const CATS: { id: MediaCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'patan', label: 'Patan' },
  { id: 'nagarjun', label: 'Nagarjun' },
  { id: 'bedrooms', label: 'Bedrooms' },
  { id: 'living', label: 'Living Spaces' },
  { id: 'facilities', label: 'Facilities' },
  { id: 'exterior', label: 'Exterior' },
  { id: 'videos', label: 'Videos' },
];

export const GalleryPage: React.FC = () => {
  const { data, language, t } = useRanas();
  const [cat, setCat] = useState<MediaCategory>('all');
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  useEffect(() => {
    applySeoMeta({
      title: `Gallery | ${data.settings.brandName}`,
      description: 'Concept visual journal for Ranas Stay – Patan and Nagarjun Stay – Kathmandu.',
      canonicalBaseUrl: data.settings.seo.canonicalBaseUrl,
      path: '/gallery',
    });
  }, [data.settings]);

  const items = useMemo(() => {
    const sorted = [...data.media].sort((a, b) => a.order - b.order);
    if (cat === 'all') return sorted;
    if (cat === 'videos') return sorted.filter((m) => m.type === 'video' || m.categories.includes('videos'));
    return sorted.filter((m) => m.categories.includes(cat));
  }, [data.media, cat]);

  return (
    <div className="pt-28 md:pt-36 pb-24 bg-[#F5F0E7] text-[#1C1C1C]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-10">
        <EditorialTextReveal className="max-w-2xl mb-10">
          <p data-reveal className="text-xs tracking-[0.22em] uppercase text-[#A15E45] mb-3">
            {t.home.galleryLabel}
          </p>
          <h1 data-reveal className="font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.06]">
            {t.home.galleryHeading}
          </h1>
          <p data-reveal className="text-sm text-[#5C5850] mt-3">{t.home.galleryConceptNote}</p>
        </EditorialTextReveal>

        <div className="flex flex-nowrap md:flex-wrap gap-x-6 gap-y-2 border-b border-[#DED6C6] pb-3 mb-12 overflow-x-auto no-scrollbar" role="tablist">
          {CATS.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={cat === c.id}
              onClick={() => setCat(c.id)}
              className={`text-[11px] tracking-[0.18em] uppercase pb-1.5 border-b cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                cat === c.id ? 'text-[#1C1C1C] border-[#20382F]' : 'text-[#5C5850] border-transparent hover:text-[#1C1C1C]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {items.length > 0 ? (
          <div
            key={cat}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 md:gap-x-10 gap-y-10 md:gap-y-14"
          >
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className="group text-left cursor-pointer"
              >
                <div className="relative aspect-[4/3] overflow-hidden editorial-image-zoom bg-[#20382F]/10">
                  <RevealMask className="h-full" delay={(idx % 3) * 0.08}>
                    <SafeImage
                      src={item.type === 'video' ? item.posterUrl : item.url}
                      alt={item.alt[language]}
                      containerClassName="w-full h-full"
                      className="w-full h-full object-cover"
                    />
                  </RevealMask>
                  <span className="absolute bottom-3 right-3 w-9 h-9 bg-[#152620]/80 text-[#F5F0E7] flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-coarse:opacity-100 transition-opacity">
                    {item.type === 'video' ? <Play className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </span>
                </div>
                <div className="mt-3.5">
                  <span className="font-serif italic text-xs text-[#A15E45] mr-2">
                    Fig. {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h2 className="inline font-serif text-xl group-hover:text-[#A15E45] transition-colors">
                    {item.title[language]}
                  </h2>
                  <p className="text-xs text-[#5C5850] mt-1">{item.caption[language]}</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="border border-[#DED6C6] bg-[#FAF7F2] p-12 text-center text-sm text-[#5C5850]">
            {cat === 'videos'
              ? 'No videos uploaded yet. Add video URLs and poster images via Demo Admin -> Media Gallery.'
              : t.common.noResults}
          </div>
        )}
      </div>

      <Lightbox
        items={items}
        activeIndex={activeIdx}
        language={language}
        onClose={() => setActiveIdx(null)}
        onChangeIndex={setActiveIdx}
        conceptLabel={t.common.conceptImageLabel}
      />
    </div>
  );
};
