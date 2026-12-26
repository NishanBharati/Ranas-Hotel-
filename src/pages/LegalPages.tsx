import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useRanas } from '../context/RanasContext';
import { applySeoMeta } from '../services/seo';

export const PrivacyPolicyPage: React.FC = () => {
  const { data, language, t } = useRanas();

  useEffect(() => {
    applySeoMeta({
      title: `${t.footer.privacy} | ${data.settings.brandName}`,
      description: data.settings.policies.privacySummary.en,
      canonicalBaseUrl: data.settings.seo.canonicalBaseUrl,
      path: '/privacy-policy',
    });
  }, [data.settings, t.footer.privacy]);

  return (
    <div className="pt-28 md:pt-36 pb-24 bg-[#F5F0E7] text-[#1C1C1C]">
      <div className="max-w-3xl mx-auto px-6 space-y-6">
        <p className="text-xs tracking-[0.22em] uppercase text-[#A15E45]">Legal</p>
        <h1 className="font-serif text-4xl sm:text-5xl">{t.footer.privacy}</h1>
        <p className="text-sm text-[#5C5850] leading-relaxed">
          {data.settings.policies.privacySummary[language]}
        </p>
        <p className="text-sm text-[#5C5850] leading-relaxed">
          Before launching to production with live guest enquiries, replace this demonstration summary with your legal privacy policy covering data collection, retention, third-party booking platforms, analytics consent, and guest contact rights.
        </p>
        <Link to="/" className="inline-block text-xs uppercase tracking-[0.14em] underline text-[#20382F] pt-4">
          {t.common.backToHome}
        </Link>
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  const { data, language, t } = useRanas();

  useEffect(() => {
    applySeoMeta({
      title: `${t.footer.terms} | ${data.settings.brandName}`,
      description: 'Demonstration terms, house policies, and booking enquiry disclaimer for RANAS STAY.',
      canonicalBaseUrl: data.settings.seo.canonicalBaseUrl,
      path: '/terms',
    });
  }, [data.settings, t.footer.terms]);

  return (
    <div className="pt-28 md:pt-36 pb-24 bg-[#F5F0E7] text-[#1C1C1C]">
      <div className="max-w-3xl mx-auto px-6 space-y-6">
        <p className="text-xs tracking-[0.22em] uppercase text-[#A15E45]">Legal</p>
        <h1 className="font-serif text-4xl sm:text-5xl">{t.footer.terms}</h1>
        <div className="space-y-4 text-sm text-[#5C5850] leading-relaxed border-t border-[#DED6C6] pt-6">
          <h2 className="font-serif text-2xl text-[#1C1C1C]">Check-in &amp; Check-out</h2>
          <p>{data.settings.policies.checkInOutNote[language]}</p>
          <h2 className="font-serif text-2xl text-[#1C1C1C]">Cancellations</h2>
          <p>{data.settings.policies.cancellationNote[language]}</p>
          <h2 className="font-serif text-2xl text-[#1C1C1C]">Demonstration Disclaimer</h2>
          <p>
            Sample accommodation prices, concept images, and local enquiry records presented in this preview do not constitute a binding reservation or commercial offer.
          </p>
        </div>
        <Link to="/" className="inline-block text-xs uppercase tracking-[0.14em] underline text-[#20382F] pt-4">
          {t.common.backToHome}
        </Link>
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  const { data, t } = useRanas();

  useEffect(() => {
    applySeoMeta({
      title: `Page Not Found | ${data.settings.brandName}`,
      description: 'The requested page could not be found.',
      robots: 'noindex, nofollow',
    });
  }, [data.settings.brandName]);

  return (
    <div className="pt-36 pb-28 bg-[#F5F0E7] text-[#1C1C1C] min-h-[65svh] flex items-center">
      <div className="max-w-2xl mx-auto px-6 text-center space-y-6">
        <p className="text-[11px] tracking-[0.26em] uppercase text-[#A15E45] tabular-nums">404</p>
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.06]">
          Page Not Found
        </h1>
        <p className="text-sm sm:text-base text-[#5C5850] leading-relaxed">
          The page you are looking for may have moved or been unpublished.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/"
            className="bg-[#20382F] text-[#F5F0E7] hover:bg-[#152620] transition-colors px-7 py-3.5 text-[11px] tracking-[0.18em] uppercase"
          >
            {t.common.backToHome}
          </Link>
          <Link
            to="/properties"
            className="border border-[#1C1C1C]/30 px-7 py-3.5 text-[11px] tracking-[0.18em] uppercase hover:border-[#20382F]"
          >
            {t.nav.allProperties}
          </Link>
        </div>
      </div>
    </div>
  );
};
