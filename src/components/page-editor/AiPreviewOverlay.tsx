// Anteprima in pagina delle modifiche proposte dall'AI: la pagina completa come sara
// alla fine, con i blocchi resi dagli stessi componenti della pagina. I blocchi invariati
// restano normali; quelli aggiunti o modificati sono evidenziati sul posto (anche in mezzo
// ai paragrafi). Nessuna etichetta o informazione aggiuntiva: solo il contenuto.
// I comandi Applica/Scarta vivono in una barra fluttuante in basso al centro.

import { Check, Trash } from '@phosphor-icons/react';
import type { AiPreview, AiPreviewBlock, Block } from '@/types';
import { BLOCK_REGISTRY } from './registry';
import { pageTitleClassName } from './PageTitle';

interface Props {
  preview: AiPreview;
}

interface ActionsProps {
  isLoading: boolean;
  onApply: () => void;
  onDiscard: () => void;
}

const noop = () => {};

function toBlock(item: AiPreviewBlock, index: number): Block {
  return {
    id: item.id ?? `ai-preview-${index}`,
    page_id: 'ai-preview',
    parent_block_id: null,
    type: item.type,
    content: item.content ?? {},
    text: item.text ?? '',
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
        <div className={`page-title ai-preview__title ${pageTitleClassName}`}>{preview.title}</div>
      )}
      <div className="ai-preview__blocks">
        {preview.blocks.map((item, i) => {
          const Component = BLOCK_REGISTRY[item.type];
          if (!Component) return null;
          const changed = item.change !== 'unchanged';
          return (
            <div
              className={`block-row group relative flex items-start rounded-[6px] py-[0.15rem] transition-colors${changed ? ` ai-preview__change ai-preview__change--${item.change}` : ''}`}
              key={item.id ?? `new-${i}`}
            >
              <div className="block-row__content flex-1 min-w-0">
                <Component
                  block={toBlock(item, i)}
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
