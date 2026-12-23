import { useState } from 'react';

interface BookCoverProps {
  title: string;
  author: string;
  publisher?: string;
  coverImage: string;
  className?: string;
  compact?: boolean;
}

interface EditorialPalette {
  bg: string;
  accent: string;
  text: string;
  subtext: string;
  border: string;
}

const EDITORIAL_PALETTES: Record<string, EditorialPalette> = {
  'editorial:forest-brass': {
    bg: '#1E293B',
    accent: '#D97706',
    text: '#FAF8F5',
    subtext: '#CBD5E1',
    border: '#334155',
  },
  'editorial:charcoal-ochre': {
    bg: '#272420',
    accent: '#D97706',
    text: '#FAF8F5',
    subtext: '#CBD5E1',
    border: '#443E37',
  },
  'editorial:linen-olive': {
    bg: '#EFE9DF',
    accent: '#B45309',
    text: '#1E293B',
    subtext: '#475569',
    border: '#D6CCBD',
  },
  'editorial:amber-clay': {
    bg: '#7C2D12',
    accent: '#FDE68A',
    text: '#FAF8F5',
    subtext: '#FED7AA',
    border: '#9A3412',
  },
  'editorial:slate-gold': {
    bg: '#293548',
    accent: '#F59E0B',
    text: '#FAF8F5',
    subtext: '#CBD5E1',
    border: '#475569',
  },
};

export function BookCover({
  title,
  author,
  publisher = 'Thư Hiên',
  coverImage,
  className = '',
  compact = false,
}: BookCoverProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const isEditorialToken = coverImage.startsWith('editorial:');
  const showFallback = !coverImage || isEditorialToken || imageFailed;

  if (!showFallback) {
    return (
      <div className={`relative overflow-hidden bg-[#F3EFE8] ${className}`}>
        {/* Realistic book spine highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3 bg-gradient-to-r from-black/20 via-white/10 to-transparent"
        />
        <img
          src={coverImage}
          alt={`Bìa sách ${title} — ${author}`}
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const palette =
    EDITORIAL_PALETTES[coverImage] ?? EDITORIAL_PALETTES['editorial:forest-brass'];

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden select-none ${className}`}
      style={{ backgroundColor: palette.bg, color: palette.text }}
      role="img"
      aria-label={`Bìa sách ${title} của tác giả ${author}`}
    >
      {/* Book spine crease & lighting */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-3 opacity-35"
        style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.5), rgba(255,255,255,0.12) 60%, transparent)' }}
      />
      <div
        className={`pointer-events-none absolute ${compact ? 'inset-1.5' : 'inset-3.5'} border`}
        style={{ borderColor: palette.border }}
      />

      {!compact ? (
        <div className="relative z-10 flex h-full flex-col justify-between p-6">
          <div className="flex items-center justify-between text-[10px] tracking-[0.18em] uppercase">
            <span style={{ color: palette.accent }}>{publisher}</span>
          </div>

          <div className="my-auto flex flex-col items-center text-center">
            <svg
              width="34"
              height="34"
              viewBox="0 0 36 36"
              fill="none"
              aria-hidden="true"
              className="mb-4"
            >
              <circle cx="18" cy="18" r="16" stroke={palette.accent} strokeWidth="1.2" />
              <path
                d="M18 8V28M18 14C14 14 11.5 11.5 11 9.5M18 19C22 19 24.5 16.5 25 14.5M18 24C14.5 24 12.5 22 12 20"
                stroke={palette.accent}
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>

            <p className="font-editorial text-lg leading-snug font-semibold text-balance">
              {title}
            </p>
            <div
              className="my-3 h-px w-10"
              style={{ backgroundColor: palette.accent }}
            />
            <p className="text-xs font-medium" style={{ color: palette.subtext }}>
              {author}
            </p>
          </div>

          <div
            className="text-center text-[10px] tracking-[0.14em] uppercase"
            style={{ color: palette.subtext }}
          >
            Ấn bản chọn lọc
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex h-full items-center justify-center p-2 text-center">
          <span className="font-editorial line-clamp-3 text-[10px] leading-tight font-semibold">
            {title}
          </span>
        </div>
      )}
    </div>
  );
}
