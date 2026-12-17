import {
  TextHOne,
  ListBullets,
  Quotes,
  Code,
  Info,
  NotePencil,
} from '@phosphor-icons/react';
import type { BlockType } from '@/types';
import { Chip } from '@/components/ui';

interface Suggestion {
  label: string;
  icon: React.ReactNode;
  blockType: BlockType;
}

const SUGGESTIONS: Suggestion[] = [
  { label: 'Appunti',      icon: <NotePencil size={14} />,  blockType: 'paragraph' },
  { label: 'Intestazione', icon: <TextHOne size={14} />,    blockType: 'heading_1' },
  { label: 'Lista',        icon: <ListBullets size={14} />, blockType: 'bulleted_list_item' },
  { label: 'Citazione',    icon: <Quotes size={14} />,      blockType: 'quote' },
  { label: 'Callout',      icon: <Info size={14} />,        blockType: 'callout' },
  { label: 'Codice',       icon: <Code size={14} />,        blockType: 'code' },
];

interface Props {
  onInsertBlock: (type: BlockType) => void;
}

export function EmptyPageSuggestions({ onInsertBlock }: Props) {
  return (
    <div className="mt-auto flex min-w-0 flex-nowrap items-center gap-2 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {SUGGESTIONS.map(s => (
        <Chip
          key={s.label}
          variant="default"
          size="sm"
          icon={s.icon}
          onClick={() => onInsertBlock(s.blockType)}
        >
          {s.label}
        </Chip>
      ))}
    </div>
  );
}