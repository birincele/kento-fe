import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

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
      {/* Octagon heavy concrete enclosure */}
      <polygon points="8,3 16,3 21,8 21,16 16,21 8,21 3,16 3,8" />
      
      {/* Inner circular safety room */}
      <circle cx="12" cy="12" r="5" strokeDasharray="2,1" />
      
      {/* Structural cross reinforcement bars */}
      <line x1="8.5" y1="8.5" x2="15.5" y2="15.5" />
      <line x1="15.5" y1="8.5" x2="8.5" y2="15.5" />
    </svg>
  );
};
