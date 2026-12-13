'use client';

import { getAvatarColor, getInitials } from '@/lib/constants';

interface UserAvatarProps {
  name: string;
  size?: 'sm' | 'md';
}

export function UserAvatar({ name, size = 'sm' }: UserAvatarProps) {
  const sizeClass = size === 'sm' ? 'h-6 w-6 text-[11px]' : 'h-8 w-8 text-xs';
  const colorClass = getAvatarColor(name);

  return (
    <span
      title={name}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${sizeClass} ${colorClass}`}
    >
      {getInitials(name)}
    </span>
  );
}
