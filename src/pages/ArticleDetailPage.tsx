import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useRanas } from '../context/RanasContext';
import { SafeImage } from '../components/common/SafeImage';
import { EditorialTextReveal, RevealMask } from '../components/motion/MotionPrimitives';
import { applySeoMeta } from '../services/seo';

export const ArticleDetailPage: React.FC = () => {
  const { articleSlug } = useParams<{ articleSlug: string }>();
  const { data, publishedProperties, language, t, getMediaItem } = useRanas();

  const article = data.articles.find((a) => a.slug === articleSlug && a.published);

  useEffect(() => {
    if (article) {
      applySeoMeta({
        title: article.seoTitle || `${article.title.en} | ${data.settings.brandName}`,
        description: article.seoDescription || article.excerpt.en,
        canonicalBaseUrl: data.settings.seo.canonicalBaseUrl,
        path: `/travel-guide/${article.slug}`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: article.title.en,
          description: article.excerpt.en,
          author: { '@type': 'Organization', name: article.author },
        },
      });
    }
  }, [article, data.settings]);

  if (!article) {
    return (
      <div className="pt-36 pb-24 max-w-xl mx-auto px-6 text-center space-y-4">
        <h1 className="font-serif text-4xl">Article Not Found</h1>
        <Link to="/travel-guide" className="underline text-sm text-[#20382F]">
          {t.home.viewAllGuides}
        </Link>
      </div>
    );
  }

  const img = getMediaItem(article.coverImageId);
  const relatedProp = publishedProperties.find((p) => p.id === article.relatedPropertyId);

  return (
    <article className="pt-28 md:pt-36 pb-24 bg-[#F5F0E7] text-[#1C1C1C]">
      <div className="max-w-3xl mx-auto px-6">
        <Link
          to="/travel-guide"
          className="inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-[#5C5850] hover:text-[#20382F] min-h-[44px] mb-4 md:mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.home.viewAllGuides}</span>
        </Link>

        <p className="text-xs tracking-[0.16em] uppercase text-[#A15E45] mb-3">
          {article.category[language]} · {article.publishedDate} · {article.readMinutes} min read
        </p>

        <h1 className="font-serif text-4xl md:text-6xl leading-[1.08] mb-6">
          {article.title[language]}
        </h1>

        <p className="text-lg text-[#5C5850] leading-relaxed mb-10">
          {article.excerpt[language]}
        </p>

        <figure className="mb-12">
          <RevealMask>
            <SafeImage
              src={img?.url}
              alt={img?.alt[language] || article.title[language]}
              loading="eager"
              containerClassName="aspect-[16/10] overflow-hidden"
              className="w-full h-full object-cover"
            />
          </RevealMask>
          {img && (
            <figcaption className="text-xs font-serif italic text-[#5C5850] mt-2">
              {img.caption[language]}
            </figcaption>
          )}
        </figure>

        <EditorialTextReveal className="space-y-6 text-base md:text-lg leading-[1.8] text-[#1C1C1C]/90">
          {article.content.map((para, i) => (
            <p key={i} data-reveal>
              {para[language]}
            </p>
          ))}
        </EditorialTextReveal>

        {relatedProp && (
          <div className="mt-16 pt-8 border-t border-[#DED6C6] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.16em] uppercase text-[#5C5850]">Related Stay</p>
              <p className="font-serif text-2xl mt-1">{relatedProp.displayName}</p>
            </div>
            <Link
              to={`/properties/${relatedProp.slug}`}
              className="self-start sm:self-auto bg-[#20382F] text-[#F5F0E7] px-6 py-3 text-xs tracking-[0.16em] uppercase hover:bg-[#A15E45] transition-colors whitespace-nowrap"
            >
              {t.home.discoverPrefix}
            </Link>
          </div>
        )}
      </div>
    </article>
  );
};
