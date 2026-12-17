import { useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '@/api';
import { usePagesStore } from '@/lib/pages-store';
import { EmptyPageSuggestions } from './EmptyPageSuggestions';
import { AiTriggerButton } from '@/components/chat/AiTriggerButton';
import { pageTitleClassName } from './PageTitle';
import { paragraphBlockClassName } from './blocks/ParagraphBlock';
import type { BlockType } from '@/types';

interface CreateOptions {
  title?: string;
  text?: string;
  blockType?: BlockType;
  openAi?: boolean;
  focus?: 'title' | 'block';
}

export function EmptyPageDraft() {
  const navigate = useNavigate();
  const { createPage } = usePagesStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const blockRef = useRef<HTMLDivElement>(null);
  const creatingRef = useRef(false);
  const [creating, setCreating] = useState(false);

  function currentTitle() {
    return titleRef.current?.textContent ?? '';
  }

  function currentText() {
    return blockRef.current?.textContent ?? '';
  }

  async function createDraftPage(options: CreateOptions) {
    if (creatingRef.current) return;
    const title = options.title?.trim() ?? '';
    const text = options.text?.trim() ?? '';
    if (!title && !text && !options.blockType && !options.openAi) return;

    creatingRef.current = true;
    setCreating(true);
    try {
      const { page, blockId } = await createPage({ title: title || 'Nuova pagina' });
      if (options.blockType && options.blockType !== 'paragraph') {
        await api.updateBlock(blockId, { type: options.blockType });
      }
      if (text) {
        await api.updateBlock(blockId, { text });
      }
      navigate(`/pages/${page.id}`, {
        state: { focus: options.focus, openAi: options.openAi },
      });
    } catch (err) {
      console.error(err);
      creatingRef.current = false;
      setCreating(false);
    }
  }

  function handleBlur(e: FocusEvent<HTMLDivElement>) {
    const next = e.relatedTarget as Node | null;
    if (next && containerRef.current?.contains(next)) return;
    const focus = e.target === blockRef.current ? 'block' : 'title';
    void createDraftPage({ title: currentTitle(), text: currentText(), focus });
  }

  function handleTitleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      blockRef.current?.focus();
    }
  }

  function handleBlockKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void createDraftPage({ title: currentTitle(), text: currentText(), focus: 'block' });
    }
  }

  return (
    <div
      ref={containerRef}
      className={`page-editor page-editor--empty flex flex-col pb-6${creating ? ' page-editor--creating' : ''}`}
      onBlur={handleBlur}
    >
      <div className="mb-1">
        <div
          ref={titleRef}
          className={`page-title ${pageTitleClassName}`}
          contentEditable={!creating}
          suppressContentEditableWarning
          onKeyDown={handleTitleKeyDown}
          data-placeholder="Nuovo argomento"
          aria-label="Page title"
        />
      </div>
      <div className="block-list">
        <div className="block-row group relative flex items-start rounded-[6px] py-[0.15rem]" data-block-id="draft">
          <div className="block-row__content flex-1 min-w-0">
            <div
              ref={blockRef}
              className={`block-paragraph ${paragraphBlockClassName}`}
              contentEditable={!creating}
              suppressContentEditableWarning
              onKeyDown={handleBlockKeyDown}
              data-placeholder="Scrivi qualcosa, o premi '/' per i comandi…"
            />
          </div>
        </div>
      </div>
      <div className="page-editor__spacer" />
      <EmptyPageSuggestions
        onInsertBlock={(type) => void createDraftPage({ title: currentTitle(), text: currentText(), blockType: type, focus: 'block' })}
      />
      <AiTriggerButton
        onClick={() => void createDraftPage({ title: currentTitle(), text: currentText(), openAi: true, focus: 'block' })}
      />
    </div>
  );
}