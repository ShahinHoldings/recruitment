'use client';

interface OrgLogoProps {
  name: string;
  color: string;
  initials: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizes = {
  sm: { container: 'w-9 h-9', text: 'text-[9px]' },
  md: { container: 'w-12 h-12', text: 'text-xs' },
  lg: { container: 'w-16 h-16', text: 'text-sm' },
};

export default function OrgLogo({ name, color, initials, size = 'md' }: OrgLogoProps) {
  const { container, text } = sizes[size];
  return (
    <div
      className={`${container} rounded-lg flex items-center justify-center shrink-0 font-bold text-white ${text} text-center leading-tight`}
      style={{ backgroundColor: color }}
      title={name}
    >
      {initials.length > 4 ? initials.slice(0, 4) : initials}
    </div>
  );
}
