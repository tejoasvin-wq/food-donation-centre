interface BrandMarkProps {
  tone?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

export function BrandMark({ tone = 'dark', size = 'md' }: BrandMarkProps) {
  const iconSize = size === 'sm' ? 28 : size === 'lg' ? 38 : 32;
  const textSize = size === 'sm' ? '1.15rem' : size === 'lg' ? '1.6rem' : '1.35rem';
  const wordColor = tone === 'light' ? 'var(--color-cream-50)' : 'var(--color-forest-900)';
  const bgFill = tone === 'light' ? '#A3E635' : '#113826';
  const archOuter = tone === 'light' ? '#0B2418' : '#FCF9F4';
  const archInner = tone === 'light' ? '#1A4E36' : '#A3E635';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size === 'sm' ? '0.5rem' : '0.625rem',
        lineHeight: 1,
      }}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <rect width="32" height="32" rx="8" fill={bgFill} />
        <path
          d="M7.5 22V13.2a8.5 8.5 0 0 1 17 0V22"
          stroke={archOuter}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M12 22v-5.6a4 4 0 0 1 8 0V22"
          stroke={archInner}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line x1="6.5" y1="22" x2="25.5" y2="22" stroke={archOuter} strokeWidth="2.3" strokeLinecap="round" />
      </svg>
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: textSize,
          letterSpacing: '-0.035em',
          color: wordColor,
        }}
      >
        Larder
      </span>
    </span>
  );
}
