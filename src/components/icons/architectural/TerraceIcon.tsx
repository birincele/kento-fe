import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export const TerraceIcon: React.FC<IconProps> = ({ size = 20, className, ...props }) => {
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
      {/* Terrace outer boundary */}
      <rect x="4" y="4" width="16" height="16" rx="1.5" />
      
      {/* Tiled Grid lines (CAD floor plan style) */}
      <line x1="4" y1="9" x2="20" y2="9" strokeWidth="0.75" strokeDasharray="2,2" />
      <line x1="4" y1="14" x2="20" y2="14" strokeWidth="0.75" strokeDasharray="2,2" />
      <line x1="9" y1="4" x2="9" y2="20" strokeWidth="0.75" strokeDasharray="2,2" />
      <line x1="14" y1="4" x2="14" y2="20" strokeWidth="0.75" strokeDasharray="2,2" />
      
      {/* Table & Parasol footprint */}
      <circle cx="14" cy="14" r="2.5" />
      <line x1="14" y1="11.5" x2="14" y2="16.5" />
      <line x1="11.5" y1="14" x2="16.5" y2="14" />
    </svg>
  );
};
