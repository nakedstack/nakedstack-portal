import { useRef, useEffect, type KeyboardEvent } from 'react';
import type { BlockComponentProps } from '@/types';

// Stile condiviso del paragrafo (usato anche dalla bozza di pagina vuota).
export const paragraphBlockClassName =
  'block w-full outline-none border-none bg-transparent font-sans text-[0.98rem] leading-[1.75] text-ink caret-ink py-[0.2rem] break-words empty:focus:before:content-[attr(data-placeholder)] empty:focus:before:text-faint empty:focus:before:pointer-events-none focus-visible:outline-none';

export function ParagraphBlock({ block, onUpdate, onDelete, onInsertAfter, readOnly }: BlockComponentProps) {
  const ref = useRef<HTMLDivElement>(null);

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
    <div
      ref={ref}
      className={`block-paragraph ${paragraphBlockClassName}`}
      contentEditable={!readOnly}
      suppressContentEditableWarning
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      data-placeholder="Scrivi qualcosa, o premi '/' per i comandi…"
      data-block-id={block.id}
    />
  );
}