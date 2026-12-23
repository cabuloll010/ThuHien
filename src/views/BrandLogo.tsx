interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'h-7 w-7' }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left & Right open book pages */}
      <path
        d="M16 9.5C13.5 7.3 9.2 6.8 5 7.5C4.2 7.6 3.5 8.3 3.5 9.1V23.2C3.5 24.1 4.3 24.8 5.2 24.6C9.3 23.9 13.4 24.4 16 26.5C18.6 24.4 22.7 23.9 26.8 24.6C27.7 24.8 28.5 24.1 28.5 23.2V9.1C28.5 8.3 27.8 7.6 27 7.5C22.8 6.8 18.5 7.3 16 9.5Z"
        stroke="#1E293B"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Center spine */}
      <path
        d="M16 9.5V26.5"
        stroke="#B45309"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Bookmark / subtle page accent */}
      <path
        d="M20.5 7.4V14.5L22.5 13L24.5 14.5V7.3"
        stroke="#B45309"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Minimalist text lines on left page */}
      <path
        d="M7.5 12.2H12.5M7.5 15.8H12.5M7.5 19.4H11"
        stroke="#1E293B"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
    </svg>
  );
}
