import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from '@phosphor-icons/react';
import { cn } from './cn';
import { resolveVariants } from './variants';
import { IconButton } from './IconButton';

export type DrawerSide = 'right' | 'left';

export const drawerVariants = {
  side: {
    right: 'right-0',
    left: 'left-0',
  },
};

interface Props {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  ariaLabel?: string;
  children: ReactNode;
  footer?: ReactNode;
  side?: DrawerSide;
  push?: boolean;
  tone?: 'light' | 'dark';
  className?: string;
}

export function Drawer({
  open,
  onClose,
  title,
  ariaLabel,
  children,
  footer,
  side = 'right',
  push = false,
  tone = 'light',
  className,
}: Props) {
  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !push) return;
    document.body.classList.add('drawer-push-open');
    document.documentElement.style.setProperty('--drawer-width', '400px');
    return () => {
      document.body.classList.remove('drawer-push-open');
      document.documentElement.style.removeProperty('--drawer-width');
    };
  }, [open, push]);

  if (!open) return null;

  return createPortal(
    <>
      <div
        className={cn('fixed inset-0 z-[400] bg-[rgba(3,27,78,0.2)]', push && 'md:hidden')}
        onClick={onClose}
        aria-hidden
      />
      <aside
        className={cn(
          'fixed top-0 z-[401] flex h-full w-full max-w-[400px] flex-col', tone === 'dark' ? 'bg-ink' : 'bg-white',
          resolveVariants(drawerVariants, { side }),
          className,
        )}
        role="dialog"
        aria-modal={push ? undefined : true}
        aria-label={ariaLabel}
      >
        <div className="flex shrink-0 items-center justify-between px-4 py-2.5">
          <div className={`text-[0.85rem] font-semibold ${tone === 'dark' ? 'text-white' : 'text-ink'}`}>{title}</div>
          <IconButton label="Chiudi" variant={tone === 'dark' ? 'ghostDark' : 'ghost'} size="sm" onClick={onClose}>
            <X size={14} weight="bold" />
          </IconButton>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
        {footer && <div className="shrink-0 px-3 pt-2 pb-6">{footer}</div>}
      </aside>
    </>,
    document.body,
  );
}