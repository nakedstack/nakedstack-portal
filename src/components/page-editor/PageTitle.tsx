import { useRef, useEffect, type KeyboardEvent } from 'react';

interface Props {
  title: string;
  onChange: (title: string) => void;
  readOnly?: boolean;
}

export function PageTitle({ title, onChange, readOnly }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current && ref.current.textContent !== title) {
      ref.current.textContent = title;
    }
  }, [title]);

  function handleInput() {
    onChange(ref.current?.textContent ?? '');
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      const firstBlock = document.querySelector<HTMLElement>('[data-block-id] [contenteditable="true"]');
      firstBlock?.focus();
    }
  }

  return (
    <div
      ref={ref}
      className="page-title"
      contentEditable={!readOnly}
      suppressContentEditableWarning
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      data-placeholder="Untitled"
      aria-label="Page title"
    />
  );
}
