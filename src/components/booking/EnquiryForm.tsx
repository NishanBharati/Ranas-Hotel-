import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { useRanas } from '../../context/RanasContext';
import type { BookingEnquiry } from '../../types/hospitality';
import {
  addDaysLocalIso,
  calculateNights,
  formatReadableDate,
  getLocalTodayIso,
  isValidEmail,
  isValidPhone,
} from '../../utils/bookingDates';
import { scrollToTarget } from '../../utils/scroll';
import { SafeImage } from '../common/SafeImage';

interface EnquiryFormProps {
  defaultPropertyId?: string;
  defaultUnitId?: string;
  defaultCheckIn?: string;
  defaultCheckOut?: string;
  defaultAdults?: number;
  defaultChildren?: number;
  compact?: boolean;
  onPropertyChange?: (propertyId: string, unitId: string) => void;
}

type Step = 1 | 2 | 3;

export const EnquiryForm: React.FC<EnquiryFormProps> = ({
  defaultPropertyId,
  defaultUnitId,
  defaultCheckIn,
  defaultCheckOut,
  defaultAdults,
  defaultChildren,
  compact = false,
  onPropertyChange,
}) => {
  const { data, publishedProperties, bookingPrefill, addEnquiry, language, t, getMediaItem } =
    useRanas();
  const minDate = useMemo(() => getLocalTodayIso(), []);

  const initialPropertyId =
    defaultPropertyId || bookingPrefill.propertyId || publishedProperties[0]?.id || '';

  const prefillUnitBelongsToProperty =
    bookingPrefill.unitId &&
    data.units.some(
      (u) =>
        u.id === bookingPrefill.unitId &&
        u.propertyId === initialPropertyId &&
        u.status === 'published'
    )
      ? bookingPrefill.unitId
      : '';

  const safeInitialAdults = (val?: number) =>
    Number.isFinite(val) ? Math.max(1, Math.min(16, Math.round(val as number))) : 2;
  const safeInitialChildren = (val?: number) =>
    Number.isFinite(val) ? Math.max(0, Math.min(12, Math.round(val as number))) : 0;

  const [step, setStep] = useState<Step>(1);
  const [propertyId, setPropertyId] = useState(initialPropertyId);
  const [unitId, setUnitId] = useState(defaultUnitId || prefillUnitBelongsToProperty);
  const [checkIn, setCheckIn] = useState(defaultCheckIn || bookingPrefill.checkIn || '');
  const [checkOut, setCheckOut] = useState(defaultCheckOut || bookingPrefill.checkOut || '');
  const [adults, setAdults] = useState(
    safeInitialAdults(defaultAdults ?? bookingPrefill.adults)
  );
  const [children, setChildren] = useState(
    safeInitialChildren(defaultChildren ?? bookingPrefill.children)
  );

  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [consent, setConsent] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<BookingEnquiry | null>(null);
  const submitTimerRef = useRef<number | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  // Steps differ in height: on phones the next one would otherwise open scrolled past its start
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const top = topRef.current;
    if (top && top.getBoundingClientRect().top < 0) scrollToTarget(top);
  }, [step, submittedRecord]);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    onPropertyChange?.(propertyId, unitId);
  }, [propertyId, unitId, onPropertyChange]);

  const availableUnits = useMemo(
    () =>
      data.units.filter(
        (u) => u.propertyId === propertyId && u.status === 'published'
      ),
    [data.units, propertyId]
  );

  const selectedProperty = publishedProperties.find((p) => p.id === propertyId);
  const selectedUnit = availableUnits.find((u) => u.id === unitId);
  const nights = calculateNights(checkIn, checkOut);
  const totalGuests = adults + children;
  const exceedsSampleCapacity =
    selectedUnit ? totalGuests > selectedUnit.maxGuests : false;

  const estimatedCost =
    nights > 0 && selectedUnit?.sampleNightlyRateUSD
      ? nights * selectedUnit.sampleNightlyRateUSD
      : null;

  const validateStep1 = () => {
    const next: Record<string, string> = {};
    if (!propertyId) next.propertyId = t.booking.validation.required;
    if (!checkIn) next.checkIn = t.booking.validation.required;
    else if (checkIn < minDate) next.checkIn = t.booking.validation.pastDate;
    if (!checkOut) next.checkOut = t.booking.validation.required;
    else if (checkIn && checkOut <= checkIn) next.checkOut = t.booking.validation.dateOrder;
    if (adults < 1) next.adults = t.booking.validation.adultsMin;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateStep2 = () => {
    const next: Record<string, string> = {};
    if (!guestName.trim()) next.guestName = t.booking.validation.required;
    if (!phone.trim() || !isValidPhone(phone)) next.phone = t.booking.validation.invalidPhone;
    if (!email.trim() || !isValidEmail(email)) next.email = t.booking.validation.invalidEmail;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNextFrom1 = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleNextFrom2 = () => {
    if (validateStep2()) {
      setStep(3);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!validateStep1()) {
      setStep(1);
      return;
    }
    if (!validateStep2()) {
      setStep(2);
      return;
    }
    if (!consent) {
      setErrors({ consent: t.booking.validation.consent });
      return;
    }
    if (!selectedProperty) {
      setSubmitError('Please select a valid published property.');
      return;
    }

    setSubmitting(true);
    if (submitTimerRef.current !== null) window.clearTimeout(submitTimerRef.current);
    submitTimerRef.current = window.setTimeout(() => {
      submitTimerRef.current = null;
      try {
        const record = addEnquiry({
          propertyId: selectedProperty.id,
          propertyName: selectedProperty.displayName,
          unitId: selectedUnit?.id,
          unitName: selectedUnit?.name[language],
          checkIn,
          checkOut,
          nights,
          adults,
          children,
          guestName: guestName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          specialRequests: specialRequests.trim(),
          estimatedCostUSD: estimatedCost,
          consentGiven: true,
        });
        setSubmittedRecord(record);
      } catch {
        setSubmitError(
          'Unable to save this demo enquiry in your browser storage. Please verify storage permissions and try again.'
        );
      } finally {
        setSubmitting(false);
      }
    }, 320);
  };

  const resetForm = () => {
    setSubmittedRecord(null);
    setStep(1);
    setGuestName('');
    setPhone('');
    setEmail('');
    setSpecialRequests('');
    setConsent(false);
    setErrors({});
    setSubmitError('');
  };

  if (submittedRecord) {
    return (
      <div
        ref={topRef}
        role="status"
        aria-live="polite"
        className="border border-[#20382F]/30 bg-[#FAF7F2] p-6 md:p-10 space-y-7 scroll-mt-24"
      >
        <div className="flex items-start gap-4">
          <CheckCircle2 className="w-6 h-6 text-[#20382F] shrink-0 mt-1" aria-hidden="true" />
          <div className="space-y-2">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#A15E45] tabular-nums">
              {submittedRecord.id} · Demo Local Storage
            </p>
            <h3 className="font-serif text-3xl md:text-4xl text-[#1C1C1C]">
              {t.booking.successHeading}
            </h3>
            <p className="text-sm text-[#5C5850] leading-relaxed max-w-xl">
              {t.booking.successMessage}
            </p>
          </div>
        </div>

        <div className="border-t border-b border-[#DED6C6] py-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
          <div>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#5C5850] block mb-1">
              {t.bookingBar.property}
            </span>
            <span className="font-medium text-[#1C1C1C]">{submittedRecord.propertyName}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#5C5850] block mb-1">
              {t.booking.unitLabel}
            </span>
            <span className="font-medium text-[#1C1C1C]">
              {submittedRecord.unitName || t.booking.anyUnit}
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#5C5850] block mb-1">
              Dates
            </span>
            <span className="font-medium text-[#1C1C1C] tabular-nums">
              {formatReadableDate(submittedRecord.checkIn, language)} →{' '}
              {formatReadableDate(submittedRecord.checkOut, language)} ({submittedRecord.nights}{' '}
              {submittedRecord.nights === 1 ? t.booking.night : t.booking.nights})
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#5C5850] block mb-1">
              {t.bookingBar.guests}
            </span>
            <span className="font-medium text-[#1C1C1C] tabular-nums">
              {submittedRecord.adults} {t.booking.adultsLabel}
              {submittedRecord.children > 0
                ? `, ${submittedRecord.children} ${t.booking.childrenLabel}`
                : ''}
            </span>
          </div>
          {submittedRecord.estimatedCostUSD !== null && (
            <div>
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#A15E45] block mb-1">
                {t.booking.estTotal} (Not a final invoice)
              </span>
              <span className="font-serif text-2xl text-[#20382F] tabular-nums">
                ${submittedRecord.estimatedCostUSD}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link
            to="/admin"
            className="bg-[#20382F] text-[#F5F0E7] px-6 py-3.5 text-[11px] tracking-[0.18em] uppercase hover:bg-[#152620] transition-colors"
          >
            {t.booking.viewInAdmin}
          </Link>
          <button
            type="button"
            onClick={resetForm}
            className="border border-[#1C1C1C]/30 px-6 py-3.5 text-[11px] tracking-[0.18em] uppercase hover:border-[#20382F] hover:text-[#20382F] transition-colors cursor-pointer"
          >
            {t.booking.newEnquiry}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="border border-[#DED6C6] bg-[#FAF7F2] p-5 sm:p-6 md:p-10 space-y-8"
    >
      {/* Header & Honest Demo Notice */}
      <div ref={topRef} className="scroll-mt-28 border-b border-[#DED6C6] pb-5 space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="font-serif text-3xl text-[#1C1C1C]">{t.booking.formTitle}</h3>
          <span className="text-[10px] tracking-[0.2em] uppercase text-[#A15E45]">
            Demo Mode · No Live Booking
          </span>
        </div>
        <p className="text-xs text-[#5C5850] flex items-start gap-2 leading-relaxed">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#A15E45]" aria-hidden="true" />
          <span>{t.booking.pageSub}</span>
        </p>
      </div>

      {/* Multi-Step Editorial Progress Indicator */}
      <div className="grid grid-cols-3 gap-2 border-b border-[#DED6C6] pb-5" role="tablist" aria-label="Booking enquiry steps">
        {[
          { num: 1 as Step, short: '01. Stay', label: '01. Stay & Dates' },
          { num: 2 as Step, short: '02. Guest', label: '02. Guest Details' },
          { num: 3 as Step, short: '03. Review', label: '03. Review & Save' },
        ].map((s) => {
          const isCurrent = step === s.num;
          const isDone = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => {
                if (s.num < step) setStep(s.num);
                else if (s.num === 2 && validateStep1()) setStep(2);
                else if (s.num === 3 && validateStep1() && validateStep2()) setStep(3);
              }}
              className={`text-left pb-2 border-b transition-colors cursor-pointer min-w-0 ${
                isCurrent
                  ? 'border-[#20382F] text-[#1C1C1C]'
                  : isDone
                    ? 'border-[#B18B55] text-[#20382F]'
                    : 'border-transparent text-[#5C5850]/65'
              }`}
            >
              <span className="text-[10px] sm:text-[11px] tracking-[0.12em] uppercase truncate block">
                <span className="sm:hidden">{s.short}</span>
                <span className="hidden sm:inline">{s.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {/* STEP 1: Stay Selection */}
        {step === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
            className="space-y-6"
          >
            <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'} gap-5`}>
              <div>
                <label htmlFor="ef-property" className="block text-[11px] tracking-[0.14em] uppercase text-[#5C5850] mb-1.5">
                  {t.booking.propertyLabel} *
                </label>
                <select
                  id="ef-property"
                  value={propertyId}
                  onChange={(e) => {
                    setPropertyId(e.target.value);
                    setUnitId('');
                  }}
                  aria-invalid={Boolean(errors.propertyId)}
                  className="w-full min-w-0 border border-[#DED6C6] bg-white px-4 py-3 text-base sm:text-sm text-[#1C1C1C] focus:border-[#20382F] min-h-[44px]"
                >
                  {publishedProperties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.displayName}
                    </option>
                  ))}
                </select>
                {errors.propertyId && <p className="text-xs text-[#A15E45] mt-1">{errors.propertyId}</p>}
              </div>

              <div>
                <label htmlFor="ef-unit" className="block text-[11px] tracking-[0.14em] uppercase text-[#5C5850] mb-1.5">
                  {t.booking.unitLabel}
                </label>
                <select
                  id="ef-unit"
                  value={unitId}
                  onChange={(e) => setUnitId(e.target.value)}
                  className="w-full min-w-0 border border-[#DED6C6] bg-white px-4 py-3 text-base sm:text-sm text-[#1C1C1C] focus:border-[#20382F] min-h-[44px]"
                >
                  <option value="">{t.booking.anyUnit}</option>
                  {availableUnits.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name[language]}
                      {u.sampleNightlyRateUSD ? ` ($${u.sampleNightlyRateUSD} demo/night)` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ef-checkin" className="block text-[11px] tracking-[0.14em] uppercase text-[#5C5850] mb-1.5">
                  {t.booking.checkInLabel} *
                </label>
                <input
                  id="ef-checkin"
                  type="date"
                  min={minDate}
                  value={checkIn}
                  aria-invalid={Boolean(errors.checkIn)}
                  onChange={(e) => {
                    const next = e.target.value;
                    setCheckIn(next);
                    if (next && (!checkOut || checkOut <= next)) {
                      setCheckOut(addDaysLocalIso(next, 2));
                    }
                    setErrors((prev) => ({ ...prev, checkIn: '', checkOut: '' }));
                  }}
                  className="w-full min-w-0 border border-[#DED6C6] bg-white px-4 py-3 text-base sm:text-sm text-[#1C1C1C] tabular-nums min-h-[44px]"
                />
                {errors.checkIn && <p className="text-xs text-[#A15E45] mt-1">{errors.checkIn}</p>}
              </div>

              <div>
                <label htmlFor="ef-checkout" className="block text-[11px] tracking-[0.14em] uppercase text-[#5C5850] mb-1.5">
                  {t.booking.checkOutLabel} *
                </label>
                <input
                  id="ef-checkout"
                  type="date"
                  min={checkIn ? addDaysLocalIso(checkIn, 1) : addDaysLocalIso(minDate, 1)}
                  value={checkOut}
                  aria-invalid={Boolean(errors.checkOut)}
                  onChange={(e) => {
                    setCheckOut(e.target.value);
                    setErrors((prev) => ({ ...prev, checkOut: '' }));
                  }}
                  className="w-full min-w-0 border border-[#DED6C6] bg-white px-4 py-3 text-base sm:text-sm text-[#1C1C1C] tabular-nums min-h-[44px]"
                />
                {errors.checkOut && <p className="text-xs text-[#A15E45] mt-1">{errors.checkOut}</p>}
              </div>

              <div>
                <label htmlFor="ef-adults" className="block text-[11px] tracking-[0.14em] uppercase text-[#5C5850] mb-1.5">
                  {t.booking.adultsLabel} *
                </label>
                <input
                  id="ef-adults"
                  type="number"
                  min={1}
                  max={16}
                  value={adults}
                  onChange={(e) => setAdults(Math.max(1, Math.min(16, Number(e.target.value) || 1)))}
                  className="w-full min-w-0 border border-[#DED6C6] bg-white px-4 py-3 text-base sm:text-sm text-[#1C1C1C] tabular-nums min-h-[44px]"
                />
                {errors.adults && <p className="text-xs text-[#A15E45] mt-1">{errors.adults}</p>}
              </div>

              <div>
                <label htmlFor="ef-children" className="block text-[11px] tracking-[0.14em] uppercase text-[#5C5850] mb-1.5">
                  {t.booking.childrenLabel}
                </label>
                <input
                  id="ef-children"
                  type="number"
                  min={0}
                  max={12}
                  value={children}
                  onChange={(e) => setChildren(Math.max(0, Math.min(12, Number(e.target.value) || 0)))}
                  className="w-full min-w-0 border border-[#DED6C6] bg-white px-4 py-3 text-base sm:text-sm text-[#1C1C1C] tabular-nums min-h-[44px]"
                />
              </div>
            </div>

            {selectedUnit && (
              <div className="bg-[#F5F0E7] border border-[#DED6C6] p-4 flex items-center gap-4">
                <SafeImage
                  src={getMediaItem(selectedUnit.images[0])?.url}
                  alt={selectedUnit.name[language]}
                  containerClassName="w-20 h-16 shrink-0 overflow-hidden"
                  className="w-full h-full object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-lg truncate">{selectedUnit.name[language]}</p>
                  <p className="text-xs text-[#5C5850] tabular-nums">
                    Sample capacity: {selectedUnit.maxGuests} guests · Sample rate:{' '}
                    {selectedUnit.sampleNightlyRateUSD
                      ? `$${selectedUnit.sampleNightlyRateUSD}/night`
                      : 'Not set'}
                  </p>
                </div>
              </div>
            )}

            {exceedsSampleCapacity && selectedUnit && (
              <p className="flex items-start gap-2 text-xs text-[#7D4632] bg-[#A15E45]/10 border border-[#A15E45]/25 px-4 py-3">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your guest count ({totalGuests}) exceeds the editable demo capacity ({selectedUnit.maxGuests}) for {selectedUnit.name[language]}. You may still submit an enquiry to confirm multi-unit or extra bedding options directly.
                </span>
              </p>
            )}

            {nights > 0 && (
              <div className="border-t border-[#DED6C6] pt-4 flex items-baseline justify-between gap-4">
                <span className="text-xs uppercase tracking-[0.14em] text-[#5C5850] tabular-nums">
                  {nights} {nights === 1 ? t.booking.night : t.booking.nights} selected
                </span>
                {estimatedCost !== null && (
                  <span className="text-right tabular-nums">
                    <span className="font-serif text-2xl text-[#20382F]">${estimatedCost}</span>
                    <span className="text-[11px] text-[#A15E45] ml-1.5">illustrative demo total</span>
                  </span>
                )}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNextFrom1}
                className="bg-[#20382F] text-[#F5F0E7] hover:bg-[#A15E45] transition-colors px-8 py-3.5 text-[11px] tracking-[0.18em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer max-sm:w-full min-h-[48px]"
              >
                <span>Continue to Guest Details</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 2: Guest Details */}
        {step === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="ef-name" className="block text-[11px] tracking-[0.14em] uppercase text-[#5C5850] mb-1.5">
                  {t.booking.nameLabel} *
                </label>
                <input
                  id="ef-name"
                  type="text"
                  autoComplete="name"
                  value={guestName}
                  aria-invalid={Boolean(errors.guestName)}
                  onChange={(e) => {
                    setGuestName(e.target.value);
                    setErrors((prev) => ({ ...prev, guestName: '' }));
                  }}
                  placeholder="Full name"
                  className="w-full min-w-0 border border-[#DED6C6] bg-white px-4 py-3 text-base sm:text-sm text-[#1C1C1C] min-h-[44px]"
                />
                {errors.guestName && <p className="text-xs text-[#A15E45] mt-1">{errors.guestName}</p>}
              </div>

              <div>
                <label htmlFor="ef-phone" className="block text-[11px] tracking-[0.14em] uppercase text-[#5C5850] mb-1.5">
                  {t.booking.phoneLabel} *
                </label>
                <input
                  id="ef-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  aria-invalid={Boolean(errors.phone)}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setErrors((prev) => ({ ...prev, phone: '' }));
                  }}
                  placeholder="+977 98..."
                  className="w-full min-w-0 border border-[#DED6C6] bg-white px-4 py-3 text-base sm:text-sm text-[#1C1C1C] min-h-[44px]"
                />
                {errors.phone && <p className="text-xs text-[#A15E45] mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="ef-email" className="block text-[11px] tracking-[0.14em] uppercase text-[#5C5850] mb-1.5">
                {t.booking.emailLabel} *
              </label>
              <input
                id="ef-email"
                type="email"
                autoComplete="email"
                value={email}
                aria-invalid={Boolean(errors.email)}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((prev) => ({ ...prev, email: '' }));
                }}
                placeholder="you@example.com"
                className="w-full min-w-0 border border-[#DED6C6] bg-white px-4 py-3 text-base sm:text-sm text-[#1C1C1C] min-h-[44px]"
              />
              {errors.email && <p className="text-xs text-[#A15E45] mt-1">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="ef-requests" className="block text-[11px] tracking-[0.14em] uppercase text-[#5C5850] mb-1.5">
                {t.booking.requestsLabel}
              </label>
              <textarea
                id="ef-requests"
                rows={4}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Arrival notes, long-stay questions, or family preferences..."
                className="w-full min-w-0 border border-[#DED6C6] bg-white px-4 py-3 text-base sm:text-sm text-[#1C1C1C] resize-y"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-[11px] tracking-[0.16em] uppercase text-[#5C5850] hover:text-[#1C1C1C] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to Stay</span>
              </button>
              <button
                type="button"
                onClick={handleNextFrom2}
                className="bg-[#20382F] text-[#F5F0E7] hover:bg-[#A15E45] transition-colors px-8 py-3.5 text-[11px] tracking-[0.18em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer max-sm:w-full min-h-[48px]"
              >
                <span>Review Enquiry</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 3: Review & Honest Demo Consent */}
        {step === 3 && (
          <motion.div
            key="step-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
            className="space-y-6"
          >
            <div className="bg-[#F5F0E7] border border-[#DED6C6] p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-[#5C5850]">Property</span>
                  <span className="font-medium">{selectedProperty?.displayName}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-[#5C5850]">Accommodation</span>
                  <span className="font-medium">{selectedUnit?.name[language] || t.booking.anyUnit}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-[#5C5850]">Stay Dates</span>
                  <span className="font-medium tabular-nums">
                    {formatReadableDate(checkIn, language)} → {formatReadableDate(checkOut, language)} ({nights}{' '}
                    {nights === 1 ? t.booking.night : t.booking.nights})
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-[#5C5850]">Guests</span>
                  <span className="font-medium tabular-nums">
                    {adults} Adults{children > 0 ? `, ${children} Children` : ''}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-[#5C5850]">Guest Contact</span>
                  <span className="font-medium">{guestName}</span>
                  <span className="block text-xs text-[#5C5850]">{email} · {phone}</span>
                </div>
                {estimatedCost !== null && (
                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.16em] text-[#A15E45]">
                      {t.booking.estTotal}
                    </span>
                    <span className="font-serif text-3xl text-[#20382F] tabular-nums">
                      ${estimatedCost}
                    </span>
                    <span className="block text-[10px] text-[#5C5850] mt-0.5">
                      Sample rate calculation only — not a live reservation or payment.
                    </span>
                  </div>
                )}
              </div>
              {specialRequests && (
                <div className="pt-4 border-t border-[#DED6C6] text-xs text-[#5C5850]">
                  <span className="uppercase tracking-[0.14em] text-[#1C1C1C] block mb-1">Special Requests</span>
                  {specialRequests}
                </div>
              )}
            </div>

            <div>
              <label className="flex items-start gap-3 py-2 text-xs text-[#5C5850] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    setErrors((prev) => ({ ...prev, consent: '' }));
                  }}
                  className="mt-0.5 accent-[#20382F] w-5 h-5 shrink-0"
                />
                <span className="leading-relaxed">{t.booking.consentLabel}</span>
              </label>
              {errors.consent && <p className="text-xs text-[#A15E45] mt-1.5">{errors.consent}</p>}
            </div>

            {submitError && (
              <p role="alert" className="text-xs text-[#7D4632] bg-[#A15E45]/10 border border-[#A15E45]/25 px-4 py-3">
                {submitError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-[11px] tracking-[0.16em] uppercase text-[#5C5850] hover:text-[#1C1C1C] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Details</span>
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto bg-[#20382F] text-[#F5F0E7] hover:bg-[#A15E45] disabled:opacity-60 transition-colors px-10 py-4 text-[11px] tracking-[0.2em] uppercase cursor-pointer"
              >
                {submitting ? t.booking.submitting : t.booking.submitBtn}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
};
