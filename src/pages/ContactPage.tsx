import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin } from 'lucide-react';
import { useRanas } from '../context/RanasContext';
import { EditorialTextReveal } from '../components/motion/MotionPrimitives';
import { applySeoMeta, trackEvent } from '../services/seo';

export const ContactPage: React.FC = () => {
  const { data, publishedProperties, language, t } = useRanas();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    applySeoMeta({
      title: `Contact Us | ${data.settings.brandName}`,
      description: 'Get in touch with Ranas Stay regarding Patan heritage stays or Nagarjun serviced apartments.',
      canonicalBaseUrl: data.settings.seo.canonicalBaseUrl,
      path: '/contact',
    });
  }, [data.settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message.trim()) {
      setErr('Please fill out your name, a valid email, and your message.');
      return;
    }
    setErr('');
    trackEvent('contact_form_submit');
    setSent(true);
  };

  return (
    <div className="pt-28 md:pt-36 pb-24 bg-[#F5F0E7] text-[#1C1C1C]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-10">
        <div className="max-w-2xl mb-10 md:mb-16">
          <p className="text-xs tracking-[0.22em] uppercase text-[#A15E45] mb-3">
            {t.nav.contact}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.06]">
            We’d love to hear from you.
          </h1>
          <p className="text-base text-[#5C5850] mt-4 leading-relaxed">
            Reach out for group bookings, long-stay apartment enquiries, or local travel guidance across Patan and Kathmandu.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <EditorialTextReveal className="lg:col-span-5 space-y-10">
            <div data-reveal className="border-t border-[#DED6C6] pt-6 space-y-3 text-sm">
              <p className="text-xs tracking-[0.18em] uppercase text-[#A15E45]">Brand Office</p>
              <p>
                Phone:{' '}
                <span className="text-[#5C5850]">
                  {data.settings.generalContact.phone || t.footer.notConfigured}
                </span>
              </p>
              <p>
                Email:{' '}
                <span className="text-[#5C5850]">
                  {data.settings.generalContact.email || t.footer.notConfigured}
                </span>
              </p>
              <p className="text-xs text-[#5C5850] pt-1">
                Configure official contact info in{' '}
                <Link to="/admin" className="underline text-[#20382F]">Demo Admin</Link>.
              </p>
            </div>

            {publishedProperties.map((prop) => (
              <div key={prop.id} data-reveal className="border-t border-[#DED6C6] pt-6 space-y-2">
                <h2 className="font-serif text-2xl">{prop.displayName}</h2>
                <p className="text-sm text-[#5C5850] flex items-start gap-2">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#A15E45]" aria-hidden="true" />
                  <span>{prop.locationShort[language]}</span>
                </p>
                <Link
                  to={`/properties/${prop.slug}`}
                  className="inline-flex items-center min-h-[44px] text-xs tracking-[0.14em] uppercase text-[#20382F] underline underline-offset-4"
                >
                  {t.home.discoverPrefix}
                </Link>
              </div>
            ))}
          </EditorialTextReveal>

          <div className="lg:col-span-7">
            {sent ? (
              <div className="border border-[#20382F]/30 bg-[#FAF7F2] p-10 space-y-4">
                <CheckCircle2 className="w-7 h-7 text-[#20382F]" aria-hidden="true" />
                <h2 className="font-serif text-3xl">Demo Message Recorded</h2>
                <p className="text-sm text-[#5C5850] leading-relaxed">
                  This contact form is running in demonstration mode. Your message has not been sent to an email server.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="border border-[#20382F] px-6 py-2.5 text-xs uppercase tracking-[0.14em] cursor-pointer"
                >
                  Send Another
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="border border-[#DED6C6] bg-[#FAF7F2] p-5 sm:p-8 md:p-10 space-y-6"
              >
                <h2 className="font-serif text-3xl">Send a Message</h2>
                <div>
                  <label htmlFor="c-name" className="block text-xs uppercase tracking-[0.12em] text-[#5C5850] mb-1.5">
                    Name *
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full min-w-0 border border-[#DED6C6] bg-white px-4 py-3 text-base sm:text-sm min-h-[44px]"
                  />
                </div>
                <div>
                  <label htmlFor="c-email" className="block text-xs uppercase tracking-[0.12em] text-[#5C5850] mb-1.5">
                    Email *
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full min-w-0 border border-[#DED6C6] bg-white px-4 py-3 text-base sm:text-sm min-h-[44px]"
                  />
                </div>
                <div>
                  <label htmlFor="c-msg" className="block text-xs uppercase tracking-[0.12em] text-[#5C5850] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="c-msg"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full min-w-0 border border-[#DED6C6] bg-white px-4 py-3 text-base sm:text-sm resize-y"
                  />
                </div>
                {err && <p className="text-xs text-[#A15E45]" role="alert">{err}</p>}
                <button
                  type="submit"
                  className="bg-[#20382F] text-[#F5F0E7] hover:bg-[#A15E45] transition-colors px-8 py-3.5 text-xs tracking-[0.16em] uppercase cursor-pointer"
                >
                  Send Message (Demo)
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
