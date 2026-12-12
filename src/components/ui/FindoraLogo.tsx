interface FindoraLogoProps {
  size?: number;
  className?: string;
}

export function FindoraLogo({ size = 32, className = '' }: FindoraLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#0B0B0C" />
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="14.5"
        stroke="#C6F432"
        strokeOpacity="0.45"
        strokeWidth="2.5"
      />
      <path
        d="M17 20C21 14.5 26.5 12 32 12C43 12 52 20.8 52 31.8"
        stroke="#C6F432"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />
      <path
        d="M32 17C24.268 17 18 23.268 18 31C18 40.5 32 52 32 52C32 52 46 40.5 46 31C46 23.268 39.732 17 32 17Z"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M32 24.5L33.8 29.2L38.5 31L33.8 32.8L32 37.5L30.2 32.8L25.5 31L30.2 29.2L32 24.5Z"
        fill="#C6F432"
      />
    </svg>
  );
}
