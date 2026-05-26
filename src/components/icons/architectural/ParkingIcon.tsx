import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export const ParkingIcon: React.FC<IconProps> = ({ size = 20, className, ...props }) => {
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
      {/* Parking Slot guide lines (slanted bay lines) */}
      <line x1="2" y1="21" x2="8" y2="3" />
      <line x1="10" y1="21" x2="16" y2="3" />
      <line x1="18" y1="21" x2="22" y2="9" strokeDasharray="1,1" />

      {/* Wheel Stop bars */}
      <line x1="4.5" y1="6" x2="7.5" y2="7" strokeWidth="2" />
      <line x1="12.5" y1="6" x2="15.5" y2="7" strokeWidth="2" />

      {/* 'P' Sign Symbol */}
      <rect x="13" y="12" width="8" height="9" rx="1" fill="white" strokeWidth="1.25" />
      <path d="M16 18V14H18.5C19.3 14 20 14.7 20 15.5C20 16.3 19.3 17 18.5 17H16" />
    </svg>
  );
};
