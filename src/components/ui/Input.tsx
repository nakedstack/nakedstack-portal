import type { InputHTMLAttributes, Ref } from 'react';
import { cn } from './cn';
import { resolveVariants } from './variants';

export type InputVariant = 'default' | 'filled' | 'invalid';
export type InputSize = 'sm' | 'md';

export const inputVariants = {
  variant: {
    default: 'border border-line bg-white focus:border-blue',
    filled: 'border border-transparent bg-paper focus:border-blue focus:bg-white',
    invalid: 'border border-red bg-white focus:border-red',
  },
  size: {
    sm: 'px-2.5 py-1.5 text-[0.82rem]',
    md: 'px-3 py-2 text-[0.85rem]',
  },
};

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  variant?: InputVariant;
  inputSize?: InputSize;
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  variant = 'default',
  inputSize = 'md',
  className,
  ref,
  ...rest
}: Props) {
  return (
    <input
      ref={ref}
      className={cn(
        'w-full rounded-md font-sans text-ink outline-none transition-colors placeholder:text-faint disabled:cursor-not-allowed disabled:opacity-60',
        resolveVariants(inputVariants, { variant, size: inputSize }),
        className,
      )}
      {...rest}
    />
  );
}