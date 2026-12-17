// Stato dell'editor di pagina: riceve dal backend blocchi e pagina gia pronti.
// Nessuna logica di dominio: ogni mutazione invia la richiesta e applica la risposta del server.

import { useState, useEffect, useCallback, useRef } from 'react';
import * as api from '@/api';
import type { Block, BlockContent, BlockType, Page } from '@/types';

const DEBOUNCE_MS = 500;

export function usePageEditor(pageId: string) {
  const [page, setPage] = useState<Page | null>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [isEmpty, setIsEmpty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pendingUpdates = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.fetchPageWithBlocks(pageId)
      .then(data => {
        if (cancelled) return;
        setPage(data.page);
        setBlocks(data.blocks);
        setIsEmpty(data.isEmpty);
        setError(null);
      })
      .catch(() => { if (!cancelled) setError('Impossibile caricare la pagina'); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [pageId]);

  const applyBlocks = useCallback((next: Block[], nextIsEmpty: boolean) => {
    setBlocks(next);
    setIsEmpty(nextIsEmpty);
  }, []);

  // Aggiornamento ottimistico del testo + salvataggio debounced sul server.
  const updateBlockText = useCallback((id: string, text: string) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, text } : b));

    if (pendingUpdates.current.has(id)) clearTimeout(pendingUpdates.current.get(id)!);
    pendingUpdates.current.set(id, setTimeout(() => {
      api.updateBlock(id, { text })
        .then(res => applyBlocks(res.blocks, res.isEmpty))
        .catch(console.error);
      pendingUpdates.current.delete(id);
    }, DEBOUNCE_MS));
  }, [applyBlocks]);

  const updateBlockContent = useCallback((id: string, content: BlockContent) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, content } : b));
    api.updateBlock(id, { content })
      .then(res => applyBlocks(res.blocks, res.isEmpty))
      .catch(console.error);
  }, [applyBlocks]);

  const updateBlockExpanded = useCallback((id: string, expanded: boolean) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, content: { ...b.content, expanded } } : b));
    api.updateBlock(id, { expanded })
      .then(res => applyBlocks(res.blocks, res.isEmpty))
      .catch(console.error);
  }, [applyBlocks]);

  const convertBlockType = useCallback(async (id: string, type: BlockType) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, type } : b));
    const res = await api.updateBlock(id, { type });
    applyBlocks(res.blocks, res.isEmpty);
  }, [applyBlocks]);

  const insertBlockAfter = useCallback(async (afterId: string, type: BlockType): Promise<Block | null> => {
    const res = await api.createBlock({ page_id: pageId, type, after_id: afterId || undefined });
    applyBlocks(res.blocks, res.isEmpty);
    return res.block;
  }, [pageId, applyBlocks]);

  const deleteBlock = useCallback(async (id: string) => {
    const res = await api.deleteBlock(id);
    applyBlocks(res.blocks, res.isEmpty);
  }, [applyBlocks]);

  const reorderBlocks = useCallback(async (activeId: string, overId: string) => {
    const res = await api.reorderBlocks(pageId, activeId, overId);
    applyBlocks(res.blocks, res.isEmpty);
  }, [pageId, applyBlocks]);

  const updateTitle = useCallback(async (title: string) => {
    setPage(prev => prev ? { ...prev, title } : prev);
    const res = await api.updatePage(pageId, { title });
    setPage(res.page);
  }, [pageId]);

  const insertBlocksBulk = useCallback(async (drafts: { type: BlockType; content: BlockContent; text: string }[], afterId?: string | null) => {
    const res = await api.insertBlocksBulk(pageId, drafts, afterId);
    applyBlocks(res.blocks, res.isEmpty);
  }, [pageId, applyBlocks]);

  const replaceAllBlocks = useCallback(async (drafts: { type: BlockType; content: BlockContent; text: string }[]) => {
    const res = await api.replaceBlocks(pageId, drafts);
    applyBlocks(res.blocks, res.isEmpty);
  }, [pageId, applyBlocks]);

  return {
    page, blocks, isEmpty, loading, error,
    applyBlocks,
    updateBlockText, updateBlockContent, updateBlockExpanded, convertBlockType, insertBlockAfter, deleteBlock, reorderBlocks, updateTitle,
    insertBlocksBulk, replaceAllBlocks,
  };
}
