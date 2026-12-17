import { useState, useRef, useEffect, useCallback, type FormEvent } from 'react';
import { X, PaperPlaneRight, Sparkle } from '@phosphor-icons/react';
import type { ChatAdapter } from './types';

interface Props {
  adapter: ChatAdapter;
  isOpen: boolean;
  onToggle: () => void;
}

/**
 * Chat AI fluttuante in basso al centro. Non espone scelte manuali:
 * l'operazione (rispondere, aggiungere, riscrivere, creare una nuova pagina)
 * e decisa da JEV lato backend. L'anteprima delle modifiche vive nella pagina.
 */
export function AIChatPanel({ adapter, isOpen, onToggle }: Props) {
  const { history, isLoading, send, placeholder, emptyHint } = adapter;

  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isLoading]);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const handleSubmit = useCallback((e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    send(trimmed);
    setInput('');
  }, [input, isLoading, send]);

  if (!isOpen) {
    return (
      <button className="ai-dock__pill" onClick={onToggle} aria-label="Apri AI">
        <Sparkle size={16} weight="fill" />
        Chiedi all&apos;AI
      </button>
    );
  }

  return (
    <div className="ai-dock" role="dialog" aria-label="Assistente AI">
      <div className="ai-dock__header">
        <span className="ai-dock__title">
          <Sparkle size={14} weight="fill" />
          Assistente AI
        </span>
        <button className="ai-dock__close" onClick={onToggle} aria-label="Chiudi AI">
          <X size={14} weight="bold" />
        </button>
      </div>

      <div className="ai-dock__messages">
        {history.length === 0 && !isLoading && (
          <p className="ai-dock__empty">{emptyHint}</p>
        )}
        {history.map((msg, i) => (
          <div key={i} className={`ai-dock__msg ai-dock__msg--${msg.role}`}>
            {msg.content}
          </div>
        ))}
        {isLoading && (
          <div className="ai-dock__msg ai-dock__msg--assistant ai-dock__msg--loading">
            Elaborando…
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form className="ai-dock__form" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          className="ai-dock__input"
          placeholder={placeholder}
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={isLoading}
          autoComplete="off"
          aria-label={placeholder}
        />
        <button
          type="submit"
          className="ai-dock__send"
          disabled={isLoading || !input.trim()}
          aria-label="Invia"
        >
          <PaperPlaneRight size={16} weight="duotone" />
        </button>
      </form>
    </div>
  );
}
