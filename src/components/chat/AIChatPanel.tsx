import { useState, useRef, useEffect, useCallback, type FormEvent } from 'react';
import { PaperPlaneRight, Sparkle } from '@phosphor-icons/react';
import type { ChatAdapter } from './types';
import { AiTriggerButton } from './AiTriggerButton';
import { Button, Drawer, Input } from '@/components/ui';

interface Props {
  adapter: ChatAdapter;
  isOpen: boolean;
  onToggle: () => void;
}

const MSG_BASE =
  'max-w-[85%] whitespace-pre-wrap break-words rounded-lg px-3 py-2 text-[0.85rem] leading-relaxed';

/**
 * Chat AI in un modale laterale. Non espone scelte manuali:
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
    return <AiTriggerButton onClick={onToggle} />;
  }

  return (
    <Drawer
      open={isOpen}
      onClose={onToggle}
      ariaLabel="Assistente AI"
      title={
        <span className="inline-flex items-center gap-2">
          <Sparkle size={14} weight="fill" className="text-blue" />
          Assistente AI
        </span>
      }
      footer={
        <form className="flex items-center gap-2" onSubmit={handleSubmit}>
          <Input
            ref={inputRef}
            type="text"
            placeholder={placeholder}
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={isLoading}
            autoComplete="off"
            aria-label={placeholder}
            className="h-11"
          />
          <Button
            type="submit"
            variant="primary"
            size="iconLg"
            disabled={isLoading || !input.trim()}
            aria-label="Invia"
          >
            <PaperPlaneRight size={16} weight="duotone" />
          </Button>
        </form>
      }
    >
      <div className="flex flex-1 flex-col gap-2 px-4 py-3">
        {history.length === 0 && !isLoading && (
          <p className="m-0 px-2 py-3 text-center text-[0.82rem] leading-relaxed text-muted">
            {emptyHint}
          </p>
        )}
        {history.map((msg, i) => (
          <div
            key={i}
            className={`${MSG_BASE}${msg.role === 'user' ? ' self-end bg-ink text-white' : ' self-start bg-paper text-ink'}`}
          >
            {msg.content}
          </div>
        ))}
        {isLoading && (
          <div className={`${MSG_BASE} self-start bg-paper italic text-faint`}>
            Elaborando…
          </div>
        )}
        <div ref={endRef} />
      </div>
    </Drawer>
  );
}