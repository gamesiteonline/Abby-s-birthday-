interface BalloonProps {
  color: string;
  highlight: string;
  className?: string;
}

export function PastelBalloon({ color, highlight, className = '' }: BalloonProps) {
  return (
    <svg
      viewBox="0 0 80 130"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Balloon string */}
      <path
        d="M40 76 C37 92, 45 104, 39 128"
        stroke="#D8B4C8"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Balloon knot */}
      <path d="M36 74 L44 74 L40 78 Z" fill={color} />
      {/* Balloon body */}
      <ellipse cx="40" cy="40" rx="28" ry="34" fill={color} />
      {/* Soft specular highlight */}
      <ellipse
        cx="29"
        cy="27"
        rx="6"
        ry="11"
        transform="rotate(-22 29 27)"
        fill={highlight}
        opacity="0.7"
      />
    </svg>
  );
}

interface BlossomProps {
  petalColor?: string;
  centerColor?: string;
  className?: string;
}

export function DelicateBlossom({
  petalColor = '#FBCFE8',
  centerColor = '#FBBF24',
  className = '',
}: BlossomProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <circle cx="32" cy="15" r="10" fill={petalColor} />
      <circle cx="48" cy="27" r="10" fill={petalColor} />
      <circle cx="42" cy="46" r="10" fill={petalColor} />
      <circle cx="22" cy="46" r="10" fill={petalColor} />
      <circle cx="16" cy="27" r="10" fill={petalColor} />
      <circle cx="32" cy="32" r="8" fill={centerColor} />
    </svg>
  );
}

export function TwinkleStar({
  color = '#FBBF24',
  className = '',
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
      <path
        d="M20 2 L23.8 15.2 L37 20 L23.8 24.8 L20 38 L16.2 24.8 L3 20 L16.2 15.2 Z"
        fill={color}
      />
    </svg>
  );
}
