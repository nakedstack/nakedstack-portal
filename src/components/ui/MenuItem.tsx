import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';
import { resolveVariants } from './variants';

export type MenuItemVariant = 'light' | 'dark' | 'danger' | 'darkDanger';

export const menuItemVariants = {
  variant: {
    light: 'text-ink hover:bg-paper',
    dark: 'text-white/75 hover:bg-white/10 hover:text-white',
    danger: 'text-red hover:bg-[#ffeceb]',
    darkDanger: 'text-[#ff8a80] hover:bg-white/10 hover:text-[#ff8a80]',
  },
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: MenuItemVariant;
  active?: boolean;
  icon?: ReactNode;
  label: ReactNode;
}

export function MenuItem({
  variant = 'light',
  active = false,
  icon,
  label,
  className,
  type = 'button',
  ...rest
}: Props) {
  const isDark = variant === 'dark' || variant === 'darkDanger';
  const iconTone = isDark || variant === 'danger' ? 'text-current' : active ? 'text-ink' : 'text-muted';
  return (
    <button
      type={type}
      className={cn(
        'flex w-full cursor-pointer items-center gap-2.5 rounded-md border-none bg-transparent px-2.5 py-1.5 text-left font-sans text-[0.85rem] transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        resolveVariants(menuItemVariants, { variant }),
        active && (isDark ? 'bg-white/10' : 'bg-paper'),
        className,
      )}
      {...rest}
    >
      {icon && (
        <span className={cn('flex h-5 w-5 shrink-0 items-center justify-center', iconTone)}>
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </button>
  );
}