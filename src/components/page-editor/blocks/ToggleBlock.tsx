import { useRef, useEffect, type KeyboardEvent } from 'react';
import type { BlockComponentProps } from '@/types';
import { CaretRight } from '@phosphor-icons/react';

export function ToggleBlock({ block, onUpdate, onDelete, onInsertAfter, readOnly }: BlockComponentProps) {
  const ref = useRef<HTMLDivElement>(null);
  const expanded = block.content.expanded ?? false;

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

  function toggleExpand() {
    onUpdate(block.id, { expanded: !expanded });
  }

  return (
    <div className="block-toggle" data-block-id={block.id}>
      <div className="block-toggle__header">
        <button
          className={`block-toggle__arrow${expanded ? ' block-toggle__arrow--open' : ''}`}
          onClick={toggleExpand}
          aria-label={expanded ? 'Collapse' : 'Expand'}
        >
          <CaretRight size={14} weight="bold" />
        </button>
        <div
          ref={ref}
          className="block-toggle__summary"
          contentEditable={!readOnly}
          suppressContentEditableWarning
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          data-placeholder="Toggle"
        />
      </div>
      {expanded && <div className="block-toggle__children" />}
    </div>
  );
}
