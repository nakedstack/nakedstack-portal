import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from './cn';
import { resolveVariants } from './variants';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'ghostDark' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'icon';

export const buttonVariants = {
  variant: {
    primary: 'bg-ink text-white hover:bg-blue',
    secondary: 'border border-line bg-white text-ink hover:bg-paper',
    ghost: 'bg-transparent text-muted hover:bg-paper hover:text-ink',
    ghostDark: 'bg-transparent text-white/85 hover:bg-white/10 hover:text-white',
    danger: 'bg-red text-white hover:bg-red/90',
  },
  size: {
    sm: 'px-3 py-1.5 text-[0.82rem]',
    md: 'px-4 py-2.5 text-[0.85rem]',
    icon: 'h-9 w-9 p-0',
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
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border-none font-sans font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40',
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