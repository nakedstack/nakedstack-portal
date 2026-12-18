import { useState, useCallback } from "react";
import * as api from "@/api";
import { clearBrowserSelection, type TextSelection } from "./useTextSelection";

export type InlineAction = "improve" | "summarize" | "continue" | "ask";

interface Options {
  pageId: string;
  onApply: (selection: TextSelection, text: string) => void | Promise<void>;
}

export interface InlineAIState {
  isLoading: boolean;
  pendingText: string | null;
  pendingSelection: TextSelection | null;
  request: (
    selection: TextSelection,
    action: InlineAction,
    customPrompt?: string,
  ) => void;
  apply: () => void;
  discard: () => void;
}

export function useInlineAI({ pageId, onApply }: Options): InlineAIState {
  const [isLoading, setIsLoading] = useState(false);
  const [pendingText, setPendingText] = useState<string | null>(null);
  const [pendingSelection, setPendingSelection] =
    useState<TextSelection | null>(null);

  const request = useCallback(
    async (
      selection: TextSelection,
      action: InlineAction,
      customPrompt?: string,
    ) => {
      setIsLoading(true);
      setPendingSelection(selection);
      setPendingText("");

      try {
        const response = await api.callInlineAIStream(
          pageId,
          {
            block_id: selection.startBlockId ?? "",
            selected_text: selection.text,
            action,
            custom_prompt: customPrompt,
          },
          (delta) => setPendingText((prev) => (prev ?? "") + delta),
        );
        setPendingText(response.text);
      } catch {
        setPendingText(null);
        setPendingSelection(null);
      } finally {
        setIsLoading(false);
      }
    },
    [pageId],
  );

  const apply = useCallback(() => {
    if (!pendingText || !pendingSelection) return;
    void onApply(pendingSelection, pendingText);
    setPendingText(null);
    setPendingSelection(null);
    clearBrowserSelection();
  }, [pendingText, pendingSelection, onApply]);

  const discard = useCallback(() => {
    setPendingText(null);
    setPendingSelection(null);
    clearBrowserSelection();
  }, []);

  return { isLoading, pendingText, pendingSelection, request, apply, discard };
}
