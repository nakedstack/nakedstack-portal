import { useState, useRef, useEffect, useMemo, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  CaretRight,
  Code,
  FileText,
  Image as ImageIcon,
  Info,
  ListBullets,
  ListNumbers,
  Minus,
  Quotes,
  TextHOne,
  TextHThree,
  TextHTwo,
  TextT,
} from '@phosphor-icons/react';
import type { BlockType } from '@/types';
import { MenuItem, MenuSurface } from '@/components/ui';

interface CommandItem {
  type: BlockType;
  label: string;
  icon: ReactNode;
}

const COMMANDS: CommandItem[] = [
  { type: 'paragraph', label: 'Testo', icon: <TextT size={16} /> },
  { type: 'heading_1', label: 'Titolo 1', icon: <TextHOne size={16} /> },
  { type: 'heading_2', label: 'Titolo 2', icon: <TextHTwo size={16} /> },
  { type: 'heading_3', label: 'Titolo 3', icon: <TextHThree size={16} /> },
  { type: 'bulleted_list_item', label: 'Elenco puntato', icon: <ListBullets size={16} /> },
  { type: 'numbered_list_item', label: 'Elenco numerato', icon: <ListNumbers size={16} /> },
  { type: 'toggle', label: 'Sezione richiudibile', icon: <CaretRight size={16} /> },
  { type: 'code', label: 'Codice', icon: <Code size={16} /> },
  { type: 'quote', label: 'Citazione', icon: <Quotes size={16} /> },
  { type: 'callout', label: 'Avviso', icon: <Info size={16} /> },
  { type: 'divider', label: 'Separatore', icon: <Minus size={16} /> },
  { type: 'image', label: 'Immagine', icon: <ImageIcon size={16} /> },
  { type: 'subpage', label: 'Sottopagina', icon: <FileText size={16} /> },
];

interface Props {
  query: string;
  onSelect: (type: BlockType) => void;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
}

const MENU_WIDTH = 240;
const MENU_MAX_HEIGHT = 320;
const VIEWPORT_GAP = 8;
const ANCHOR_GAP = 6;

export function CommandMenu({ query, onSelect, onClose, anchorRef }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMMANDS.filter(c => !q || c.label.toLowerCase().includes(q));
  }, [query]);

  useEffect(() => setActiveIndex(0), [query]);

  // Posiziona il menu sotto il blocco, tenendolo dentro la finestra.
  useEffect(() => {
    function updatePosition() {
      const anchor = anchorRef.current;
      const menu = menuRef.current;
      if (!anchor || !menu) return;
      const rect = anchor.getBoundingClientRect();
      const menuHeight = menu.getBoundingClientRect().height || MENU_MAX_HEIGHT;
      let top = rect.bottom + ANCHOR_GAP;
      if (top + menuHeight > window.innerHeight - VIEWPORT_GAP) {
        top = Math.max(VIEWPORT_GAP, rect.top - menuHeight - ANCHOR_GAP);
      }
      let left = rect.left;
      if (left + MENU_WIDTH > window.innerWidth - VIEWPORT_GAP) {
        left = Math.max(VIEWPORT_GAP, window.innerWidth - MENU_WIDTH - VIEWPORT_GAP);
      }
      menu.style.top = `${top}px`;
      menu.style.left = `${left}px`;
    }
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [anchorRef, query]);

  // Navigazione da tastiera: il focus resta nel blocco, quindi ascoltiamo a livello documento.
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(i => Math.min(i + 1, filtered.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(i => Math.max(i - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[activeIndex]) onSelect(filtered[activeIndex].type);
      } else if (e.key === 'Escape') {
        onClose();
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [filtered, activeIndex, onSelect, onClose]);

  // Chiude il menu cliccando fuori.
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (!menuRef.current?.contains(target) && !anchorRef.current?.contains(target)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [anchorRef, onClose]);

  const menu = (
    <MenuSurface
      ref={menuRef}
      variant="light"
      className="fixed z-[300] w-[240px] max-h-[320px]"
      role="listbox"
    >
      <div className="min-h-0 flex-1 overflow-y-auto p-1">
        {filtered.length === 0 ? (
          <div className="px-2.5 py-3 text-center text-[0.8rem] text-faint">Nessun risultato</div>
        ) : (
          filtered.map((item, index) => (
            <MenuItem
              key={item.type}
              variant="light"
              active={index === activeIndex}
              icon={item.icon}
              label={item.label}
              role="option"
              aria-selected={index === activeIndex}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => onSelect(item.type)}
            />
          ))
        )}
      </div>
    </MenuSurface>
  );

  return createPortal(menu, document.body);
}