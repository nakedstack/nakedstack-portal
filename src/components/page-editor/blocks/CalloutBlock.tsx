import { useRef, useEffect, type KeyboardEvent } from 'react';
import type { BlockComponentProps } from '@/types';

export function CalloutBlock({ block, onUpdate, onDelete, onInsertAfter, readOnly }: BlockComponentProps) {
  const ref = useRef<HTMLDivElement>(null);
  const icon = block.content.icon ?? '';

  useEffect(() => {
    if (ref.current && ref.current.textContent !== block.text) {
      ref.current.textContent = block.text;
    }
  }, [block.id, block.text]);

  function handleInput() {
    onUpdate(block.id, { text: ref.current?.textContent ?? '' });
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onInsertAfter(block.id, 'paragraph'); }
    if (e.key === 'Backspace' && ref.current?.textContent === '') { e.preventDefault(); onDelete(block.id); }
  }

  return (
    <div className="block-callout" data-block-id={block.id}>
      <span className="block-callout__icon" aria-hidden>{icon}</span>
      <div
        ref={ref}
        className="block-callout__text"
        contentEditable={!readOnly}
        suppressContentEditableWarning
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        data-placeholder="Callout"
      />
    </div>
  );
}
