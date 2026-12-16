import { useState, useCallback } from 'react';
import * as api from '@/api';
import type { AIAction, AiBlockOp, ChatEntry } from '@/types';
import type { ChatAdapter } from '@/components/chat/types';

interface Options {
  pageId: string;
  pageTitle: string;
  onBlocksChanged: (blocks: import('@/types').Block[], isEmpty: boolean) => void;
  language?: string;
  detailLevel?: string;
}

export function usePageAIAdapter({
  pageId,
  pageTitle,
  onBlocksChanged,
  language = 'it',
  detailLevel = 'base',
}: Options): ChatAdapter {
  const [history, setHistory] = useState<ChatEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pendingOps, setPendingOps] = useState<AiBlockOp[]>([]);
  const [preview, setPreview] = useState<import('@/types').AiPreview | null>(null);
  const [currentAction, setCurrentAction] = useState<AIAction>('chat');

  const send = useCallback(async (message: string) => {
    setHistory(prev => [...prev, { role: 'user', content: message }]);
    setIsLoading(true);
    setPendingOps([]);
    setPreview(null);

    try {
      const response = await api.callPageAI(pageId, {
        message,
        action: currentAction,
        history,
        language,
        detailLevel,
      });

      setHistory(prev => [...prev, { role: 'assistant', content: response.reply }]);
      if (response.hasBlockChanges) {
        setPendingOps(response.blockOps);
        setPreview(response.preview ?? null);
      }
    } catch {
      setHistory(prev => [...prev, { role: 'assistant', content: 'Errore nel contattare l\'AI. Riprova.' }]);
    } finally {
      setIsLoading(false);
    }
  }, [pageId, currentAction, history, language, detailLevel]);

  const applyOps = useCallback(async () => {
    if (pendingOps.length === 0) return;
    setIsLoading(true);
    try {
      const res = await api.applyAiOps(pageId, pendingOps);
      onBlocksChanged(res.blocks, res.isEmpty);
    } catch (err) {
      console.error('[usePageAIAdapter] applyOps failed', err);
    } finally {
      setPendingOps([]);
      setPreview(null);
      setIsLoading(false);
    }
  }, [pendingOps, pageId, onBlocksChanged]);

  const discardOps = useCallback(() => {
    setPendingOps([]);
    setPreview(null);
  }, []);

  return {
    history,
    isLoading,
    isEnriching: false,
    send,
    placeholder: currentAction === 'chat'
      ? `Chiedi qualcosa su "${pageTitle}"…`
      : currentAction === 'generate'
        ? 'Descrivi il contenuto da generare…'
        : currentAction === 'append'
          ? 'Cosa vuoi aggiungere?'
          : 'Descrivi come riscrivere la pagina…',
    emptyHint: 'Seleziona una modalità e inizia a interagire con l\'AI.',
    pendingOps,
    preview,
    applyOps,
    discardOps,
    currentAction,
    setAction: setCurrentAction,
  };
}
