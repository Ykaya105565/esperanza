import { cn } from '../../lib/utils';
import type { UserId } from '../../types';

interface UserAvatarProps {
  userId: UserId;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const INITIALS: Record<UserId, string> = { ozgur: 'Ö', ozge: 'Ö' };
const COLORS: Record<UserId, string> = {
  ozgur: 'bg-terracotta-100 text-terracotta-700 ring-terracotta-300',
  ozge: 'bg-olive-100 text-olive-700 ring-olive-300',
};
const SIZES = { sm: 'w-7 h-7 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-12 h-12 text-base' };

export default function UserAvatar({ userId, size = 'md', className }: UserAvatarProps) {
  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center font-semibold ring-2',
        COLORS[userId],
        SIZES[size],
        className
      )}
    >
      {INITIALS[userId]}
    </div>
  );
}
