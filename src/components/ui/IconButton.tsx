import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from './cn';
import { resolveVariants } from './variants';

export type IconButtonVariant = 'ghost' | 'secondary' | 'primary' | 'ghostDark' | 'solidDark';
export type IconButtonSize = 'xs' | 'sm' | 'md';

export const iconButtonVariants = {
  variant: {
    ghost: 'border-transparent bg-transparent text-muted hover:bg-paper hover:text-ink',
    secondary: 'border-line bg-white text-ink hover:bg-paper',
    primary: 'border-transparent bg-ink text-white hover:bg-blue',
    ghostDark: 'border-transparent bg-transparent text-white/55 hover:bg-white/10 hover:text-white',
    solidDark: 'border-transparent bg-white/10 text-white/85 hover:bg-white/20 hover:text-white',
  },
  size: {
    xs: 'h-[22px] w-[22px]',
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
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        resolveVariants(iconButtonVariants, { variant, size }),
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}