import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export const RoofPenthouseIcon: React.FC<IconProps> = ({ size = 20, className, ...props }) => {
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
      {/* Outer Gable Roof Line */}
      <path d="M2 17L12 4L22 17" />
      
      {/* Structural roof truss horizontal tie */}
      <line x1="6" y1="12" x2="18" y2="12" />
      
      {/* Dormer / Penthouse window box */}
      <rect x="9" y="12" width="6" height="5" />
      <line x1="12" y1="12" x2="12" y2="17" />
      <line x1="9" y1="14.5" x2="15" y2="14.5" />

      {/* Ground slab support reference */}
      <line x1="2" y1="20" x2="22" y2="20" strokeDasharray="2,2" />
    </svg>
  );
};
