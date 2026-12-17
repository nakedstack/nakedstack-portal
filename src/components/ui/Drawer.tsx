import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from '@phosphor-icons/react';
import { cn } from './cn';
import { resolveVariants } from './variants';
import { IconButton } from './IconButton';

export type DrawerSide = 'right' | 'left';

export const drawerVariants = {
  side: {
    right: 'right-0 border-l',
    left: 'left-0 border-r',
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

  if (!open) return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[400] bg-[rgba(3,27,78,0.2)]"
        onClick={onClose}
        aria-hidden
      />
      <aside
        className={cn(
          'fixed top-0 z-[401] flex h-full w-full max-w-[400px] flex-col border-line bg-white',
          resolveVariants(drawerVariants, { side }),
          className,
        )}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-line px-4 py-3">
          <div className="text-[0.85rem] font-semibold text-ink">{title}</div>
          <IconButton label="Chiudi" variant="ghost" size="sm" onClick={onClose}>
            <X size={14} weight="bold" />
          </IconButton>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
        {footer && <div className="shrink-0 border-t border-line p-3">{footer}</div>}
      </aside>
    </>,
    document.body,
  );
}