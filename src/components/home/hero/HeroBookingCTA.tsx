import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { useRanas } from '../../../context/RanasContext';
import { addDaysLocalIso, calculateNights, getLocalTodayIso } from '../../../utils/bookingDates';
import { trackEvent } from '../../../services/seo';
import { useDialog } from '../../../utils/scroll';

interface HeroBookingModalProps {
  open: boolean;
  defaultPropertySlug?: 'patan' | 'nagarjun';
  onClose: () => void;
}

/**
 * Accessible quick-booking demonstration dialog opened from Hero Booking CTAs.
 * Slides up as a bottom sheet on phones; centred dialog from 640px.
 * Collects property, dates, and guest count and hands them straight to the full multi-step
 * booking enquiry flow (`/booking?...`). Clearly labeled as demo — zero fake live availability.
 */
export const HeroBookingModal: React.FC<HeroBookingModalProps> = ({
  open,
  defaultPropertySlug,
  onClose,
}) => {
  const { publishedProperties, language, t, setBookingPrefill } = useRanas();
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialog(open, dialogRef, onClose);

  const initialSlug = defaultPropertySlug || publishedProperties[0]?.slug || 'patan';
  const [selectedSlug, setSelectedSlug] = useState<string>(initialSlug);
  const [checkIn, setCheckIn] = useState<string>(addDaysLocalIso(getLocalTodayIso(), 7));
  const [checkOut, setCheckOut] = useState<string>(addDaysLocalIso(getLocalTodayIso(), 9));
  const [adults, setAdults] = useState<number>(2);
  const [children, setChildren] = useState<number>(0);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (open) {
      setSelectedSlug(defaultPropertySlug || publishedProperties[0]?.slug || 'patan');
      setError('');
    }
  }, [open, defaultPropertySlug, publishedProperties]);

  const nights = useMemo(() => calculateNights(checkIn, checkOut), [checkIn, checkOut]);

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const today = getLocalTodayIso();
    if (!checkIn || checkIn < today) {
      setError(t.bookingBar.errPastDate);
      return;
    }
    if (!checkOut || checkOut <= checkIn) {
      setError(t.bookingBar.errCheckOut);
      return;
    }
    if (adults < 1) {
      setError(t.bookingBar.errGuests);
      return;
    }

    const prop = publishedProperties.find((p) => p.slug === selectedSlug);
    if (prop) {
      setBookingPrefill({
        propertyId: prop.id,
        checkIn,
        checkOut,
        adults,
        children,
      });
    }

    trackEvent('hero_quick_booking_continue', {
      property: selectedSlug,
      nights,
      guests: adults + children,
    });

    onClose();
    const params = new URLSearchParams({
      property: selectedSlug,
      checkIn,
      checkOut,
      adults: String(adults),
      children: String(children),
    });
    navigate(`/booking?${params.toString()}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          ref={dialogRef}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hero-booking-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#152620]/75"
          />

          <motion.div
            initial={{ opacity: 0, y: 56 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg bg-[#F5F0E7] text-[#1C1C1C] border border-[#DED6C6] px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-9 max-h-[92dvh] overflow-y-auto overscroll-contain"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#DED6C6] pb-5 mb-6">
              <div>
                <p className="text-[10px] tracking-[0.24em] uppercase text-[#A15E45] mb-1.5">
                  {language === 'ne' ? 'बुकिङ सोधपुछ — डेमो' : 'Stay Enquiry — Demo Preview'}
                </p>
                <h2
                  id="hero-booking-modal-title"
                  className="font-serif text-3xl leading-tight text-[#1C1C1C]"
                >
                  {language === 'ne' ? 'आफ्नो बसाइ योजना बनाउनुहोस्' : 'Begin Your Stay Enquiry'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.common.close}
                className="min-w-[44px] min-h-[44px] -mr-2 -mt-1 inline-flex items-center justify-center text-[#5C5850] hover:text-[#1C1C1C] cursor-pointer"
              >
                <X className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>

            <form onSubmit={handleContinue} className="space-y-5">
              <div>
                <label
                  htmlFor="hero-modal-property"
                  className="block text-[10px] tracking-[0.2em] uppercase text-[#5C5850] mb-2"
                >
                  {t.booking.propertyLabel}
                </label>
                <select
                  id="hero-modal-property"
                  value={selectedSlug}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                  className="w-full min-w-0 min-h-[44px] bg-transparent border-b border-[#1C1C1C]/30 focus:border-[#20382F] focus:outline-none py-2 text-base sm:text-sm"
                >
                  {publishedProperties.map((p) => (
                    <option key={p.id} value={p.slug}>
                      {p.displayName} — {p.locationShort[language]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="hero-modal-checkin"
                    className="block text-[10px] tracking-[0.2em] uppercase text-[#5C5850] mb-2"
                  >
                    {t.bookingBar.checkIn}
                  </label>
                  <input
                    id="hero-modal-checkin"
                    type="date"
                    min={getLocalTodayIso()}
                    value={checkIn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCheckIn(val);
                      if (val && checkOut <= val) {
                        setCheckOut(addDaysLocalIso(val, 2));
                      }
                      setError('');
                    }}
                    className="w-full min-w-0 min-h-[44px] bg-transparent border-b border-[#1C1C1C]/30 focus:border-[#20382F] focus:outline-none py-2 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="hero-modal-checkout"
                    className="block text-[10px] tracking-[0.2em] uppercase text-[#5C5850] mb-2"
                  >
                    {t.bookingBar.checkOut}
                  </label>
                  <input
                    id="hero-modal-checkout"
                    type="date"
                    min={checkIn ? addDaysLocalIso(checkIn, 1) : getLocalTodayIso()}
                    value={checkOut}
                    onChange={(e) => {
                      setCheckOut(e.target.value);
                      setError('');
                    }}
                    className="w-full min-w-0 min-h-[44px] bg-transparent border-b border-[#1C1C1C]/30 focus:border-[#20382F] focus:outline-none py-2 text-base sm:text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="hero-modal-adults"
                    className="block text-[10px] tracking-[0.2em] uppercase text-[#5C5850] mb-2"
                  >
                    {t.booking.adultsLabel}
                  </label>
                  <select
                    id="hero-modal-adults"
                    value={adults}
                    onChange={(e) => setAdults(Number(e.target.value))}
                    className="w-full min-w-0 min-h-[44px] bg-transparent border-b border-[#1C1C1C]/30 focus:border-[#20382F] focus:outline-none py-2 text-base sm:text-sm"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="hero-modal-children"
                    className="block text-[10px] tracking-[0.2em] uppercase text-[#5C5850] mb-2"
                  >
                    {t.booking.childrenLabel}
                  </label>
                  <select
                    id="hero-modal-children"
                    value={children}
                    onChange={(e) => setChildren(Number(e.target.value))}
                    className="w-full min-w-0 min-h-[44px] bg-transparent border-b border-[#1C1C1C]/30 focus:border-[#20382F] focus:outline-none py-2 text-base sm:text-sm"
                  >
                    {[0, 1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="text-xs text-[#5C5850] border-t border-[#DED6C6] pt-4 leading-relaxed">
                {nights > 0 ? (
                  <span className="tabular-nums font-medium text-[#20382F]">
                    {nights} {nights === 1 ? t.booking.night : t.booking.nights}
                  </span>
                ) : null}
                {nights > 0 ? ' · ' : ''}
                {language === 'ne'
                  ? 'यो नमुना सोधपुछ प्रक्रिया हो। प्रत्यक्ष उपलब्धता वा भुक्तानी सक्रिय छैन।'
                  : 'Demonstration enquiry flow. Does not confirm live availability or process payments.'}
              </p>

              {error && (
                <p role="alert" className="text-xs text-[#A15E45]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] bg-[#20382F] text-[#F5F0E7] hover:bg-[#152620] transition-colors px-6 py-3.5 text-[11px] tracking-[0.2em] uppercase inline-flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <span>
                  {language === 'ne' ? 'सोधपुछ फारममा जानुहोस्' : 'Continue to Enquiry Form'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
