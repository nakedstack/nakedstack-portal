import { useState, useCallback } from 'react';
import * as api from '@/api';
import type { ChatEntry } from '@/types';
import type { ChatAdapter } from '@/components/chat/types';

/** Chat AI generale, usata quando non c'e ancora una pagina. */
export function useGeneralAIAdapter(language = 'it', detailLevel = 'base'): ChatAdapter {
  const [history, setHistory] = useState<ChatEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const send = useCallback(async (message: string) => {
    setHistory(prev => [...prev, { role: 'user', content: message }]);
    setIsLoading(true);
    try {
      const res = await api.callChat({ question: message, history, language, detailLevel });
      setHistory(prev => [...prev, { role: 'assistant', content: res.answer }]);
    } catch {
      setHistory(prev => [...prev, { role: 'assistant', content: 'Errore nel contattare l\'AI. Riprova.' }]);
    } finally {
      setIsLoading(false);
    }
  }, [history, language, detailLevel]);

  return {
    history,
    isLoading,
    isEnriching: false,
    send,
    placeholder: 'Chiedi qualcosa all\'AI…',
    emptyHint: 'Scrivi una domanda: l\'AI risponde usando le conoscenze indicizzate.',
  };
}