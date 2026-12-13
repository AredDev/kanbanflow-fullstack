import { TaskPriority, TaskStatus } from '@/types/kanban';

export interface ColumnConfig {
  status: TaskStatus;
  label: string;
  dotColor: string;
  badgeBg: string;
  badgeText: string;
}

export const KANBAN_COLUMNS: ColumnConfig[] = [
  {
    status: 'TODO',
    label: 'À faire',
    dotColor: '#635BFF',
    badgeBg: 'bg-[#EEF0FF]',
    badgeText: 'text-[#4F46E5]',
  },
  {
    status: 'IN_PROGRESS',
    label: 'En cours',
    dotColor: '#E9A23B',
    badgeBg: 'bg-[#FEF6E7]',
    badgeText: 'text-[#B47010]',
  },
  {
    status: 'DONE',
    label: 'Terminé',
    dotColor: '#16A36A',
    badgeBg: 'bg-[#E9F9F1]',
    badgeText: 'text-[#128054]',
  },
];

export const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; badgeClass: string; dotClass: string }
> = {
  LOW: {
    label: 'Basse',
    badgeClass: 'bg-[#EEF5FF] text-[#2F66B0] border-[#D8E7FF]',
    dotClass: 'bg-[#3B82F6]',
  },
  MEDIUM: {
    label: 'Moyenne',
    badgeClass: 'bg-[#FEF6E7] text-[#B47010] border-[#F9E3B8]',
    dotClass: 'bg-[#E9A23B]',
  },
  HIGH: {
    label: 'Haute',
    badgeClass: 'bg-[#FDECEC] text-[#C53939] border-[#F9D0D0]',
    dotClass: 'bg-[#E05252]',
  },
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  DONE: 'Terminé',
};

const AVATAR_PALETTE = [
  'bg-[#EEF0FF] text-[#4F46E5]',
  'bg-[#E9F9F1] text-[#128054]',
  'bg-[#FEF6E7] text-[#B47010]',
  'bg-[#FDECEC] text-[#C53939]',
  'bg-[#EFF6FF] text-[#2563EB]',
];

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % AVATAR_PALETTE.length;
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

export function formatShortDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'short',
    }).format(new Date(isoDate));
  } catch {
    return '';
  }
}
