import React, { useState } from 'react';
import { MessageCircle, X, Settings } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useRanas } from '../../context/RanasContext';
import { trackEvent } from '../../services/seo';

export const WhatsAppButton: React.FC = () => {
  const { data, bookingPrefill, t, language } = useRanas();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const onPropertyDetail = /^\/properties\/[^/]+$/.test(pathname);

  const selectedProperty = data.properties.find((p) => p.id === bookingPrefill.propertyId);
  const whatsappNumber = (
    selectedProperty?.socialLinks.whatsapp ||
    selectedProperty?.contact.whatsapp ||
    data.settings.socialLinks.whatsapp ||
    data.settings.generalContact.whatsapp ||
    ''
  ).replace(/[^\d+]/g, '');

  const buildMessage = () => {
    const parts = [
      language === 'ne'
        ? 'नमस्कार RANAS STAY, म बसाइको बारेमा सोधपुछ गर्न चाहन्छु।'
        : 'Hello RANAS STAY, I would like to enquire about a stay.',
    ];
    if (selectedProperty) parts.push(`Property: ${selectedProperty.displayName}`);
    if (bookingPrefill.checkIn) parts.push(`Check-in: ${bookingPrefill.checkIn}`);
    if (bookingPrefill.checkOut) parts.push(`Check-out: ${bookingPrefill.checkOut}`);
    if (bookingPrefill.adults) parts.push(`Guests: ${bookingPrefill.adults}`);
    return encodeURIComponent(parts.join('\n'));
  };

  const handleClick = () => {
    trackEvent('whatsapp_click', { configured: whatsappNumber ? 'yes' : 'no' });
    setOpen((prev) => !prev);
  };

  return (
    <div
      className={`fixed right-4 sm:right-5 z-40 ${
        onPropertyDetail
          ? 'bottom-[calc(4.5rem+env(safe-area-inset-bottom))] md:bottom-5'
          : 'bottom-[max(1.25rem,env(safe-area-inset-bottom))]'
      }`}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="mb-3 w-80 max-w-[calc(100vw-2rem)] bg-[#FAF7F2] border border-[#DED6C6] p-5 shadow-xl text-[#1C1C1C]"
            role="dialog"
            aria-label={t.common.whatsappTitle}
          >
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <p className="font-serif text-xl text-[#20382F]">{t.common.whatsappTitle}</p>
                <p className="text-xs text-[#5C5850]">RANAS STAY</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.common.close}
                className="min-w-[44px] min-h-[44px] -mt-1 -mr-2 flex items-center justify-center text-[#5C5850] hover:text-[#1C1C1C] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {whatsappNumber ? (
              <div className="space-y-3">
                <p className="text-xs text-[#5C5850] leading-relaxed">
                  {language === 'ne'
                    ? 'तपाईंको छानिएको विवरणसहित ह्वाट्सएप च्याट खुल्नेछ।'
                    : 'Your enquiry message will be prefilled with any selected property, dates, and guest count.'}
                </p>
                <a
                  href={`https://wa.me/${whatsappNumber.replace(/^\+/, '')}?text=${buildMessage()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center bg-[#20382F] text-[#F5F0E7] py-2.5 px-4 text-xs tracking-[0.14em] uppercase hover:bg-[#152620] transition-colors"
                >
                  {t.common.sendWhatsApp}
                </a>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-[#5C5850] leading-relaxed">
                  {t.common.whatsappUnconfigured}
                </p>
                <div className="flex items-center gap-3 pt-1">
                  <Link
                    to="/admin"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#20382F] underline underline-offset-4 hover:text-[#A15E45]"
                  >
                    <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.common.openAdmin}</span>
                  </Link>
                  <Link
                    to="/booking"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center text-xs font-medium text-[#A15E45] underline underline-offset-4"
                  >
                    {t.nav.bookNow}
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={handleClick}
        aria-label={t.common.whatsappTitle}
        aria-expanded={open}
        className="ml-auto w-12 h-12 rounded-full bg-[#20382F] text-[#F5F0E7] border border-[#B18B55]/50 shadow-lg flex items-center justify-center hover:bg-[#152620] transition-colors cursor-pointer"
      >
        {open ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
      </button>
    </div>
  );
};
