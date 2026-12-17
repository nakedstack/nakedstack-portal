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
  onOpen?: () => void;
  title: ReactNode;
  ariaLabel?: string;
  children: ReactNode;
  footer?: ReactNode;
  side?: DrawerSide;
  push?: boolean;
  tone?: 'light' | 'dark';
  width?: number;
  collapsedWidth?: number;
  className?: string;
}

export function Drawer({
  open,
  onClose,
  onOpen,
  title,
  ariaLabel,
  children,
  footer,
  side = 'right',
  push = false,
  tone = 'light',
  width = 400,
  collapsedWidth = 16,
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
    if (!push) return;
    document.body.classList.add('drawer-push');
    return () => {
      document.body.classList.remove('drawer-push');
      document.documentElement.style.removeProperty('--drawer-width');
    };
  }, [push]);

  useEffect(() => {
    if (!push) return;
    document.documentElement.style.setProperty('--drawer-width', `${open ? width : collapsedWidth}px`);
  }, [push, open, width, collapsedWidth]);

  if (!open && !push) return null;

  const panelWidth = push ? (open ? width : collapsedWidth) : width;

  return createPortal(
    <>
      {open && (
        <div
          className={cn('fixed inset-0 z-[400] bg-[rgba(3,27,78,0.2)]', push && 'md:hidden')}
          onClick={onClose}
          aria-hidden
        />
      )}
      <aside
        className={cn(
          'fixed top-0 z-[401] flex h-full flex-col overflow-hidden transition-[width] duration-200 ease',
          tone === 'dark' ? 'bg-ink' : 'bg-white',
          resolveVariants(drawerVariants, { side }),
          className,
        )}
        style={{ width: panelWidth }}
        role={open ? 'dialog' : undefined}
        aria-modal={open && !push ? true : undefined}
        aria-label={open ? ariaLabel : undefined}
      >
        {push && !open && (
          <button
            type="button"
            className="absolute inset-0 z-10 cursor-pointer border-none bg-transparent"
            onClick={onOpen ?? onClose}
            aria-label="Apri AI"
            title="Apri AI"
          />
        )}
        <div className={cn('flex h-full flex-col transition-opacity duration-200', open ? 'opacity-100' : 'pointer-events-none opacity-0')}>
          <div className="flex shrink-0 items-center justify-between px-4 py-2.5">
            <div className={`text-[0.85rem] font-semibold ${tone === 'dark' ? 'text-white' : 'text-ink'}`}>{title}</div>
            <IconButton label="Chiudi" variant={tone === 'dark' ? 'ghostDark' : 'ghost'} size="sm" onClick={onClose}>
              <X size={14} weight="bold" />
            </IconButton>
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
          {footer && <div className="shrink-0 px-3 pt-2 pb-6">{footer}</div>}
        </div>
      </aside>
    </>,
    document.body,
  );
}