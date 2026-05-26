import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export const TechnicalRoomIcon: React.FC<IconProps> = ({ size = 20, className, ...props }) => {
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
      {/* Outer panel enclosure */}
      <rect x="4" y="3" width="16" height="18" rx="1" />
      
      {/* Circular dial indicators */}
      <circle cx="9" cy="8" r="2.5" />
      <path d="M9 8L10.5 6.5" />

      <circle cx="15" cy="8" r="2.5" />
      <path d="M15 8L13.5 6.5" />

      {/* Schematic circuit horizontal terminals */}
      <line x1="7" y1="13" x2="17" y2="13" />
      <line x1="7" y1="16" x2="17" y2="16" />
      
      {/* Vertical jumpers / contacts */}
      <circle cx="9" cy="13" r="0.75" fill="currentColor" />
      <circle cx="15" cy="16" r="0.75" fill="currentColor" />
      
      <path d="M9 13.75V15.25" />
      <path d="M15 13.75V15.25" />
    </svg>
  );
};
