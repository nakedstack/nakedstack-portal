import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import type { BlockType } from '@/types';

interface CommandItem {
  type: BlockType;
  label: string;
  description: string;
  icon: string;
}

const COMMANDS: CommandItem[] = [
  { type: 'paragraph',          label: 'Testo',                description: 'Paragrafo semplice',        icon: 'T'  },
  { type: 'heading_1',          label: 'Titolo 1',             description: 'Titolo grande',             icon: 'H1' },
  { type: 'heading_2',          label: 'Titolo 2',             description: 'Titolo medio',              icon: 'H2' },
  { type: 'heading_3',          label: 'Titolo 3',             description: 'Titolo piccolo',            icon: 'H3' },
  { type: 'bulleted_list_item', label: 'Elenco puntato',       description: 'Lista non ordinata',        icon: '•'  },
  { type: 'numbered_list_item', label: 'Elenco numerato',      description: 'Lista ordinata',            icon: '1.' },
  { type: 'toggle',             label: 'Sezione richiudibile', description: 'Sezione comprimibile',      icon: '▸'  },
  { type: 'code',               label: 'Codice',               description: 'Blocco di codice',          icon: '</>' },
  { type: 'quote',              label: 'Citazione',            description: 'Testo citato',              icon: '"'  },
  { type: 'callout',            label: 'Avviso',               description: 'Nota evidenziata',          icon: '!'  },
  { type: 'divider',            label: 'Separatore',           description: 'Linea orizzontale',         icon: '—'  },
  { type: 'image',              label: 'Immagine',             description: 'Inserisci un\'immagine',    icon: 'IMG' },
  { type: 'subpage',            label: 'Sottopagina',          description: 'Collega una pagina figlia', icon: 'DOC' },
];

interface Props {
  query: string;
  onSelect: (type: BlockType) => void;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
}

export function CommandMenu({ query, onSelect, onClose, anchorRef }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  const filtered = COMMANDS.filter(c =>
    c.label.toLowerCase().includes(query.toLowerCase()) ||
    c.description.toLowerCase().includes(query.toLowerCase()),
  );

  useEffect(() => setActiveIndex(0), [query]);

  useEffect(() => {
    if (!menuRef.current || !anchorRef.current) return;
    const rect = anchorRef.current.getBoundingClientRect();
    menuRef.current.style.top = `${rect.bottom + window.scrollY + 4}px`;
    menuRef.current.style.left = `${rect.left + window.scrollX}px`;
  }, [anchorRef]);

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'ArrowDown')  { e.preventDefault(); setActiveIndex(i => Math.min(i + 1, filtered.length - 1)); }
    if (e.key === 'ArrowUp')    { e.preventDefault(); setActiveIndex(i => Math.max(i - 1, 0)); }
    if (e.key === 'Enter')      { e.preventDefault(); if (filtered[activeIndex]) onSelect(filtered[activeIndex].type); }
    if (e.key === 'Escape')     { onClose(); }
  }

  if (filtered.length === 0) return null;

  return (
    <div
      ref={menuRef}
      className="command-menu"
      role="listbox"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
    >
      {filtered.map((item, i) => (
        <div
          key={item.type}
          role="option"
          aria-selected={i === activeIndex}
          className={`command-menu__item${i === activeIndex ? ' command-menu__item--active' : ''}`}
          onMouseEnter={() => setActiveIndex(i)}
          onClick={() => onSelect(item.type)}
        >
          <span className="command-menu__icon">{item.icon}</span>
          <div className="command-menu__text">
            <span className="command-menu__label">{item.label}</span>
            <span className="command-menu__desc">{item.description}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
