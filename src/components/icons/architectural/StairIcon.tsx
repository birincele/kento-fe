import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export const StairIcon: React.FC<IconProps> = ({ size = 20, className, ...props }) => {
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
      {/* Outer boundary lines (Two horizontal parallel lines) */}
      <line x1="3" y1="7" x2="21" y2="7" />
      <line x1="3" y1="17" x2="21" y2="17" />
      
      {/* Stair Treads (Vertical step division lines) */}
      <line x1="6" y1="7" x2="6" y2="17" />
      <line x1="10" y1="7" x2="10" y2="17" />
      <line x1="14" y1="7" x2="14" y2="17" />
      <line x1="18" y1="7" x2="18" y2="17" />

      {/* Direction Arrow (Horizontal blueprint arrow showing up direction) */}
      <path d="M3 12H19" strokeDasharray="1,1" />
      <path d="M19 12H21" />
      <path d="M18 9L21 12L18 15" />
      
      {/* Start indicator circle on left */}
      <circle cx="3" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
};
