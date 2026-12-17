import { useEffect, useRef, useState } from 'react';
import type { BlockType } from '@/types';
import { DotsSixVertical, Plus, Trash } from '@phosphor-icons/react';
import { BLOCK_LABELS, BLOCK_REGISTRY } from './registry';
import { BLOCK_ICONS } from './blockIcons';
import { MenuItem, MenuSurface } from '@/components/ui';

interface Props {
  onDelete: () => void;
  onInsertAfter: () => void;
  onConvert: (type: BlockType) => void;
  dragListeners?: Record<string, unknown>;
  setDragActivatorRef?: (node: HTMLElement | null) => void;
}

const CONVERT_OPTIONS = Object.keys(BLOCK_REGISTRY) as BlockType[];

const HANDLE_CLASS =
  'absolute left-[-52px] top-[0.55rem] z-[5] flex items-center gap-[2px] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 max-md:hidden';

const BTN_CLASS =
  'flex items-center justify-center w-5 h-5 p-0 bg-transparent border-none rounded text-faint transition-colors duration-200 hover:bg-paper hover:text-ink';

export function BlockHandle({ onDelete, onInsertAfter, onConvert, dragListeners, setDragActivatorRef }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (!menuRef.current?.contains(target) && !menuBtnRef.current?.contains(target)) {
        setMenuOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  return (
    <div className={HANDLE_CLASS}>
      <button className={`${BTN_CLASS} cursor-pointer`} onClick={onInsertAfter} title="Aggiungi blocco sotto">
        <Plus size={14} />
      </button>
      <button
        ref={menuBtnRef}
        className={`${BTN_CLASS} cursor-grab active:cursor-grabbing`}
        title="Trascina per spostare / clic per opzioni"
        onClick={() => setMenuOpen(v => !v)}
        {...(dragListeners as Record<string, React.EventHandler<React.SyntheticEvent>>)}
      >
        <DotsSixVertical size={14} />
      </button>

      {menuOpen && (
        <MenuSurface
          ref={menuRef}
          variant="light"
          className="absolute top-[calc(100%+4px)] left-0 z-[200] w-48 p-1"
          role="menu"
        >
          <MenuItem
            variant="danger"
            icon={<Trash size={14} />}
            label="Elimina"
            role="menuitem"
            onClick={() => { setMenuOpen(false); onDelete(); }}
          />
          <div className="my-1 h-px bg-line-soft" />
          <div className="px-2.5 py-1 text-[0.72rem] font-semibold text-faint">Trasforma in</div>
          {CONVERT_OPTIONS.map(type => (
            <MenuItem
              key={type}
              variant="light"
              icon={BLOCK_ICONS[type]}
              label={BLOCK_LABELS[type]}
              role="menuitem"
              onClick={() => { setMenuOpen(false); onConvert(type); }}
            />
          ))}
        </MenuSurface>
      )}
    </div>
  );
}