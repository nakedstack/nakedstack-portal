import { useState } from 'react';
import type { BlockType } from '@/types';
import { DotsSixVertical, Plus, Trash, ArrowsOut } from '@phosphor-icons/react';
import { BLOCK_LABELS, BLOCK_REGISTRY } from './registry';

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

const MENU_CLASS =
  'absolute top-[calc(100%+4px)] left-0 z-[200] flex flex-col gap-[0.1rem] min-w-[160px] p-1 bg-white border border-line rounded-md shadow-[0_8px_30px_rgba(3,27,78,0.12)]';

const MENU_ITEM_CLASS =
  'flex items-center w-full px-[0.6rem] py-[0.4rem] bg-transparent border-none rounded text-left font-sans text-[0.82rem] cursor-pointer transition-colors duration-200';

const MENU_ITEM_NORMAL_CLASS = `${MENU_ITEM_CLASS} text-muted hover:bg-paper hover:text-ink`;

const MENU_ITEM_DANGER_CLASS = `${MENU_ITEM_CLASS} text-red hover:bg-[#ffeceb] hover:text-red`;

export function BlockHandle({ onDelete, onInsertAfter, onConvert, dragListeners, setDragActivatorRef }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className={HANDLE_CLASS}>
      <button className={`${BTN_CLASS} cursor-pointer`} onClick={onInsertAfter} title="Aggiungi blocco sotto">
        <Plus size={14} />
      </button>
      <button
        ref={setDragActivatorRef}
        className={`${BTN_CLASS} cursor-grab active:cursor-grabbing`}
        title="Trascina per spostare / clic per opzioni"
        onClick={() => setMenuOpen(v => !v)}
        {...(dragListeners as Record<string, React.EventHandler<React.SyntheticEvent>>)}
      >
        <DotsSixVertical size={14} />
      </button>

      {menuOpen && (
        <div className={MENU_CLASS} role="menu">
          <button role="menuitem" className={MENU_ITEM_DANGER_CLASS} onClick={() => { setMenuOpen(false); onDelete(); }}>
            <Trash size={14} /> Elimina
          </button>
          <div className="h-px bg-line-soft my-[0.2rem]" />
          <div className="px-[0.6rem] py-[0.2rem] text-[0.72rem] font-semibold tracking-normal text-[#6b7a99]">Trasforma in</div>
          {CONVERT_OPTIONS.map(type => (
            <button
              key={type}
              role="menuitem"
              className={MENU_ITEM_NORMAL_CLASS}
              onClick={() => { setMenuOpen(false); onConvert(type); }}
            >
              <ArrowsOut size={12} /> {BLOCK_LABELS[type]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}