import React, { useState } from 'react';
import { Navigation, ExternalLink, Info } from 'lucide-react';
import type { MapConfig, Language } from '../../types/hospitality';
import { toSafeExternalUrl } from '../../utils/url';

interface MapSectionProps {
  propertyName: string;
  mapConfig: MapConfig;
  language: Language;
  labels: {
    loadMap: string;
    viewOnMap: string;
    getDirections: string;
    mapDemoNotice: string;
  };
  accentClass?: string;
}

export const MapSection: React.FC<MapSectionProps> = ({
  propertyName,
  mapConfig,
  language,
  labels,
  accentClass = 'bg-[#20382F]',
}) => {
  const [mapLoaded, setMapLoaded] = useState(false);

  const encodedQuery = encodeURIComponent(mapConfig.areaQuery || propertyName);
  const iframeSrc =
    toSafeExternalUrl(mapConfig.embedUrl) ||
    `https://maps.google.com/maps?q=${encodedQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  const externalViewUrl =
    toSafeExternalUrl(mapConfig.externalUrl) ||
    `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;

  const directionsUrl =
    toSafeExternalUrl(mapConfig.directionsUrl) ||
    `https://www.google.com/maps/dir/?api=1&destination=${encodedQuery}`;

  return (
    <div className="border border-[#DED6C6] bg-[#F5F0E7]">
      <div className="relative aspect-[4/3] sm:aspect-[16/9] w-full overflow-hidden bg-[#EAE2D3]">
        {mapLoaded ? (
          <iframe
            title={`${propertyName} — ${mapConfig.label[language]}`}
            src={iframeSrc}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-5 sm:p-8 text-center bg-[#EAE2D3]/75 relative">
            {/* Subtle architectural coordinate hairlines */}
            <div className="absolute inset-0 pointer-events-none opacity-25">
              <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[#20382F]" />
              <div className="absolute top-1/2 left-0 right-0 h-px bg-[#20382F]" />
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full border border-[#20382F]" />
            </div>
            <div className="relative z-10 space-y-2 max-w-md">
              <p className="font-serif text-2xl md:text-3xl text-[#1C1C1C]">{propertyName}</p>
              <p className="text-xs text-[#5C5850] pb-4">{mapConfig.label[language]}</p>
              <button
                type="button"
                onClick={() => setMapLoaded(true)}
                className={`${accentClass} text-[#F5F0E7] px-7 min-h-[44px] text-[11px] tracking-[0.2em] uppercase hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap`}
              >
                {labels.loadMap}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-[#DED6C6] bg-[#FAF7F2]">
        <div className="flex items-start gap-2 text-xs text-[#5C5850] max-w-lg">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#A15E45]" aria-hidden="true" />
          <span>
            {mapConfig.isVerifiedExactPin
              ? mapConfig.label[language]
              : labels.mapDemoNotice}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 shrink-0">
          <a
            href={externalViewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[44px] text-[11px] tracking-[0.14em] uppercase text-[#1C1C1C] hover:text-[#A15E45] transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{labels.viewOnMap}</span>
          </a>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[44px] text-[11px] tracking-[0.14em] uppercase text-[#20382F] hover:text-[#A15E45] transition-colors whitespace-nowrap"
          >
            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{labels.getDirections}</span>
          </a>
        </div>
      </div>
    </div>
  );
};
