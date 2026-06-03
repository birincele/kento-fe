import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export const ElevatorIcon: React.FC<IconProps> = ({ size = 20, className, ...props }) => {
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
      {/* Shaft outline */}
      <rect x="3" y="3" width="18" height="18" rx="2" />
      
      {/* Lift Car box */}
      <rect x="7" y="7" width="10" height="10" strokeDasharray="1,1" />

      {/* Lift Car door line split */}
      <line x1="12" y1="7" x2="12" y2="17" />
      
      {/* Up and Down small arrow indicators */}
      <path d="M12 1.5L9 4.5H15L12 1.5Z" fill="currentColor" stroke="none" />
      <path d="M12 22.5L9 19.5H15L12 22.5Z" fill="currentColor" stroke="none" />
    </svg>
  );
};
