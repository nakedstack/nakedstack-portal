import {
  Sparkle,
  TextHOne,
  ListBullets,
  Quotes,
  Code,
  Info,
  NotePencil,
} from '@phosphor-icons/react';
import type { BlockType } from '@/types';

interface Suggestion {
  label: string;
  icon: React.ReactNode;
  action: 'block' | 'ai';
  blockType?: BlockType;
}

const SUGGESTIONS: Suggestion[] = [
  { label: 'Chiedi all\'AI',  icon: <Sparkle size={14} weight="duotone" />, action: 'ai' },
  { label: 'Appunti',         icon: <NotePencil size={14} />,               action: 'block', blockType: 'paragraph' },
  { label: 'Intestazione',    icon: <TextHOne size={14} />,                 action: 'block', blockType: 'heading_1' },
  { label: 'Lista',           icon: <ListBullets size={14} />,              action: 'block', blockType: 'bulleted_list_item' },
  { label: 'Citazione',       icon: <Quotes size={14} />,                   action: 'block', blockType: 'quote' },
  { label: 'Callout',         icon: <Info size={14} />,                     action: 'block', blockType: 'callout' },
  { label: 'Codice',          icon: <Code size={14} />,                     action: 'block', blockType: 'code' },
];

const PILL_CLASS =
  'group inline-flex items-center gap-[0.4rem] px-[0.9rem] py-[0.45rem] bg-surface border border-line rounded-full text-muted text-[0.82rem] font-medium cursor-pointer shadow-sm transition-[background-color,border-color,color,box-shadow,transform] duration-[180ms] hover:bg-[#f0f6ff] hover:border-[rgba(0,105,255,0.35)] hover:text-blue hover:shadow-[0_4px_12px_rgba(0,105,255,0.12)] hover:-translate-y-px active:translate-y-0';

const AI_PILL_CLASS =
  'bg-linear-to-br from-[#e5f0ff] to-[#f0f8ff] border-[rgba(0,105,255,0.35)] text-blue font-semibold hover:from-[#d6e8ff] hover:to-[#e5f0ff] hover:border-[rgba(0,105,255,0.55)] hover:shadow-[0_4px_14px_rgba(0,105,255,0.18)]';

const ICON_CLASS = 'text-faint transition-colors duration-[180ms] group-hover:text-blue';

interface Props {
  onInsertBlock: (type: BlockType) => void;
  onOpenAI: () => void;
}

export function EmptyPageSuggestions({ onInsertBlock, onOpenAI }: Props) {
  function handleClick(s: Suggestion) {
    if (s.action === 'ai') {
      onOpenAI();
    } else if (s.blockType) {
      onInsertBlock(s.blockType);
    }
  }

  return (
    <div className="flex flex-col gap-3 mt-auto pt-5 border-t border-line-soft">
      <span className="text-[0.72rem] font-semibold text-faint tracking-[0.08em] uppercase">Inizia con</span>
      <div className="flex flex-row flex-wrap gap-2">
        {SUGGESTIONS.map(s => {
          const isAi = s.action === 'ai';
          return (
            <button
              key={s.label}
              className={`${PILL_CLASS}${isAi ? ` ${AI_PILL_CLASS}` : ''}`}
              onClick={() => handleClick(s)}
            >
              <span className={isAi ? 'text-blue' : ICON_CLASS}>{s.icon}</span>
              {s.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}