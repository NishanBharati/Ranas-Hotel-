import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { useRanas } from '../../context/RanasContext';
import type { EnquiryStatus } from '../../types/hospitality';
import {
  ConfirmDeleteButton,
  EnquiryStatusLabel,
  FieldLabel,
  INPUT_CLASS,
  SECONDARY_BTN,
  SELECT_CLASS,
  SectionHintBanner,
  csvCell,
  isValidOptionalHttpUrl,
} from './AdminUI';

interface FlashProps {
  onFlash: (msg: string) => void;
}

/* -------------------------------------------------------------------------- */
/*                              BOOKING ENQUIRIES                             */
/* -------------------------------------------------------------------------- */
export const EnquiriesManager: React.FC<FlashProps> = ({ onFlash }) => {
  const { data, updateEnquiryStatus, deleteEnquiry } = useRanas();
  const [search, setSearch] = useState('');
  const [propFilter, setPropFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | EnquiryStatus>('all');

  const counts = useMemo(() => {
    return {
      all: data.enquiries.length,
      pending: data.enquiries.filter((e) => e.status === 'pending').length,
      contacted: data.enquiries.filter((e) => e.status === 'contacted').length,
      confirmed_manually: data.enquiries.filter((e) => e.status === 'confirmed_manually').length,
      cancelled: data.enquiries.filter((e) => e.status === 'cancelled').length,
    };
  }, [data.enquiries]);

  const filtered = useMemo(() => {
    return data.enquiries.filter((e) => {
      if (propFilter !== 'all' && e.propertyId !== propFilter) return false;
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          e.guestName.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.phone.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q) ||
          e.propertyName.toLowerCase().includes(q) ||
          (e.unitName || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [data.enquiries, propFilter, statusFilter, search]);

  const exportCsv = () => {
    const header = [
      'ID',
      'Created',
      'Status',
      'Property',
      'Unit',
      'Check-In',
      'Check-Out',
      'Nights',
      'Adults',
      'Children',
      'Guest Name',
      'Email',
      'Phone',
      'Estimated USD (Demo)',
      'Special Requests',
    ];
    const rows = filtered.map((e) => [
      e.id,
      e.createdAt,
      e.status,
      e.propertyName,
      e.unitName || '',
      e.checkIn,
      e.checkOut,
      e.nights,
      e.adults,
      e.children,
      e.guestName,
      e.email,
      e.phone,
      e.estimatedCostUSD ?? '',
      e.specialRequests,
    ]);
    const csv = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ranas-stay-demo-enquiries.csv';
    link.click();
    URL.revokeObjectURL(url);
    onFlash(`Exported ${filtered.length} demo enquiries as CSV.`);
  };

  return (
    <div className="space-y-6">
      <SectionHintBanner title="Local Demo Queue — Not Live Reservations" tone="warning">
        Enquiries submitted on the website are stored only inside this browser&apos;s localStorage.
        Do not enter real customer personal data in this unauthenticated demonstration dashboard.
      </SectionHintBanner>

      {/* Quick Status Filters */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {(
          [
            { key: 'all', label: 'All Enquiries', value: counts.all },
            { key: 'pending', label: 'Pending', value: counts.pending },
            { key: 'contacted', label: 'Contacted', value: counts.contacted },
            { key: 'confirmed_manually', label: 'Confirmed', value: counts.confirmed_manually },
            { key: 'cancelled', label: 'Cancelled', value: counts.cancelled },
          ] as const
        ).map((item) => {
          const active = statusFilter === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setStatusFilter(item.key)}
              className={`border p-4 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-[#20382F] bg-[#20382F] text-[#F5F0E7]'
                  : 'border-[#DED6C6] bg-white text-[#1C1C1C] hover:border-[#20382F]'
              }`}
            >
              <span className={`block text-[10px] uppercase tracking-[0.14em] ${active ? 'text-[#C9A978]' : 'text-[#5C5850]'}`}>
                {item.label}
              </span>
              <span className="font-serif text-3xl tabular-nums block mt-1">{item.value}</span>
            </button>
          );
        })}
      </div>

      {/* Filters & Export */}
      <div className="flex flex-wrap gap-3 items-center">
        <input
          type="search"
          aria-label="Search enquiries"
          placeholder="Search guest, email, phone, unit, or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-[#DED6C6] bg-white px-4 py-2.5 text-sm flex-1 min-w-[220px]"
        />
        <select
          aria-label="Filter by property"
          value={propFilter}
          onChange={(e) => setPropFilter(e.target.value)}
          className="border border-[#DED6C6] bg-white px-4 py-2.5 text-sm"
        >
          <option value="all">All Properties</option>
          {data.properties.map((p) => (
            <option key={p.id} value={p.id}>{p.displayName}</option>
          ))}
        </select>
        <button type="button" onClick={exportCsv} disabled={filtered.length === 0} className={SECONDARY_BTN}>
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="bg-white border border-[#DED6C6] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#DED6C6] bg-[#F5F0E7] text-[11px] uppercase tracking-[0.12em] text-[#5C5850]">
            <tr>
              <th className="p-4">Guest &amp; Reference</th>
              <th className="p-4">Property &amp; Unit</th>
              <th className="p-4">Dates &amp; Guests</th>
              <th className="p-4">Status</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DED6C6]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-10 text-center text-sm text-[#5C5850]">
                  No demo enquiries match your current filters.
                </td>
              </tr>
            ) : (
              filtered.map((enq) => (
                <tr key={enq.id} className="align-top">
                  <td className="p-4 space-y-0.5">
                    <p className="font-medium text-[#1C1C1C]">{enq.guestName}</p>
                    <p className="text-xs text-[#A15E45] tabular-nums">{enq.id} · Demo Local</p>
                    <p className="text-xs text-[#5C5850]">{enq.email}</p>
                    <p className="text-xs text-[#5C5850] tabular-nums">{enq.phone}</p>
                  </td>
                  <td className="p-4 text-xs space-y-1">
                    <p className="font-medium text-[#1C1C1C]">{enq.propertyName}</p>
                    <p className="text-[#5C5850]">{enq.unitName || 'Any available unit'}</p>
                    {enq.specialRequests && (
                      <p className="text-[#5C5850] italic max-w-xs pt-1">“{enq.specialRequests}”</p>
                    )}
                  </td>
                  <td className="p-4 text-xs tabular-nums whitespace-nowrap space-y-1">
                    <p className="text-[#1C1C1C]">
                      {enq.checkIn} → {enq.checkOut} ({enq.nights}n)
                    </p>
                    <p className="text-[#5C5850]">
                      {enq.adults} adults{enq.children > 0 ? `, ${enq.children} children` : ''}
                    </p>
                    {enq.estimatedCostUSD !== null && (
                      <p className="text-[#20382F]">${enq.estimatedCostUSD} (demo est.)</p>
                    )}
                  </td>
                  <td className="p-4">
                    <select
                      aria-label={`Status for ${enq.id}`}
                      value={enq.status}
                      onChange={(e) => {
                        const next = e.target.value as EnquiryStatus;
                        updateEnquiryStatus(enq.id, next);
                        onFlash(`Marked ${enq.id} as ${EnquiryStatusLabel[next]}.`);
                      }}
                      className={SELECT_CLASS}
                    >
                      {(Object.keys(EnquiryStatusLabel) as EnquiryStatus[]).map((st) => (
                        <option key={st} value={st}>{EnquiryStatusLabel[st]}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4">
                    <ConfirmDeleteButton
                      compact
                      onConfirm={() => {
                        deleteEnquiry(enq.id);
                        onFlash(`Deleted enquiry ${enq.id}.`);
                      }}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                             SOCIAL MEDIA LINKS                             */
/* -------------------------------------------------------------------------- */
export const SocialLinksManager: React.FC<FlashProps> = () => {
  const { data, updateProperty, updateSettings } = useRanas();

  return (
    <div className="space-y-6">
      <SectionHintBanner title="Official Accounts Only">
        Leave any profile blank if not yet verified — the public website hides unconfigured social
        buttons instead of linking to placeholders.
      </SectionHintBanner>

      {/* Parent Brand Socials */}
      <div className="bg-white border border-[#DED6C6] p-6 space-y-4">
        <h2 className="font-serif text-2xl">RANAS STAY — Brand Channels</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(['facebook', 'instagram', 'tiktok', 'youtube', 'whatsapp'] as const).map((k) => {
            const val = data.settings.socialLinks[k];
            const invalid = k !== 'whatsapp' && !isValidOptionalHttpUrl(val);
            return (
              <div key={k}>
                <FieldLabel>{k}</FieldLabel>
                <input
                  type="text"
                  placeholder={k === 'whatsapp' ? '+977 ...' : 'https://...'}
                  value={val}
                  onChange={(e) =>
                    updateSettings({
                      socialLinks: { ...data.settings.socialLinks, [k]: e.target.value },
                    })
                  }
                  className={INPUT_CLASS}
                />
                {invalid && <p className="text-xs text-[#A15E45] mt-1">Use a valid https:// URL.</p>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Per-property Socials */}
      {data.properties.map((prop) => (
        <div key={prop.id} className="bg-white border border-[#DED6C6] p-6 space-y-4">
          <h2 className="font-serif text-2xl">{prop.displayName}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(['facebook', 'instagram', 'tiktok', 'youtube', 'whatsapp'] as const).map((k) => {
              const val = prop.socialLinks[k];
              const invalid = k !== 'whatsapp' && !isValidOptionalHttpUrl(val);
              return (
                <div key={k}>
                  <FieldLabel>{k}</FieldLabel>
                  <input
                    type="text"
                    placeholder={k === 'whatsapp' ? '+977 ...' : 'https://...'}
                    value={val}
                    onChange={(e) =>
                      updateProperty(prop.id, {
                        socialLinks: { ...prop.socialLinks, [k]: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                  {invalid && <p className="text-xs text-[#A15E45] mt-1">Use a valid https:// URL.</p>}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                             OTA BOOKING LINKS                              */
/* -------------------------------------------------------------------------- */
export const OTALinksManager: React.FC<FlashProps> = () => {
  const { data, updateProperty, updateUnit } = useRanas();

  return (
    <div className="space-y-6">
      <SectionHintBanner title="Direct External Listing URLs">
        Add verified Airbnb, Booking.com, or Agoda URLs per property—or set custom URLs for
        individual rooms/apartments. Blank URLs display honestly as &ldquo;Not yet connected&rdquo;
        on the public site.
      </SectionHintBanner>

      {data.properties.map((prop) => {
        const units = data.units.filter((u) => u.propertyId === prop.id);
        return (
          <div key={prop.id} className="bg-white border border-[#DED6C6] p-6 space-y-6">
            <h2 className="font-serif text-2xl">{prop.displayName}</h2>

            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#A15E45] mb-3">
                Property-Level Defaults
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(['airbnbUrl', 'bookingComUrl', 'agodaUrl'] as const).map((k) => {
                  const val = prop.otaLinks[k];
                  const invalid = !isValidOptionalHttpUrl(val);
                  return (
                    <div key={k}>
                      <FieldLabel>{k === 'bookingComUrl' ? 'Booking.com' : k.replace('Url', '')}</FieldLabel>
                      <input
                        type="url"
                        placeholder="https://..."
                        value={val}
                        onChange={(e) =>
                          updateProperty(prop.id, {
                            otaLinks: { ...prop.otaLinks, [k]: e.target.value },
                          })
                        }
                        className={INPUT_CLASS}
                      />
                      {invalid && <p className="text-xs text-[#A15E45] mt-1">Use a valid https:// URL.</p>}
                    </div>
                  );
                })}
              </div>
            </div>

            {units.length > 0 && (
              <div className="pt-5 border-t border-[#DED6C6] space-y-3">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#5C5850]">
                  Optional Room / Apartment Overrides
                </p>
                {units.map((unit) => (
                  <div key={unit.id} className="bg-[#FAF7F2] border border-[#DED6C6] p-4 space-y-2.5">
                    <p className="text-xs font-medium text-[#1C1C1C]">{unit.name.en}</p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {(['airbnbUrl', 'bookingComUrl', 'agodaUrl'] as const).map((k) => {
                        const val = unit.otaLinks[k];
                        const invalid = !isValidOptionalHttpUrl(val);
                        return (
                          <div key={k}>
                            <input
                              type="url"
                              aria-label={`${unit.name.en} ${k}`}
                              placeholder={`${k === 'bookingComUrl' ? 'Booking.com' : k.replace('Url', '')} URL`}
                              value={val}
                              onChange={(e) =>
                                updateUnit(unit.id, {
                                  otaLinks: { ...unit.otaLinks, [k]: e.target.value },
                                })
                              }
                              className={`${INPUT_CLASS} py-1.5 text-xs`}
                            />
                            {invalid && <p className="text-[11px] text-[#A15E45] mt-0.5">Invalid URL</p>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
