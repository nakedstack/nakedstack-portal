import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import { cn } from './cn';
import { MenuSurface, type MenuSurfaceVariant } from './MenuSurface';

interface TriggerProps {
  onClick: (e: ReactMouseEvent) => void;
  'aria-expanded': boolean;
}

interface Props {
  trigger: (props: TriggerProps) => ReactNode;
  children: (close: () => void) => ReactNode;
  align?: 'left' | 'right';
  variant?: MenuSurfaceVariant;
  className?: string;
  menuClassName?: string;
}

/** Menu a tendina con trigger personalizzato, chiusura su click esterno ed Esc. */
export function DropdownMenu({
  trigger,
  children,
  align = 'right',
  variant = 'light',
  className,
  menuClassName,
}: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      {trigger({
        onClick: e => {
          e.stopPropagation();
          setOpen(v => !v);
        },
        'aria-expanded': open,
      })}
      {open && (
        <MenuSurface
          variant={variant}
          className={cn(
            'absolute top-full z-50 mt-1 w-48 p-1',
            align === 'right' ? 'right-0' : 'left-0',
            menuClassName,
          )}
          onClick={e => e.stopPropagation()}
        >
          {children(() => setOpen(false))}
        </MenuSurface>
      )}
    </div>
  );
}