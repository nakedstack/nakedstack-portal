import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from './cn';
import { resolveVariants } from './variants';

export type PageLayoutBottom = 'default' | 'compact';

export const pageLayoutVariants = {
  bottom: {
    default: 'pb-24 max-md:pb-20',
    compact: 'pb-6 max-md:pb-6',
  },
};

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  bottom?: PageLayoutBottom;
  ref?: Ref<HTMLDivElement>;
}

/** Layout comune delle pagine dell'app: barra scura in alto e pagina bianca con angolo tondo. */
export function PageLayout({ children, bottom = 'default', className, ref, ...rest }: Props) {
  return (
    <div ref={ref} className={cn('flex min-h-screen w-full flex-col bg-ink pt-4', className)} {...rest}>
      <div
        className={cn(
          'page-card flex flex-1 flex-col rounded-tl-[16px] rounded-tr-[16px] bg-white px-14 pt-8 [color-scheme:light] max-md:px-5 max-md:pt-6',
          resolveVariants(pageLayoutVariants, { bottom }),
        )}
      >
        <div className="mx-auto flex w-full max-w-[760px] flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}