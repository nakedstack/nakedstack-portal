import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from './cn';
import { resolveVariants } from './variants';

export type IconButtonVariant = 'ghost' | 'secondary' | 'primary' | 'ghostDark' | 'solidDark';
export type IconButtonSize = 'sm' | 'md';

export const iconButtonVariants = {
  variant: {
    ghost: 'bg-transparent text-muted hover:bg-paper hover:text-ink',
    secondary: 'border border-line bg-white text-ink hover:bg-paper',
    primary: 'bg-ink text-white hover:bg-blue',
    ghostDark: 'bg-transparent text-white/55 hover:bg-white/10 hover:text-white',
    solidDark: 'bg-white/10 text-white/85 hover:bg-white/20 hover:text-white',
  },
  size: {
    sm: 'h-7 w-7',
    md: 'h-9 w-9',
  },
};

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  label: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  children: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

export function IconButton({
  label,
  variant = 'ghost',
  size = 'sm',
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
      aria-label={label}
      title={rest.title ?? label}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border-none transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        resolveVariants(iconButtonVariants, { variant, size }),
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}