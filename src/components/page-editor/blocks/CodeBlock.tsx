import { useRef, useEffect, type KeyboardEvent } from 'react';
import type { BlockComponentProps } from '@/types';

export function CodeBlock({ block, onUpdate, onDelete, onInsertAfter, readOnly }: BlockComponentProps) {
  const ref = useRef<HTMLElement>(null);
  const lang = block.content.language ?? 'plaintext';

  useEffect(() => {
    if (ref.current && ref.current.textContent !== block.text) {
      ref.current.textContent = block.text;
    }
  }, [block.id, block.text]);

  function handleInput() {
    onUpdate(block.id, { text: ref.current?.textContent ?? '' });
  }

  function handleKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); onInsertAfter(block.id, 'paragraph'); }
    if (e.key === 'Backspace' && ref.current?.textContent === '') { e.preventDefault(); onDelete(block.id); }
  }

  return (
    <div className="block-code">
      <div className="block-code__lang-label">{lang}</div>
      <pre>
        <code
          ref={ref}
          className={`language-${lang}`}
          contentEditable={!readOnly}
          suppressContentEditableWarning
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          data-block-id={block.id}
        />
      </pre>
    </div>
  );
}
