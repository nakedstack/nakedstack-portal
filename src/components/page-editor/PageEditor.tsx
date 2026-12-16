import { useState, useRef, useEffect } from 'react';
import { Sparkle } from '@phosphor-icons/react';
import { usePageEditor } from '@/hooks/usePageEditor';
import { usePageAncestors } from '@/hooks/usePageAncestors';
import { usePageAIAdapter } from '@/hooks/usePageAIAdapter';
import { useTextSelection } from '@/hooks/useTextSelection';
import { useInlineAI } from '@/hooks/useInlineAI';
import { AIChatPanel } from '@/components/chat/AIChatPanel';
import { SelectionToolbar } from './SelectionToolbar';
import { PageTitle } from './PageTitle';
import { PageBreadcrumb } from './PageBreadcrumb';
import { BlockList } from './BlockList';
import { EmptyPageSuggestions } from './EmptyPageSuggestions';
import type { BlockType } from '@/types';

interface Props {
  pageId: string;
}

export function PageEditor({ pageId }: Props) {
  const {
    page, blocks, isEmpty, loading, error,
    applyBlocks,
    updateBlockText, updateBlockContent, updateBlockExpanded, convertBlockType, insertBlockAfter, deleteBlock, reorderBlocks, updateTitle,
  } = usePageEditor(pageId);

  const { ancestors } = usePageAncestors(pageId);
  const [aiOpen, setAiOpen] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);

  const aiAdapter = usePageAIAdapter({
    pageId,
    pageTitle: page?.title ?? '',
    onBlocksChanged: applyBlocks,
  });

  const textSelection = useTextSelection(editorRef);
  const inlineAI = useInlineAI({ pageId, onApply: updateBlockContent });

  const didAutoFocus = useRef(false);
  useEffect(() => { didAutoFocus.current = false; }, [pageId]);
  useEffect(() => {
    if (loading || didAutoFocus.current || !editorRef.current) return;
    const editable = editorRef.current.querySelector<HTMLElement>('[contenteditable="true"]');
    if (editable) { editable.focus(); didAutoFocus.current = true; }
  }, [loading, pageId]);

  function handleEditorClick(e: React.MouseEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement;
    if (target.closest('[contenteditable]') || target.closest('button') || target.closest('input')) return;
    const editables = editorRef.current?.querySelectorAll<HTMLElement>('[contenteditable="true"]');
    const last = editables?.[editables.length - 1];
    last?.focus();
  }

  if (loading) return <div className="page-editor__loading">Loading…</div>;
  if (error || !page) return <div className="page-editor__error">{error ?? 'Page not found'}</div>;

  return (
    <>
      <div className={`page-editor${isEmpty ? ' page-editor--empty' : ''}`} ref={editorRef} onClick={handleEditorClick}>
        <PageBreadcrumb ancestors={ancestors} current={page} />
        <div className="page-editor__header">
          {page.icon && <span className="page-editor__icon">{page.icon}</span>}
          <PageTitle title={page.title} onChange={updateTitle} />
        </div>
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
        {isEmpty && (
          <>
            <div className="page-editor__spacer" />
            <EmptyPageSuggestions
              onInsertBlock={(type: BlockType) => insertBlockAfter('', type)}
              onOpenAI={() => setAiOpen(true)}
            />
          </>
        )}
      </div>

      <button
        className={`ai-fab${aiOpen ? ' ai-fab--active' : ''}`}
        onClick={() => setAiOpen(v => !v)}
        aria-label={aiOpen ? 'Chiudi AI' : 'Apri AI'}
        aria-pressed={aiOpen}
      >
        <Sparkle size={20} weight={aiOpen ? 'fill' : 'duotone'} />
      </button>

      {aiOpen && <AIChatPanel adapter={aiAdapter} onClose={() => setAiOpen(false)} />}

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
