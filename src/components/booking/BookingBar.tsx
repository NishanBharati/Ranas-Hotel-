import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useRanas } from '../../context/RanasContext';
import { addDaysLocalIso, getLocalTodayIso } from '../../utils/bookingDates';
import { trackEvent } from '../../services/seo';

export const BookingBar: React.FC = () => {
  const { publishedProperties, setBookingPrefill, t } = useRanas();
  const navigate = useNavigate();

  const minDate = useMemo(() => getLocalTodayIso(), []);
  const [propertyId, setPropertyId] = useState<string>('');
  const [checkIn, setCheckIn] = useState<string>('');
  const [checkOut, setCheckOut] = useState<string>('');
  const [guests, setGuests] = useState<number>(2);
  const [error, setError] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (checkIn && checkIn < minDate) {
      setError(t.bookingBar.errPastDate);
      return;
    }
    if (checkIn && checkOut && checkOut <= checkIn) {
      setError(t.bookingBar.errCheckOut);
      return;
    }
    if (!guests || guests < 1) {
      setError(t.bookingBar.errGuests);
      return;
    }

    const selectedProp = publishedProperties.find((p) => p.id === propertyId);
    setBookingPrefill({
      propertyId: propertyId || undefined,
      checkIn: checkIn || undefined,
      checkOut: checkOut || undefined,
      adults: guests,
    });

    const params = new URLSearchParams();
    if (selectedProp) params.set('property', selectedProp.slug);
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    if (guests) params.set('adults', String(guests));

    trackEvent('book_now_click', { location: 'hero_booking_bar', property: propertyId || 'all' });
    navigate(`/booking${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <section
      id="booking-bar"
      aria-label="Stay enquiry bar"
      className="bg-[#FAF7F2] border-b border-[#DED6C6] scroll-mt-20"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="max-w-[1440px] mx-auto px-6 md:px-12"
      >
        <div className="grid grid-cols-2 md:grid-cols-6 lg:grid-cols-12 border-t border-[#DED6C6] md:border-t-0">
          <div className="col-span-2 md:col-span-2 lg:col-span-3 py-4 md:py-5 md:pr-5 border-b lg:border-b-0 lg:border-r border-[#DED6C6] min-w-0">
            <label
              htmlFor="bb-property"
              className="block text-[10px] tracking-[0.2em] uppercase text-[#5C5850] mb-1.5"
            >
              {t.bookingBar.property}
            </label>
            <select
              id="bb-property"
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
              className="w-full min-w-0 bg-transparent text-base sm:text-sm font-medium text-[#1C1C1C] focus:outline-none cursor-pointer min-h-[44px]"
            >
              <option value="">{t.bookingBar.anyProperty}</option>
              {publishedProperties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.displayName}
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-1 md:col-span-2 lg:col-span-2 py-4 md:py-5 pr-3 md:px-5 border-b border-r lg:border-b-0 border-[#DED6C6] min-w-0">
            <label
              htmlFor="bb-checkin"
              className="block text-[10px] tracking-[0.2em] uppercase text-[#5C5850] mb-1.5"
            >
              {t.bookingBar.checkIn}
            </label>
            <input
              id="bb-checkin"
              type="date"
              min={minDate}
              value={checkIn}
              onChange={(e) => {
                const next = e.target.value;
                setCheckIn(next);
                if (next && (!checkOut || checkOut <= next)) {
                  setCheckOut(addDaysLocalIso(next, 2));
                }
              }}
              className="w-full min-w-0 bg-transparent text-base sm:text-sm font-medium text-[#1C1C1C] focus:outline-none tabular-nums min-h-[44px]"
            />
          </div>

          <div className="col-span-1 md:col-span-2 lg:col-span-2 py-4 md:py-5 pl-3 md:pl-5 lg:px-5 border-b lg:border-b-0 lg:border-r border-[#DED6C6] min-w-0">
            <label
              htmlFor="bb-checkout"
              className="block text-[10px] tracking-[0.2em] uppercase text-[#5C5850] mb-1.5"
            >
              {t.bookingBar.checkOut}
            </label>
            <input
              id="bb-checkout"
              type="date"
              min={checkIn ? addDaysLocalIso(checkIn, 1) : addDaysLocalIso(minDate, 1)}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full min-w-0 bg-transparent text-base sm:text-sm font-medium text-[#1C1C1C] focus:outline-none tabular-nums min-h-[44px]"
            />
          </div>

          <div className="col-span-2 md:col-span-2 lg:col-span-2 py-4 md:py-5 md:pr-5 lg:px-5 border-b md:border-b-0 md:border-r border-[#DED6C6] flex items-center justify-between md:block min-w-0">
            <label
              htmlFor="bb-guests"
              className="block text-[10px] tracking-[0.2em] uppercase text-[#5C5850] md:mb-1.5"
            >
              {t.bookingBar.guests}
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Decrease guests"
                onClick={() => setGuests((g) => Math.max(1, g - 1))}
                className="w-11 h-11 border border-[#DED6C6] bg-white text-[#1C1C1C] hover:border-[#20382F] flex items-center justify-center text-base cursor-pointer shrink-0"
              >
                −
              </button>
              <input
                id="bb-guests"
                type="number"
                min={1}
                max={16}
                value={guests}
                onChange={(e) => setGuests(Math.max(1, Math.min(16, Number(e.target.value) || 1)))}
                className="w-10 min-h-[44px] text-center bg-transparent text-base sm:text-sm font-medium text-[#1C1C1C] focus:outline-none tabular-nums"
              />
              <button
                type="button"
                aria-label="Increase guests"
                onClick={() => setGuests((g) => Math.min(16, g + 1))}
                className="w-11 h-11 border border-[#DED6C6] bg-white text-[#1C1C1C] hover:border-[#20382F] flex items-center justify-center text-base cursor-pointer shrink-0"
              >
                +
              </button>
            </div>
          </div>

          <div className="col-span-2 md:col-span-4 lg:col-span-3 py-4 md:py-5 md:pl-5 flex items-center justify-end">
            <button
              type="submit"
              className="w-full min-h-[48px] bg-[#20382F] text-[#F5F0E7] hover:bg-[#A15E45] transition-colors duration-300 px-5 flex items-center justify-center gap-2 text-[11px] tracking-[0.18em] uppercase cursor-pointer whitespace-nowrap"
            >
              <span>{t.bookingBar.findStay}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="pb-4 text-xs text-[#7D4632] border-t border-[#A15E45]/25 pt-3"
          >
            {error}
          </div>
        )}
      </form>
    </section>
  );
};
