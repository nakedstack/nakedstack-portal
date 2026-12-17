import { useState, useCallback } from 'react';
import * as api from '@/api';
import type { AiBlockOp, AiDecision, AiPreview, Block, ChatEntry, PageTreeNode } from '@/types';
import type { ChatAdapter } from '@/components/chat/types';

interface Options {
  pageId: string;
  pageTitle: string;
  onBlocksChanged: (blocks: Block[], isEmpty: boolean) => void;
  /** Chiamato quando l'apply crea una nuova pagina: aggiorna l'albero e naviga. */
  onPageCreated?: (pageId: string, tree: PageTreeNode[], favorites: PageTreeNode[]) => void;
  language?: string;
  detailLevel?: string;
}

/**
 * Adapter della chat AI di pagina. L'operazione (chat, aggiungi, riscrivi, nuova pagina)
 * e sempre decisa da JEV lato backend: qui non esiste alcuna scelta manuale.
 */
export function usePageAIAdapter({
  pageId,
  pageTitle,
  onBlocksChanged,
  onPageCreated,
  language = 'it',
  detailLevel = 'base',
}: Options): ChatAdapter {
  const [history, setHistory] = useState<ChatEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pendingOps, setPendingOps] = useState<AiBlockOp[]>([]);
  const [preview, setPreview] = useState<AiPreview | null>(null);
  const [decision, setDecision] = useState<AiDecision | null>(null);

  const send = useCallback(async (message: string) => {
    setHistory(prev => [...prev, { role: 'user', content: message }]);
    setIsLoading(true);
    setPendingOps([]);
    setPreview(null);
    setDecision(null);

    try {
      const response = await api.callPageAI(pageId, {
        message,
        action: 'auto',
        history,
        language,
        detailLevel,
      });

      setHistory(prev => [...prev, { role: 'assistant', content: response.reply }]);
      if (response.hasBlockChanges) {
        setPendingOps(response.blockOps);
        setPreview(response.preview ?? null);
        setDecision(response.decision ? { ...response.decision, newPageTitle: response.pageTitle ?? response.decision.newPageTitle } : null);
      }
    } catch {
      setHistory(prev => [...prev, { role: 'assistant', content: 'Errore nel contattare l\'AI. Riprova.' }]);
    } finally {
      setIsLoading(false);
    }
  }, [pageId, history, language, detailLevel]);

  const applyOps = useCallback(async () => {
    if (pendingOps.length === 0) return;
    setIsLoading(true);
    try {
      const res = await api.applyAiOps(pageId, pendingOps, decision);
      if (res.pageCreated && res.tree && res.favorites) {
        onPageCreated?.(res.pageId, res.tree, res.favorites);
      } else {
        onBlocksChanged(res.blocks, res.isEmpty);
      }
    } catch (err) {
      console.error('[usePageAIAdapter] applyOps failed', err);
    } finally {
      setPendingOps([]);
      setPreview(null);
      setDecision(null);
      setIsLoading(false);
    }
  }, [pendingOps, pageId, decision, onBlocksChanged, onPageCreated]);

  const discardOps = useCallback(() => {
    setPendingOps([]);
    setPreview(null);
    setDecision(null);
  }, []);

  return {
    history,
    isLoading,
    isEnriching: false,
    send,
    placeholder: 'Chiedi, aggiungi o crea un nuovo argomento…',
    emptyHint: 'Scrivi una richiesta: l\'AI decide se rispondere, aggiungere alla pagina o creare una nuova pagina.',
    pendingOps,
    preview,
    applyOps,
    discardOps,
  };
}
