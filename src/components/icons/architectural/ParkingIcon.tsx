import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

/**
 * ParkingIcon — Modern, clean parking sign symbol.
 * A rounded square enclosing a bold, clear capital letter "P".
 * High contrast, minimal clutter, instantly recognizable at any size.
 */
export const ParkingIcon: React.FC<IconProps> = ({ size = 20, className, ...props }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Parking sign square border */}
      <rect x="3" y="3" width="18" height="18" rx="4" strokeWidth={2} />
      
      {/* Bold capital letter P */}
      <path d="M9 16V8h4.5a2.5 2.5 0 0 1 0 5H9" strokeWidth={2.5} />
    </svg>
  );
};
