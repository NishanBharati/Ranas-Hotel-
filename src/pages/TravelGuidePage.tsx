import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useRanas } from '../context/RanasContext';
import { SafeImage } from '../components/common/SafeImage';
import { EditorialTextReveal, RevealMask } from '../components/motion/MotionPrimitives';
import { applySeoMeta } from '../services/seo';

export const TravelGuidePage: React.FC = () => {
  const { data, language, t, getMediaItem } = useRanas();

  useEffect(() => {
    applySeoMeta({
      title: `Travel Guide | ${data.settings.brandName}`,
      description: 'Editorial travel guides covering historic Patan, Newari culture, Swayambhunath, and family stays in Kathmandu.',
      canonicalBaseUrl: data.settings.seo.canonicalBaseUrl,
      path: '/travel-guide',
    });
  }, [data.settings]);

  const articles = data.articles.filter((a) => a.published);

  return (
    <div className="pt-28 md:pt-36 pb-24 bg-[#F5F0E7] text-[#1C1C1C]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-10">
        <EditorialTextReveal className="max-w-2xl mb-10 md:mb-16">
          <p data-reveal className="text-xs tracking-[0.22em] uppercase text-[#A15E45] mb-3">
            {t.home.guideLabel}
          </p>
          <h1 data-reveal className="font-serif text-5xl md:text-6xl leading-[1.06]">
            {t.home.guideHeading}
          </h1>
        </EditorialTextReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
          {articles.map((art) => {
            const img = getMediaItem(art.coverImageId);
            return (
              <article key={art.id} className="group flex flex-col justify-between border-b border-[#DED6C6] pb-8">
                <div>
                  <Link
                    to={`/travel-guide/${art.slug}`}
                    className="block aspect-[4/3] overflow-hidden editorial-image-zoom mb-5"
                  >
                    <RevealMask className="h-full">
                      <SafeImage
                        src={img?.url}
                        alt={img?.alt[language] || art.title[language]}
                        containerClassName="w-full h-full"
                        className="w-full h-full object-cover"
                      />
                    </RevealMask>
                  </Link>
                  <EditorialTextReveal>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#5C5850] mb-2">
                      {art.category[language]} · {art.publishedDate} · {art.readMinutes} min read
                    </p>
                    <h2 className="font-serif text-3xl leading-snug group-hover:text-[#A15E45] transition-colors">
                      <Link to={`/travel-guide/${art.slug}`}>{art.title[language]}</Link>
                    </h2>
                    <p className="text-sm text-[#5C5850] mt-3 leading-relaxed">
                      {art.excerpt[language]}
                    </p>
                  </EditorialTextReveal>
                </div>
                <Link
                  to={`/travel-guide/${art.slug}`}
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-xs tracking-[0.14em] uppercase text-[#20382F] mt-3 hover:text-[#A15E45]"
                >
                  <span>{t.home.readGuide}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
