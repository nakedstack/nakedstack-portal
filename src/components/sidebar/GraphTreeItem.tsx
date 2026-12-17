import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { DotsThree, PencilSimple, Star, StarHalf, Trash, TreeStructure } from '@phosphor-icons/react';
import { DropdownMenu, IconButton, MenuItem } from '@/components/ui';
import type { ConceptMapSummary } from '@/types';

interface Props {
  map: ConceptMapSummary;
  depth: number;
  onRename: (topic: string) => Promise<void>;
  onToggleFavorite: () => Promise<void>;
  onDelete: () => Promise<void>;
}

/** Voce grafico nella sidebar: navigazione, rinomina, preferiti ed eliminazione. */
export function GraphTreeItem({ map, depth, onRename, onToggleFavorite, onDelete }: Props) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [renaming, setRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(map.topic);

  const active = pathname === `/maps/${map.topicId}`;

  async function submitRename() {
    setRenaming(false);
    await onRename(renameValue);
  }

  async function handleDelete() {
    await onDelete();
    if (pathname === `/maps/${map.topicId}`) navigate('/pages');
  }

  return (
    <div
      className="group flex min-h-9 items-center gap-[0.15rem] rounded-[7px] pr-[0.15rem] transition-colors hover:bg-white/[0.06]"
      style={{ marginLeft: 10 + depth * 16, marginRight: 10 }}
    >
      <span className="w-[22px] shrink-0" aria-hidden />
      {renaming ? (
        <div className="flex min-w-0 flex-1 items-center gap-[0.45rem] py-[0.3rem] pr-1">
          <span className="flex min-w-[16px] shrink-0 items-center justify-center text-white/45">
            <TreeStructure size={14} />
          </span>
          <input
            className="min-w-0 flex-1 border-b border-[#00b5d8] bg-transparent px-0 py-0 font-sans text-[0.86rem] text-white outline-none"
            value={renameValue}
            onChange={e => setRenameValue(e.target.value)}
            onBlur={() => void submitRename()}
            onKeyDown={e => {
              if (e.key === 'Enter') { e.preventDefault(); void submitRename(); }
              if (e.key === 'Escape') setRenaming(false);
            }}
            autoFocus
            onClick={e => e.stopPropagation()}
          />
        </div>
      ) : (
        <button
          type="button"
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-[0.45rem] border-none bg-transparent py-[0.3rem] pl-0 pr-1 text-left font-sans text-[0.86rem] text-white/78"
          onClick={() => navigate(`/maps/${map.topicId}`, { state: { topic: map.topic } })}
        >
          <span className={`flex min-w-[16px] shrink-0 items-center justify-center ${active ? 'text-[#7cc4ff]' : 'text-white/45'}`}>
            <TreeStructure size={14} />
          </span>
          <span className={`min-w-0 flex-1 truncate ${active ? 'text-white' : ''}`}>
            {map.topic || 'Senza titolo'}
          </span>
        </button>
      )}
      <DropdownMenu
        variant="dark"
        trigger={props => (
          <IconButton
            {...props}
            label="Azioni grafico"
            variant="ghostDark"
            size="xs"
            className="opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100"
          >
            <DotsThree size={14} weight="bold" />
          </IconButton>
        )}
      >
        {close => (
          <>
            <MenuItem
              variant="dark"
              icon={<PencilSimple size={13} />}
              label="Rinomina"
              onClick={() => { close(); setRenameValue(map.topic); setRenaming(true); }}
            />
            <MenuItem
              variant="dark"
              icon={map.is_favorite ? <StarHalf size={13} /> : <Star size={13} />}
              label={map.is_favorite ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti'}
              onClick={() => { close(); void onToggleFavorite(); }}
            />
            <MenuItem
              variant="darkDanger"
              icon={<Trash size={13} />}
              label="Elimina"
              onClick={() => { close(); void handleDelete(); }}
            />
          </>
        )}
      </DropdownMenu>
    </div>
  );
}
