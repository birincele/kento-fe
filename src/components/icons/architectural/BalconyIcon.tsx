import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export const BalconyIcon: React.FC<IconProps> = ({ size = 20, className, ...props }) => {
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
      {/* Wall line */}
      <line x1="2" y1="17" x2="22" y2="17" strokeWidth="2" />
      
      {/* Balcony Slab / Projection */}
      <rect x="5" y="8" width="14" height="9" rx="1" />
      
      {/* Railing lines (blueprint style CAD railing) */}
      <line x1="7" y1="11" x2="17" y2="11" />
      <line x1="7" y1="8" x2="7" y2="17" />
      <line x1="17" y1="8" x2="17" y2="17" />
      
      {/* Vertical pickets */}
      <line x1="10" y1="11" x2="10" y2="17" strokeDasharray="1,2" />
      <line x1="14" y1="11" x2="14" y2="17" strokeDasharray="1,2" />
    </svg>
  );
};
