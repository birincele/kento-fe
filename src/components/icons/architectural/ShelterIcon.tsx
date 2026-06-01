import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

/**
 * ShelterIcon — Underground emergency shelter / sığınak
 * Shows a shield for safety/protection, combined with a downward arrow
 * pointing to safety underground. Simple, bold, and highly recognizable at small sizes.
 */
export const ShelterIcon: React.FC<IconProps> = ({ size = 20, className, ...props }) => {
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
      {/* Protection/Safety Shield */}
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />

      {/* Downward Arrow to Safety Underground */}
      <path d="M12 8v6" strokeWidth={2} />
      <path d="M9 11l3 3 3-3" strokeWidth={2} />
    </svg>
  );
};
