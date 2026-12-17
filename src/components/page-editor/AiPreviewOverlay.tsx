// Anteprima in pagina delle modifiche proposte dall'AI: i blocchi sono resi con gli
// stessi componenti della pagina, gia disposti come saranno alla fine. Nessuna etichetta
// o informazione aggiuntiva: solo il contenuto. I comandi Applica/Scarta vivono in una
// barra fluttuante in basso al centro, al posto della chat.

import { Check, Trash } from '@phosphor-icons/react';
import type { AiPreview, Block, BlockDraft } from '@/types';
import { BLOCK_REGISTRY } from './registry';

interface Props {
  preview: AiPreview;
}

interface ActionsProps {
  isLoading: boolean;
  onApply: () => void;
  onDiscard: () => void;
}

const noop = () => {};

function toBlock(draft: BlockDraft, index: number): Block {
  return {
    id: `ai-preview-${index}`,
    page_id: 'ai-preview',
    parent_block_id: null,
    type: draft.type,
    content: draft.content ?? {},
    text: draft.text ?? '',
    position: index,
    createdAt: 0,
    updatedAt: 0,
  };
}

export function AiPreviewOverlay({ preview }: Props) {
  if (preview.blocks.length === 0) return null;

  return (
    <div className={`ai-preview ai-preview--${preview.action}`} role="region" aria-label="Anteprima modifiche AI">
      {preview.action === 'generate' && preview.title && (
        <div className="page-title ai-preview__title">{preview.title}</div>
      )}
      <div className="ai-preview__blocks">
        {preview.blocks.map((draft, i) => {
          const Component = BLOCK_REGISTRY[draft.type];
          if (!Component) return null;
          return (
            <div className="block-row" key={i}>
              <div className="block-row__content">
                <Component
                  block={toBlock(draft, i)}
                  onUpdate={noop}
                  onDelete={noop}
                  onInsertAfter={noop}
                  onConvertType={noop}
                  readOnly
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AiPreviewActions({ isLoading, onApply, onDiscard }: ActionsProps) {
  return (
    <div className="ai-preview-bar" role="group" aria-label="Comandi anteprima AI">
      <button className="ai-preview-bar__apply" onClick={onApply} disabled={isLoading}>
        <Check size={14} weight="bold" />
        Applica
      </button>
      <button className="ai-preview-bar__discard" onClick={onDiscard} disabled={isLoading}>
        <Trash size={14} />
        Scarta
      </button>
    </div>
  );
}
