'use client';

import { useState } from 'react';

interface OrgLogoProps {
  name: string;
  color: string;
  initials: string;
  logoUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizes = {
  sm: { container: 'w-9 h-9', text: 'text-[9px]' },
  md: { container: 'w-12 h-12', text: 'text-xs' },
  lg: { container: 'w-16 h-16 rounded-xl', text: 'text-sm' },
};

export default function OrgLogo({ name, color, initials, logoUrl, size = 'md' }: OrgLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const { container, text } = sizes[size];

  if (logoUrl && !imgFailed) {
    return (
      <div
        className={`${container} rounded-xl flex items-center justify-center shrink-0 bg-white border border-gray-100 p-2 shadow-sm hover:shadow-md transition-shadow`}
        title={name}
      >
        <img
          src={logoUrl}
          alt={name}
          className="w-full h-full object-contain"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <div
      className={`${container} rounded-xl flex items-center justify-center shrink-0 font-bold text-white ${text} text-center leading-tight`}
      style={{ backgroundColor: color }}
      title={name}
    >
      {initials.length > 4 ? initials.slice(0, 4) : initials}
    </div>
  );
}
