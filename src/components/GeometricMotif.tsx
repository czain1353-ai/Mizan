import React from 'react';

export const RubElHizbIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="6.5"
      y="6.5"
      width="19"
      height="19"
      rx="1.5"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <rect
      x="6.5"
      y="6.5"
      width="19"
      height="19"
      rx="1.5"
      transform="rotate(45 16 16)"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <circle cx="16" cy="16" r="2.2" fill="currentColor" />
  </svg>
);

export const GeometricDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`flex items-center gap-3 text-amber-800/35 dark:text-amber-400/25 ${className}`}
    aria-hidden="true"
  >
    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-current to-current" />
    <RubElHizbIcon className="w-4 h-4 shrink-0" />
    <div className="h-px flex-1 bg-gradient-to-l from-transparent via-current to-current" />
  </div>
);

export const AstrolabeDialTicks: React.FC<{ className?: string }> = ({ className = '' }) => {
  const ticks = Array.from({ length: 33 }, (_, i) => i * (360 / 33));
  return (
    <svg
      viewBox="0 0 220 220"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="110"
        cy="110"
        r="107"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeOpacity="0.18"
      />
      <circle
        cx="110"
        cy="110"
        r="102"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeOpacity="0.34"
      />
      <circle
        cx="110"
        cy="110"
        r="93"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeDasharray="2 4.5"
        strokeOpacity="0.35"
      />
      {ticks.map((deg, idx) => (
        <line
          key={deg}
          x1="110"
          y1="5"
          x2="110"
          y2={idx % 11 === 0 ? '15' : '10'}
          stroke="currentColor"
          strokeWidth={idx % 11 === 0 ? '1.8' : '1'}
          strokeOpacity={idx % 11 === 0 ? '0.75' : '0.35'}
          transform={`rotate(${deg} 110 110)`}
        />
      ))}
    </svg>
  );
};

export const CornerFiligree: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M2 2H26C14 2 2 14 2 26V2Z"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeOpacity="0.45"
    />
    <path
      d="M2 2H14C8 2 2 8 2 14V2Z"
      fill="currentColor"
      fillOpacity="0.18"
    />
  </svg>
);
