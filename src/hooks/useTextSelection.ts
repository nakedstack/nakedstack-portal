import { useState, useEffect, type RefObject } from 'react';

export interface TextSelection {
  text: string;
  blockId: string | null;
  top: number;
  bottom: number;
  left: number;
  right: number;
  width: number;
}

export function useTextSelection(containerRef: RefObject<HTMLElement | null>): TextSelection | null {
  const [selection, setSelection] = useState<TextSelection | null>(null);

  useEffect(() => {
    function handleMouseUp(e: MouseEvent) {
      const target = e.target as HTMLElement;
      if (target.closest('.selection-toolbar')) return;

      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.toString().trim() === '') {
        setSelection(null);
        return;
      }

      const container = containerRef.current;
      if (!container) return;

      const range = sel.getRangeAt(0);
      if (!container.contains(range.commonAncestorContainer)) {
        setSelection(null);
        return;
      }

      let node: Node | null = range.commonAncestorContainer;
      let blockId: string | null = null;
      while (node) {
        if (node instanceof HTMLElement && node.dataset.blockId) {
          blockId = node.dataset.blockId;
          break;
        }
        node = node.parentNode;
      }

      const rect = range.getBoundingClientRect();
      setSelection({
        text: sel.toString().trim(),
        blockId,
        top: rect.top,
        bottom: rect.bottom,
        left: rect.left,
        right: rect.right,
        width: rect.width,
      });
    }

    document.addEventListener('mouseup', handleMouseUp);
    return () => document.removeEventListener('mouseup', handleMouseUp);
  }, [containerRef]);

  return selection;
}

export function clearBrowserSelection(): void {
  window.getSelection()?.removeAllRanges();
}
