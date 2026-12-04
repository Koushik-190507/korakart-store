import { useState } from 'react';
import { Package } from 'lucide-react';

export default function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackLabel = 'Banyan & Volt',
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFECE6] text-zinc-500 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="w-7 h-7 mb-2 text-zinc-400 stroke-[1.5]" />
        <span className="text-[11px] font-medium tracking-wider uppercase text-zinc-500 px-3 text-center">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
