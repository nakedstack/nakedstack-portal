import {
  useRef,
  useEffect,
  useLayoutEffect,
  useState,
  useMemo,
  useCallback,
} from "react";
import { useNavigate, useLocation } from "react-router-dom";
import * as api from "@/api";
import { usePageEditor } from "@/hooks/usePageEditor";
import { usePageAncestors } from "@/hooks/usePageAncestors";
import { useAssistant } from "@/lib/assistant-context";
import { buildStreamingPreview } from "@/lib/streaming-preview";
import { useTextSelection, type TextSelection } from "@/hooks/useTextSelection";
import { useCrossBlockSelection } from "@/hooks/useCrossBlockSelection";
import { useInlineAI } from "@/hooks/useInlineAI";
import { SelectionToolbar } from "./SelectionToolbar";
import { PageTitle } from "./PageTitle";
import { Button, PageLayout } from "@/components/ui";
import { TreeStructure } from "@phosphor-icons/react";
import { PageBreadcrumb } from "./PageBreadcrumb";
import { BlockList } from "./BlockList";
import { EmptyPageSuggestions } from "./EmptyPageSuggestions";
import { AiPreviewOverlay, AiPreviewActions } from "./AiPreviewOverlay";
import { ContentProfilePanel } from "./ContentProfilePanel";
import type { BlockType, ContentProfile } from "@/types";

interface Props {
  pageId: string;
}

export function PageEditor({ pageId }: Props) {
  const {
    page,
    blocks,
    isEmpty,
    loading,
    error,
    applyBlocks,
    updateBlockText,
    updateBlockContent,
    updateBlockExpanded,
    convertBlockType,
    insertBlockAfter,
    deleteBlock,
    reorderBlocks,
    updateTitle,
  } = usePageEditor(pageId);

  const { ancestors } = usePageAncestors(pageId);
  const {
    preview,
    streamingPreview,
    applied,
    isLoading: aiLoading,
    applyOps,
    discardOps,
  } = useAssistant();
  const navigate = useNavigate();
  const location = useLocation();
  const focusTarget = (location.state as { focus?: "title" | "block" } | null)
    ?.focus;
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [editorEl, setEditorEl] = useState<HTMLDivElement | null>(null);
  const setEditorNode = useCallback((el: HTMLDivElement | null) => {
    editorRef.current = el;
    setEditorEl(el);
  }, []);
  const lastAppliedNonce = useRef(0);
  const [contentProfile, setContentProfile] = useState<ContentProfile | null>(
    null,
  );

  // Carica il profilo aggiornato della pagina o cartella (sintesi, tag, temi, toni, riflessioni e altri tratti).
  useEffect(() => {
    if (!page) {
      setContentProfile(null);
      return;
    }
    let cancelled = false;
    api
      .fetchContentProfile(pageId)
      .then((profile) => {
        if (!cancelled) setContentProfile(profile);
      })
      .catch(() => {
        if (!cancelled) setContentProfile(null);
      });
    return () => {
      cancelled = true;
    };
  }, [pageId, page?.kind]);

  // Applica i blocchi restituiti dall'assistente quando l'anteprima viene confermata.
  useLayoutEffect(() => {
    if (
      applied &&
      applied.pageId === pageId &&
      applied.nonce !== lastAppliedNonce.current
    ) {
      lastAppliedNonce.current = applied.nonce;
      applyBlocks(applied.blocks, applied.isEmpty);
    }
  }, [applied, pageId, applyBlocks]);

  // Anteprima in pagina: prima quella in streaming, poi quella finale dell'AI.
  const livePreview = useMemo(() => {
    if (preview) return preview;
    if (!streamingPreview || streamingPreview.action === "chat") return null;
    if (streamingPreview.pageId !== pageId) return null;
    if (streamingPreview.blocks.length === 0 && !streamingPreview.title)
      return null;
    return buildStreamingPreview(blocks, streamingPreview);
  }, [preview, streamingPreview, blocks, pageId]);

  const applySelectionResult = useCallback(
    async (selection: TextSelection, result: string) => {
      if (!selection.startBlockId || !selection.endBlockId) return;
      const startBlock = blocks.find((b) => b.id === selection.startBlockId);
      const endBlock = blocks.find((b) => b.id === selection.endBlockId);
      if (!startBlock || !endBlock) return;

      const startIndex = blocks.findIndex((b) => b.id === startBlock.id);
      const endIndex = blocks.findIndex((b) => b.id === endBlock.id);
      if (startIndex < 0 || endIndex < 0) return;
      const from = Math.min(startIndex, endIndex);
      const to = Math.max(startIndex, endIndex);
      const selectedBlocks = blocks.slice(from, to + 1);
      if (selectedBlocks.some((b) => b.type === "table")) return;

      if (startBlock.id === endBlock.id) {
        const newText =
          startBlock.text.slice(0, selection.startOffset) +
          result +
          startBlock.text.slice(selection.endOffset);
        const res = await api.updateBlock(startBlock.id, { text: newText });
        applyBlocks(res.blocks, res.isEmpty);
        return;
      }

      const newStartText =
        startBlock.text.slice(0, selection.startOffset) + result;
      const newEndText = endBlock.text.slice(selection.endOffset);

      let res = await api.updateBlock(startBlock.id, { text: newStartText });
      applyBlocks(res.blocks, res.isEmpty);

      if (newEndText.length > 0) {
        res = await api.updateBlock(endBlock.id, { text: newEndText });
        applyBlocks(res.blocks, res.isEmpty);
      } else {
        const del = await api.deleteBlock(endBlock.id);
        applyBlocks(del.blocks, del.isEmpty);
      }

      for (let i = from + 1; i < to; i++) {
        const del = await api.deleteBlock(blocks[i].id);
        applyBlocks(del.blocks, del.isEmpty);
      }
    },
    [blocks, applyBlocks],
  );

  const crossSelection = useCrossBlockSelection(editorEl);
  const nativeSelection = useTextSelection(editorRef);
  const textSelection = crossSelection.selection ?? nativeSelection;
  const inlineAI = useInlineAI({ pageId, onApply: applySelectionResult });

  const didAutoFocus = useRef(false);
  useEffect(() => {
    didAutoFocus.current = false;
  }, [pageId]);
  useEffect(() => {
    if (loading || didAutoFocus.current || !editorRef.current) return;
    const titleEl = editorRef.current.querySelector<HTMLElement>(".page-title");
    const firstBlock = editorRef.current.querySelector<HTMLElement>(
      '[data-block-id] [contenteditable="true"]',
    );
    const target = focusTarget === "block" ? firstBlock : titleEl;
    if (target) {
      target.focus();
      didAutoFocus.current = true;
    }
  }, [loading, pageId, focusTarget]);

  function handleEditorClick(e: React.MouseEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement;
    // Il click a fine trascinamento (anche dentro un solo blocco, ma rilasciato fuori)
    // non e un clic nello spazio vuoto: spostare il focus azzererebbe la selezione.
    if (crossSelection.selection) return;
    const nativeSel = window.getSelection();
    if (nativeSel && !nativeSel.isCollapsed) return;
    if (
      target.closest("[contenteditable]") ||
      target.closest("button") ||
      target.closest("input")
    )
      return;
    const editables = editorRef.current?.querySelectorAll<HTMLElement>(
      '[contenteditable="true"]',
    );
    const last = editables?.[editables.length - 1];
    last?.focus();
  }

  if (loading) {
    return (
      <PageLayout>
        <div className="py-16 text-center text-[0.9rem] text-faint">
          Caricamento…
        </div>
      </PageLayout>
    );
  }
  if (error || !page) {
    return (
      <PageLayout>
        <div className="py-16 text-center text-[0.9rem] text-faint">
          {error ?? "Pagina non trovata"}
        </div>
      </PageLayout>
    );
  }

  const selectionStartIndex = textSelection?.startBlockId
    ? blocks.findIndex((b) => b.id === textSelection.startBlockId)
    : -1;
  const selectionEndIndex = textSelection?.endBlockId
    ? blocks.findIndex((b) => b.id === textSelection.endBlockId)
    : -1;
  const canInlineAI =
    selectionStartIndex >= 0 &&
    selectionEndIndex >= 0 &&
    blocks
      .slice(
        Math.min(selectionStartIndex, selectionEndIndex),
        Math.max(selectionStartIndex, selectionEndIndex) + 1,
      )
      .every((b) => b.type !== "table");

  return (
    <>
      <PageLayout
        ref={setEditorNode}
        onClick={handleEditorClick}
        bottom={isEmpty ? "compact" : "default"}
      >
        <PageBreadcrumb ancestors={ancestors} current={page} />
        <div className="mb-1 flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {page.icon && (
              <span className="mb-1 block w-fit cursor-pointer rounded p-0.5 text-[3.5rem] leading-none transition-colors hover:bg-paper">
                {page.icon}
              </span>
            )}
            <PageTitle title={page.title} onChange={updateTitle} />
          </div>
          <Button
            variant="ghost"
            size="sm"
            icon={<TreeStructure size={14} />}
            className="mt-2 shrink-0"
            onClick={() =>
              navigate(`/maps/${pageId}`, { state: { topic: page.title } })
            }
          >
            Mappa
          </Button>
        </div>
        {contentProfile && (
          <ContentProfilePanel
            profile={contentProfile}
            label={
              page.kind === "folder"
                ? "Profilo della cartella"
                : "Profilo della pagina"
            }
          />
        )}
        {livePreview ? (
          <AiPreviewOverlay preview={livePreview} streaming={!preview} />
        ) : (
          <BlockList
            blocks={blocks}
            onUpdate={(id, patch) => {
              if (patch.text !== undefined) updateBlockText(id, patch.text);
              else if (patch.expanded !== undefined)
                updateBlockExpanded(id, patch.expanded);
              else if (patch.content !== undefined)
                updateBlockContent(id, patch.content);
            }}
            onDelete={deleteBlock}
            onInsertAfter={insertBlockAfter}
            onConvertType={convertBlockType}
            onReorder={reorderBlocks}
          />
        )}
        {isEmpty && !livePreview && (
          <EmptyPageSuggestions
            onInsertBlock={(type: BlockType) => insertBlockAfter("", type)}
          />
        )}
      </PageLayout>

      {preview && (
        <AiPreviewActions
          isLoading={aiLoading}
          onApply={() => void applyOps()}
          onDiscard={discardOps}
        />
      )}

      {textSelection && canInlineAI && (
        <SelectionToolbar
          selection={textSelection}
          isLoading={inlineAI.isLoading}
          pendingText={inlineAI.pendingText}
          onAction={(action, prompt) => {
            inlineAI.request(textSelection, action, prompt);
          }}
          onApply={() => {
            inlineAI.apply();
            crossSelection.clear();
          }}
          onDiscard={() => {
            inlineAI.discard();
            crossSelection.clear();
          }}
        />
      )}
    </>
  );
}
