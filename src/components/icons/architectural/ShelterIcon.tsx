import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

/**
 * ShelterIcon — Underground emergency shelter / sığınak
 * Shows a ground line, an above-ground house, and an underground basement room
 * with a clear downward arrow pointing to it. Simple, bold, and highly recognizable.
 */
export const ShelterIcon: React.FC<IconProps> = ({ size = 20, className, ...props }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Ground line */}
      <line x1="2" y1="14" x2="22" y2="14" strokeWidth={2} />

      {/* Above ground house outline */}
      <path d="M6 14V8l6-4 6 4v6" />

      {/* Underground shelter room */}
      <rect x="7" y="14" width="10" height="6" rx="1" fill="currentColor" fillOpacity="0.1" />

      {/* Downward entry arrow */}
      <path d="M12 7v8" strokeWidth={2} />
      <path d="M9 12l3 3 3-3" strokeWidth={2} />
    </svg>
  );
};
