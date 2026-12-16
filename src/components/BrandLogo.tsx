interface BrandLogoProps {
  variant?: "dark" | "light";
  compact?: boolean;
}

export function BrandLogo({ variant = "dark", compact = false }: BrandLogoProps) {
  const textColor = variant === "light" ? "text-[#FAF8F5]" : "text-[#1A1615]";
  const subColor = variant === "light" ? "text-[#FAF8F5]/70" : "text-[#1A1615]/65";
  const ringStroke = variant === "light" ? "#D4AF37" : "#1A1615";
  const emblemFill = variant === "light" ? "#1A1615" : "#1A1615";

  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 select-none">
      <span
        className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#D4AF37]/60 bg-[#1A1615]"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
        >
          <rect
            x="2.5"
            y="2.5"
            width="31"
            height="31"
            rx="1.5"
            stroke={ringStroke === "#1A1615" ? "#D4AF37" : ringStroke}
            strokeOpacity="0.45"
            strokeWidth="0.75"
          />
          <path
            d="M18 6.5C12.75 6.5 8.5 11.2 8.5 17.5C8.5 23.8 12.75 29.5 18 29.5C23.25 29.5 27.5 23.8 27.5 17.5C27.5 11.2 23.25 6.5 18 6.5Z"
            fill={emblemFill}
            stroke="#D4AF37"
            strokeWidth="1.35"
          />
          <path
            d="M18.2 7.5C15.9 12.1 20.6 16.5 17.8 22.1C16.9 23.9 17.1 26.4 18 28.5"
            stroke="#D4AF37"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M12.5 11.2L14.2 12.4M23.5 24.8L21.8 23.6"
            stroke="#D4AF37"
            strokeWidth="0.9"
            strokeLinecap="round"
            strokeOpacity="0.7"
          />
        </svg>
      </span>

      {compact ? (
        <span
          className={`font-serif text-xl sm:text-2xl font-semibold tracking-tight leading-none ${textColor}`}
        >
          Ruang Sajak
        </span>
      ) : (
        <span className="flex flex-col">
          <span
            className={`font-serif text-2xl font-semibold tracking-tight leading-none ${textColor}`}
          >
            Ruang Sajak
          </span>
          <span
            className={`mt-1 text-[11px] font-medium tracking-[0.2em] uppercase ${subColor}`}
          >
            Coffee &amp; Roastery
          </span>
        </span>
      )}
    </span>
  );
}
