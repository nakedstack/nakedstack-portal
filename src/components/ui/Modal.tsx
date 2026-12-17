import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from '@phosphor-icons/react';
import { cn } from './cn';
import { resolveVariants } from './variants';
import { IconButton } from './IconButton';

export type ModalSize = 'sm' | 'md';

export const modalVariants = {
  size: {
    sm: 'max-w-[400px]',
    md: 'max-w-[520px]',
  },
};

interface Props {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  ariaLabel?: string;
  children?: ReactNode;
  footer?: ReactNode;
  size?: ModalSize;
  className?: string;
}

export function Modal({
  open,
  onClose,
  title,
  ariaLabel,
  children,
  footer,
  size = 'sm',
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
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-[rgba(3,27,78,0.35)] p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className={cn(
          'w-full rounded-lg border border-line bg-white shadow-md',
          resolveVariants(modalVariants, { size }),
          className,
        )}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pt-4">
          <h2 className="text-[1rem] font-semibold text-ink">{title}</h2>
          <IconButton label="Chiudi" variant="ghost" size="sm" onClick={onClose}>
            <X size={14} weight="bold" />
          </IconButton>
        </div>
        {children && (
          <div className="px-5 pt-3 text-[0.9rem] leading-relaxed text-muted">{children}</div>
        )}
        {footer && <div className="flex justify-end gap-2 px-5 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}