import React, { useEffect, useState } from 'react';
import { Mountain } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
  objectPosition?: string;
  sizes?: string;
}

const BUNDLED_JPG = /^(\/src\/assets\/images)\/([^/]+)\.jpg$/;

/** WebP variants live beside each bundled JPG in images/webp/ as `{name}-{480|800|full}.webp`. */
function webpSrcSet(src?: string): string | undefined {
  const match = src?.match(BUNDLED_JPG);
  if (!match) return undefined;
  const base = `${match[1]}/webp/${match[2]}`;
  return `${base}-480.webp 480w, ${base}-800.webp 800w, ${base}-full.webp 1376w`;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  containerClassName = 'relative overflow-hidden bg-[#20382F]/10',
  loading = 'lazy',
  fetchPriority,
  objectPosition,
  sizes = '(min-width: 1024px) 60vw, 100vw',
}) => {
  const [failed, setFailed] = useState(false);
  const [variantsFailed, setVariantsFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    setVariantsFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`${containerClassName} flex flex-col items-center justify-center bg-gradient-to-br from-[#20382F] to-[#152620] text-[#F5F0E7]/80 p-6 text-center`}
        role="img"
        aria-label={alt}
      >
        <Mountain className="w-8 h-8 mb-2 stroke-[1.2] text-[#B18B55]" aria-hidden="true" />
        <span className="font-serif text-lg tracking-wide">RANAS STAY</span>
        <span className="text-xs text-[#F5F0E7]/60 mt-1 max-w-[22ch] line-clamp-2">{alt}</span>
      </div>
    );
  }

  const srcSet = variantsFailed ? undefined : webpSrcSet(src);

  return (
    <div className={containerClassName}>
      <img
        // sizes/srcSet precede src so Safari never starts fetching the full JPG first
        sizes={srcSet ? sizes : undefined}
        srcSet={srcSet}
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
        referrerPolicy="no-referrer"
        // A JPG added without WebP variants falls back to the JPG itself before the placeholder
        onError={() => (srcSet ? setVariantsFailed(true) : setFailed(true))}
        className={className}
        style={objectPosition ? { objectPosition } : undefined}
      />
    </div>
  );
};
