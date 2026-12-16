import { useRef, useEffect, type KeyboardEvent } from 'react';
import type { BlockComponentProps } from '@/types';

const TAG: Record<string, 'h1' | 'h2' | 'h3'> = {
  heading_1: 'h1',
  heading_2: 'h2',
  heading_3: 'h3',
};

export function HeadingBlock({ block, onUpdate, onDelete, onInsertAfter, readOnly }: BlockComponentProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const Tag = TAG[block.type] ?? 'h2';

  useEffect(() => {
    if (ref.current && ref.current.textContent !== block.text) {
      ref.current.textContent = block.text;
    }
  }, [block.id, block.text]);

  function handleInput() {
    onUpdate(block.id, { text: ref.current?.textContent ?? '' });
  }

  function handleKeyDown(e: KeyboardEvent<HTMLHeadingElement>) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onInsertAfter(block.id, 'paragraph'); }
    if (e.key === 'Backspace' && ref.current?.textContent === '') { e.preventDefault(); onDelete(block.id); }
  }

  return (
    <Tag
      ref={ref}
      className={`block-heading block-heading--${block.type}`}
      contentEditable={!readOnly}
      suppressContentEditableWarning
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      data-placeholder={`Heading ${Tag.replace('h', '')}`}
      data-block-id={block.id}
    />
  );
}
