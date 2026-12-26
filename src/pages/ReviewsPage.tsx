import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Info, Star } from 'lucide-react';
import { useRanas } from '../context/RanasContext';
import { EditorialTextReveal } from '../components/motion/MotionPrimitives';
import { applySeoMeta } from '../services/seo';

export const ReviewsPage: React.FC = () => {
  const { data, publishedProperties, language, t } = useRanas();

  useEffect(() => {
    applySeoMeta({
      title: `Guest Reviews | ${data.settings.brandName}`,
      description: 'Guest feedback layout prepared for verified reviews of Ranas Stay – Patan and Nagarjun Stay – Kathmandu.',
      canonicalBaseUrl: data.settings.seo.canonicalBaseUrl,
      path: '/reviews',
    });
  }, [data.settings]);

  const reviews = data.reviews.filter((r) => r.approved);

  return (
    <div className="pt-28 md:pt-36 pb-24 bg-[#F5F0E7] text-[#1C1C1C]">
      <div className="max-w-[1100px] mx-auto px-6 md:px-10 space-y-12">
        <div>
          <p className="text-xs tracking-[0.22em] uppercase text-[#A15E45] mb-3">
            {t.home.reviewsLabel}
          </p>
          <h1 className="font-serif text-5xl md:text-6xl leading-[1.06]">
            {t.home.reviewsHeading}
          </h1>
        </div>

        <div className="border border-[#DED6C6] bg-[#FAF7F2] p-5 flex items-start gap-3 text-sm text-[#5C5850]">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#A15E45]" aria-hidden="true" />
          <p>
            {t.home.reviewsDemoBanner} Manage or add verified reviews inside{' '}
            <Link to="/admin" className="underline text-[#20382F]">Demo Admin</Link>.
          </p>
        </div>

        <EditorialTextReveal className="divide-y divide-[#DED6C6] border-t border-b border-[#DED6C6]">
          {reviews.map((rev) => {
            const prop = publishedProperties.find((p) => p.id === rev.propertyId);
            return (
              <article key={rev.id} data-reveal className="py-8 md:py-10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1 text-[#B18B55]" aria-label={`Rating ${rev.rating} out of 5`}>
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="text-xs tracking-[0.12em] uppercase text-[#5C5850]">
                    {prop?.displayName || 'RANAS STAY'} · {rev.source} · {rev.date}
                    {rev.isSampleLayout && (
                      <span className="ml-2 text-[#A15E45]">· Sample Layout Slot</span>
                    )}
                  </p>
                </div>
                <blockquote className="font-serif italic text-2xl md:text-3xl leading-snug text-[#20382F]">
                  “{rev.reviewText[language]}”
                </blockquote>
                <p className="text-xs uppercase tracking-[0.14em] text-[#5C5850]">
                  {rev.guestName} · {rev.country}
                </p>
              </article>
            );
          })}
        </EditorialTextReveal>
      </div>
    </div>
  );
};
