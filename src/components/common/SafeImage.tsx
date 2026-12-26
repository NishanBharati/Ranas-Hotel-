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
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  containerClassName = 'relative overflow-hidden bg-[#20382F]/10',
  loading = 'lazy',
  fetchPriority,
  objectPosition,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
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

  return (
    <div className={containerClassName}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding={loading === 'eager' ? 'sync' : 'async'}
        fetchPriority={fetchPriority}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
        style={objectPosition ? { objectPosition } : undefined}
      />
    </div>
  );
};
