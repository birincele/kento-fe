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
      {/* Wheels/Tires (Top-down view rectangles on 4 corners) */}
      <rect x="4.25" y="5.5" width="1.5" height="3.5" rx="0.5" fill="currentColor" stroke="none" />
      <rect x="18.25" y="5.5" width="1.5" height="3.5" rx="0.5" fill="currentColor" stroke="none" />
      <rect x="4.25" y="15" width="1.5" height="3.5" rx="0.5" fill="currentColor" stroke="none" />
      <rect x="18.25" y="15" width="1.5" height="3.5" rx="0.5" fill="currentColor" stroke="none" />

      {/* Side Mirrors */}
      <path d="M5.75 9H4.5C4.2 9 4 8.8 4 8.5V8" />
      <path d="M18.25 9H19.5C19.8 9 20 8.8 20 8.5V8" />

      {/* Main Car Body Outline */}
      <rect x="5.75" y="3.5" width="12.5" height="17" rx="3" />

      {/* Windshield (Front Window) */}
      <path d="M7 8C7 8 9 7.25 12 7.25C15 7.25 17 8 17 8" />
      
      {/* Rear Window */}
      <path d="M7 16C7 16 9 16.5 12 16.5C15 16.5 17 16 17 16" />

      {/* Side Windows / Cabin lines */}
      <line x1="7" y1="8.25" x2="7" y2="15.75" />
      <line x1="17" y1="8.25" x2="17" y2="15.75" />

      {/* Bonnet/Hood Split Line */}
      <path d="M12 3.5V5.5" strokeDasharray="1,1" />

      {/* Boot/Trunk Line */}
      <line x1="8" y1="18.25" x2="16" y2="18.25" strokeDasharray="1,1" />
    </svg>
  );
};
