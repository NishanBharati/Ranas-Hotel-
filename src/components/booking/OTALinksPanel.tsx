import React from 'react';
import { ExternalLink, Info } from 'lucide-react';
import type { OTALinks } from '../../types/hospitality';
import { trackEvent } from '../../services/seo';
import { toSafeExternalUrl } from '../../utils/url';

interface OTALinksPanelProps {
  otaLinks: OTALinks;
  propertySlug: string;
  heading: string;
  note: string;
  unavailableLabel: string;
}

const PLATFORMS: { key: keyof OTALinks; label: string }[] = [
  { key: 'airbnbUrl', label: 'Airbnb' },
  { key: 'bookingComUrl', label: 'Booking.com' },
  { key: 'agodaUrl', label: 'Agoda' },
];

export const OTALinksPanel: React.FC<OTALinksPanelProps> = ({
  otaLinks,
  propertySlug,
  heading,
  note,
  unavailableLabel,
}) => {
  return (
    <div className="border border-[#DED6C6] bg-[#FAF7F2] p-6 md:p-8 space-y-5">
      <div>
        <h3 className="font-serif text-2xl text-[#1C1C1C]">{heading}</h3>
        <p className="text-xs text-[#5C5850] mt-1.5 leading-relaxed">{note}</p>
      </div>

      <div className="divide-y divide-[#DED6C6]">
        {PLATFORMS.map((platform) => {
          const url = toSafeExternalUrl(otaLinks[platform.key]);
          return (
            <div key={platform.key} className="py-4 flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-[#1C1C1C]">{platform.label}</span>
              {url ? (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('ota_outbound_click', {
                      platform: platform.label,
                      property: propertySlug,
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-[#20382F] hover:text-[#A15E45] transition-colors whitespace-nowrap"
                >
                  <span>Visit</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs text-[#5C5850]/80">
                  <Info className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{unavailableLabel}</span>
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
