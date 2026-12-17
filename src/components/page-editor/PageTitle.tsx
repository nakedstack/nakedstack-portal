import { useRef, useEffect, type KeyboardEvent } from 'react';

interface Props {
  title: string;
  onChange: (title: string) => void;
  readOnly?: boolean;
}

// Titolo assegnato alle pagine appena create: in editor va mostrato come placeholder.
const DEFAULT_TITLE = 'Nuova pagina';

// Stile condiviso del titolo pagina (usato anche dalla bozza di pagina vuota).
export const pageTitleClassName =
  'block w-full font-sans text-[2.75rem] font-bold text-ink leading-[1.15] tracking-[-0.03em] border-none outline-none bg-transparent resize-none p-0 m-0 mb-3 empty:before:content-[attr(data-placeholder)] empty:before:text-[#9aa7bd] empty:before:pointer-events-none focus:rounded-[6px] focus:shadow-[0_0_0_2px_var(--blue-soft)] focus-visible:outline-none max-md:text-[2rem]';

export function PageTitle({ title, onChange, readOnly }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const isDefaultTitle = title === DEFAULT_TITLE;
  const displayTitle = isDefaultTitle ? '' : title;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (displayTitle === '') {
      // Svuota anche eventuali nodi residui (es. <br>) per far tornare il placeholder.
      if (el.innerHTML !== '') el.innerHTML = '';
    } else if (el.textContent !== displayTitle) {
      el.textContent = displayTitle;
    }
  }, [displayTitle]);

  function handleInput() {
    const el = ref.current;
    if (!el) return;
    const text = el.textContent ?? '';
    // Cancellando tutto il browser puo lasciare un <br>: va rimosso per far tornare il placeholder.
    if (text === '' && el.innerHTML !== '') el.innerHTML = '';
    onChange(text);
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
      className={`page-title ${pageTitleClassName}`}
      contentEditable={!readOnly}
      suppressContentEditableWarning
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      data-placeholder={DEFAULT_TITLE}
      aria-label="Titolo pagina"
    />
  );
}