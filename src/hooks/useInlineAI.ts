import { useState, useCallback } from 'react';
import * as api from '@/api';
import type { BlockContent } from '@/types';
import { clearBrowserSelection } from './useTextSelection';

export type InlineAction = 'improve' | 'summarize' | 'continue' | 'ask';

interface Options {
  pageId: string;
  onApply: (blockId: string, content: BlockContent) => void;
}

export interface InlineAIState {
  isLoading: boolean;
  pendingText: string | null;
  pendingBlockId: string | null;
  request: (blockId: string, selectedText: string, action: InlineAction, customPrompt?: string) => void;
  apply: () => void;
  discard: () => void;
}

export function useInlineAI({ pageId, onApply }: Options): InlineAIState {
  const [isLoading, setIsLoading] = useState(false);
  const [pendingText, setPendingText] = useState<string | null>(null);
  const [pendingBlockId, setPendingBlockId] = useState<string | null>(null);

  const request = useCallback(async (
    blockId: string,
    selectedText: string,
    action: InlineAction,
    customPrompt?: string,
  ) => {
    setIsLoading(true);
    setPendingBlockId(blockId);
    setPendingText(null);

    try {
      const response = await api.callInlineAI(pageId, {
        block_id: blockId,
        selected_text: selectedText,
        action,
        custom_prompt: customPrompt,
      });
      setPendingText(response.text);
    } catch {
      setPendingText(null);
      setPendingBlockId(null);
    } finally {
      setIsLoading(false);
    }
  }, [pageId]);

  const apply = useCallback(() => {
    if (!pendingText || !pendingBlockId) return;
    onApply(pendingBlockId, { rich_text: [{ text: pendingText, annotations: {} }] });
    setPendingText(null);
    setPendingBlockId(null);
    clearBrowserSelection();
  }, [pendingText, pendingBlockId, onApply]);

  const discard = useCallback(() => {
    setPendingText(null);
    setPendingBlockId(null);
    clearBrowserSelection();
  }, []);

  return { isLoading, pendingText, pendingBlockId, request, apply, discard };
}
