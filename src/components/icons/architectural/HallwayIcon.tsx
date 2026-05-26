import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export const HallwayIcon: React.FC<IconProps> = ({ size = 20, className, ...props }) => {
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
      {/* Corridor partition walls */}
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />

      {/* Door swing arc 1 (Left door) */}
      <path d="M7 6V11" />
      <path d="M7 11C8.5 11 10 9.5 10 8" strokeDasharray="1.5,1.5" />
      <line x1="7" y1="6" x2="10" y2="8" />

      {/* Door swing arc 2 (Right door) */}
      <path d="M17 18V13" />
      <path d="M17 13C15.5 13 14 14.5 14 16" strokeDasharray="1.5,1.5" />
      <line x1="17" y1="18" x2="14" y2="16" />

      {/* Center path indicator line */}
      <line x1="3" y1="12" x2="21" y2="12" strokeDasharray="2,3" opacity="0.6" />
    </svg>
  );
};
