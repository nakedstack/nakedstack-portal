import type { HTMLAttributes, Ref } from 'react';
import { cn } from './cn';
import { resolveVariants } from './variants';

export type MenuSurfaceVariant = 'light' | 'dark';

export const menuSurfaceVariants = {
  variant: {
    light: 'rounded-lg border border-line bg-white shadow-md',
    dark: 'rounded-[7px] border border-white/10 bg-[#0b2a63]',
  },
};

interface Props extends HTMLAttributes<HTMLDivElement> {
  variant?: MenuSurfaceVariant;
  ref?: Ref<HTMLDivElement>;
}

export function MenuSurface({ variant = 'light', className, children, ref, ...rest }: Props) {
  return (
    <div
      ref={ref}
      className={cn(
        'flex flex-col overflow-hidden',
        resolveVariants(menuSurfaceVariants, { variant }),
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}