import type { InputHTMLAttributes, Ref } from 'react';
import { cn } from './cn';
import { resolveVariants } from './variants';

export type InputVariant = 'default' | 'filled' | 'invalid' | 'dark';
export type InputSize = 'sm' | 'md';

export const inputVariants = {
  variant: {
    default: 'border border-line bg-white focus:border-blue',
    filled: 'border border-transparent bg-paper focus:border-blue focus:bg-white',
    invalid: 'border border-red bg-white focus:border-red',
    dark: 'border border-white/15 bg-white/10 focus:border-blue',
  },
  size: {
    sm: 'px-2.5 py-1.5 text-[0.82rem]',
    md: 'px-3 py-2 text-[0.85rem]',
  },
};

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  variant?: InputVariant;
  inputSize?: InputSize;
  tone?: 'light' | 'dark';
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  variant = 'default',
  inputSize = 'md',
  tone = 'light',
  className,
  ref,
  ...rest
}: Props) {
  return (
    <input
      ref={ref}
      className={cn(
        'w-full rounded-md font-sans outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-60',
        tone === 'dark' ? 'text-white placeholder:text-white/40' : 'text-ink placeholder:text-faint',
        resolveVariants(inputVariants, { variant: tone === 'dark' ? 'dark' : variant, size: inputSize }),
        className,
      )}
      {...rest}
    />
  );
}