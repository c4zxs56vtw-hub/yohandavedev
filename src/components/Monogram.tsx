interface MonogramProps {
  className?: string;
  inverted?: boolean;
}

export function Monogram({ className = 'w-9 h-9', inverted = false }: MonogramProps) {
  const bg = inverted ? '#F5F4EF' : '#141414';
  const strokeMain = inverted ? '#141414' : '#F5F4EF';
  const borderStroke = inverted ? 'rgba(20,20,20,0.2)' : 'rgba(245,244,239,0.2)';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" fill={bg} />
      <rect x="6" y="6" width="52" height="52" stroke={borderStroke} strokeWidth="1.5" />
      <circle cx="23.5" cy="32" r="10.5" stroke={strokeMain} strokeWidth="3.5" />
      <path
        d="M36 21.5H42.5C48.5751 21.5 53.5 26.4249 53.5 32.5C53.5 38.5751 48.5751 43.5 42.5 43.5H36V21.5Z"
        stroke="#D2F65A"
        strokeWidth="3.5"
      />
      <rect x="49" y="12" width="4" height="4" fill="#D2F65A" />
    </svg>
  );
}
