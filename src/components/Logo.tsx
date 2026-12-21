import React, { useId } from 'react';

interface LogoProps {
  compact?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ compact = false }) => {
  const uid = useId().replace(/:/g, '');
  const fillId = `cgShieldFill-${uid}`;
  const strokeId = `cgShieldStroke-${uid}`;

  return (
    <div className="flex items-center gap-2.5 shrink-0 select-none">
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id={fillId} x1="6" y1="3" x2="30" y2="33" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id={strokeId} x1="6" y1="3" x2="30" y2="33" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        <path
          d="M18 3L6 8V16.8C6 24.4 11.1 31.1 18 33C24.9 31.1 30 24.4 30 16.8V8L18 3Z"
          fill={`url(#${fillId})`}
          stroke={`url(#${strokeId})`}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M13 18.2L16.5 21.7L23.5 14.5"
          stroke="#22D3EE"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {!compact && (
        <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
          CyberGuard
        </span>
      )}
    </div>
  );
};
