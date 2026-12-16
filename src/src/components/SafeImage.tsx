import { useEffect, useState } from "react";
import { Coffee } from "lucide-react";

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  fallbackTitle?: string;
  loading?: "eager" | "lazy";
}

export function SafeImage({
  src,
  alt,
  className = "h-full w-full object-cover",
  containerClassName = "",
  fallbackTitle,
  loading = "lazy",
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#231D1B] via-[#1A1615] to-[#2C241E] p-6 text-center text-[#FAF8F5] ${containerClassName}`}
        role="img"
        aria-label={alt}
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-sm border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#D4AF37]">
          <Coffee className="h-5 w-5" />
        </div>
        <p className="font-serif text-lg font-medium tracking-tight text-[#FAF8F5]">
          {fallbackTitle || alt}
        </p>
        <p className="mt-1 text-xs text-[#FAF8F5]/60">Ruang Sajak Roastery Archive</p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#ECE6DC] ${containerClassName}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={className}
      />
    </div>
  );
}
