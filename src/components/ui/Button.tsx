import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from './cn';
import { resolveVariants } from './variants';

export type ButtonVariant = 'primary' | 'primaryOnDark' | 'secondary' | 'ghost' | 'ghostDark' | 'danger' | 'dangerGhost';
export type ButtonSize = 'sm' | 'md' | 'icon' | 'iconLg';

export const buttonVariants = {
  variant: {
    primary: 'border-transparent bg-ink text-white hover:bg-blue',
    primaryOnDark: 'border-transparent bg-blue text-white hover:bg-blue-dark',
    secondary: 'border-line bg-white text-ink hover:bg-paper',
    ghost: 'border-transparent bg-transparent text-muted hover:bg-paper hover:text-ink',
    ghostDark: 'border-transparent bg-transparent text-white/85 hover:bg-white/10 hover:text-white',
    danger: 'border-transparent bg-red text-white hover:bg-red/90',
    dangerGhost: 'border-transparent bg-transparent text-red hover:bg-[#ffeceb]',
  },
  size: {
    sm: 'px-3 py-1.5 text-[0.82rem]',
    md: 'px-4 py-2.5 text-[0.85rem]',
    icon: 'h-9 w-9 p-0',
    iconLg: 'h-11 w-11 p-0',
  },
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  icon?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  className,
  children,
  type = 'button',
  ref,
  ...rest
}: Props) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border font-sans font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        resolveVariants(buttonVariants, { variant, size }),
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}