import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { usePageEditor } from '@/hooks/usePageEditor';
import { usePageAncestors } from '@/hooks/usePageAncestors';
import { usePageAIAdapter } from '@/hooks/usePageAIAdapter';
import { useTextSelection } from '@/hooks/useTextSelection';
import { useInlineAI } from '@/hooks/useInlineAI';
import { usePagesStore } from '@/lib/pages-store';
import { useNav } from '@/lib/nav-context';
import { AIChatPanel } from '@/components/chat/AIChatPanel';
import { SelectionToolbar } from './SelectionToolbar';
import { PageTitle } from './PageTitle';
import { Button, PageLayout } from '@/components/ui';
import { TreeStructure } from '@phosphor-icons/react';
import { PageBreadcrumb } from './PageBreadcrumb';
import { BlockList } from './BlockList';
import { EmptyPageSuggestions } from './EmptyPageSuggestions';
import { AiPreviewOverlay, AiPreviewActions } from './AiPreviewOverlay';
import type { BlockType, PageTreeNode } from '@/types';

interface Props {
  pageId: string;
}

/** Id del genitore di una pagina nell'albero, oppure null se e in radice. */
function findParentId(nodes: PageTreeNode[], targetId: string, parentId: string | null = null): string | null {
  for (const node of nodes) {
    if (node.id === targetId) return parentId;
    const found = findParentId(node.children, targetId, node.id);
    if (found) return found;
  }
  return null;
}

export function PageEditor({ pageId }: Props) {
  const {
    page, blocks, isEmpty, loading, error,
    applyBlocks,
    updateBlockText, updateBlockContent, updateBlockExpanded, convertBlockType, insertBlockAfter, deleteBlock, reorderBlocks, updateTitle,
  } = usePageEditor(pageId);

  const { ancestors } = usePageAncestors(pageId);
  const { applyTree } = usePagesStore();
  const { expandPath } = useNav();
  const navigate = useNavigate();
  const location = useLocation();
  const focusTarget = (location.state as { focus?: 'title' | 'block' } | null)?.focus;
  const [aiOpen, setAiOpen] = useState(() => Boolean((location.state as { openAi?: boolean } | null)?.openAi));
  const editorRef = useRef<HTMLDivElement>(null);

  const handlePageCreated = useCallback((newPageId: string, tree: PageTreeNode[], favorites: PageTreeNode[]) => {
    applyTree(tree, favorites);
    // Apre il ramo della nuova pagina nella sidebar, cosi si vede dove e stata collocata.
    const parent = findParentId(tree, newPageId);
    if (parent) expandPath([parent]);
    navigate(`/pages/${newPageId}`);
  }, [applyTree, expandPath, navigate]);

  const aiAdapter = usePageAIAdapter({
    pageId,
    pageTitle: page?.title ?? '',
    onBlocksChanged: applyBlocks,
    onPageCreated: handlePageCreated,
  });

  const textSelection = useTextSelection(editorRef);
  const inlineAI = useInlineAI({ pageId, onApply: updateBlockContent });

  // Quando arriva un'anteprima, la chat si ritrae nel pulsante per lasciare visibile la pagina.
  const hasPreview = Boolean(aiAdapter.preview);
  useEffect(() => {
    if (hasPreview) setAiOpen(false);
  }, [hasPreview]);

  const didAutoFocus = useRef(false);
  useEffect(() => { didAutoFocus.current = false; }, [pageId]);
  useEffect(() => {
    if (loading || didAutoFocus.current || !editorRef.current) return;
    const titleEl = editorRef.current.querySelector<HTMLElement>('.page-title');
    const firstBlock = editorRef.current.querySelector<HTMLElement>('[data-block-id] [contenteditable="true"]');
    const target = focusTarget === 'block' ? firstBlock : titleEl;
    if (target) { target.focus(); didAutoFocus.current = true; }
  }, [loading, pageId, focusTarget]);

  function handleEditorClick(e: React.MouseEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement;
    if (target.closest('[contenteditable]') || target.closest('button') || target.closest('input')) return;
    const editables = editorRef.current?.querySelectorAll<HTMLElement>('[contenteditable="true"]');
    const last = editables?.[editables.length - 1];
    last?.focus();
  }

  if (loading) {
    return (
      <PageLayout>
        <div className="py-16 text-center text-[0.9rem] text-faint">Caricamento…</div>
      </PageLayout>
    );
  }
  if (error || !page) {
    return (
      <PageLayout>
        <div className="py-16 text-center text-[0.9rem] text-faint">{error ?? 'Pagina non trovata'}</div>
      </PageLayout>
    );
  }

  const preview = aiAdapter.preview ?? null;

  return (
    <>
      <PageLayout ref={editorRef} onClick={handleEditorClick} bottom={isEmpty ? 'compact' : 'default'}>
        <PageBreadcrumb ancestors={ancestors} current={page} />
        <div className="mb-1 flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {page.icon && <span className="mb-1 block w-fit cursor-pointer rounded p-0.5 text-[3.5rem] leading-none transition-colors hover:bg-paper">{page.icon}</span>}
            <PageTitle title={page.title} onChange={updateTitle} />
          </div>
          <Button
            variant="ghost"
            size="sm"
            icon={<TreeStructure size={14} />}
            className="mt-2 shrink-0"
            onClick={() => navigate(`/maps/${pageId}`, { state: { topic: page.title } })}
          >
            Mappa
          </Button>
        </div>
        {preview ? (
          <AiPreviewOverlay preview={preview} />
        ) : (
          <BlockList
            blocks={blocks}
            onUpdate={(id, patch) => {
              if (patch.text !== undefined) updateBlockText(id, patch.text);
              else if (patch.expanded !== undefined) updateBlockExpanded(id, patch.expanded);
              else if (patch.content !== undefined) updateBlockContent(id, patch.content);
            }}
            onDelete={deleteBlock}
            onInsertAfter={insertBlockAfter}
            onConvertType={convertBlockType}
            onReorder={reorderBlocks}
          />
        )}
        {isEmpty && !preview && (
          <EmptyPageSuggestions
            onInsertBlock={(type: BlockType) => insertBlockAfter('', type)}
          />
        )}
      </PageLayout>

      {preview ? (
        <AiPreviewActions
          isLoading={aiAdapter.isLoading}
          onApply={() => aiAdapter.applyOps?.()}
          onDiscard={() => aiAdapter.discardOps?.()}
        />
      ) : (
        <AIChatPanel adapter={aiAdapter} isOpen={aiOpen} onToggle={() => setAiOpen(v => !v)} />
      )}

      {textSelection && textSelection.blockId && (
        <SelectionToolbar
          selection={textSelection}
          isLoading={inlineAI.isLoading}
          pendingText={inlineAI.pendingText}
          onAction={(action, prompt) => {
            if (textSelection.blockId) {
              inlineAI.request(textSelection.blockId, textSelection.text, action, prompt);
            }
          }}
          onApply={inlineAI.apply}
          onDiscard={inlineAI.discard}
        />
      )}
    </>
  );
}
