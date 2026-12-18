import { useState, useEffect, type RefObject } from "react";

export interface TextSelection {
  text: string;
  startBlockId: string | null;
  endBlockId: string | null;
  startOffset: number;
  endOffset: number;
  // Range della selezione: serve a ricalcolare la posizione della toolbar
  // quando la pagina scorre o cambia dimensione.
  range: Range;
}

export function closestEditable(node: Node | null): HTMLElement | null {
  let current: Node | null = node;
  while (current) {
    if (current instanceof HTMLElement && current.isContentEditable) {
      return current;
    }
    current = current.parentNode;
  }
  return null;
}

export function closestBlockId(node: Node | null): string | null {
  let current: Node | null = node;
  while (current) {
    if (current instanceof HTMLElement && current.dataset.blockId) {
      return current.dataset.blockId;
    }
    current = current.parentNode;
  }
  return null;
}

export function offsetWithin(
  editable: HTMLElement,
  container: Node,
  offset: number,
): number {
  const range = document.createRange();
  range.selectNodeContents(editable);
  try {
    range.setEnd(container, offset);
  } catch {
    return 0;
  }
  return range.toString().length;
}

function isToolbarEvent(e: Event): boolean {
  return e
    .composedPath()
    .some(
      (node) =>
        node instanceof Element && node.classList.contains("selection-toolbar"),
    );
}

function isToolbarFocused(): boolean {
  const active = document.activeElement;
  return (
    active instanceof Element && active.closest(".selection-toolbar") !== null
  );
}

export function useTextSelection(
  containerRef: RefObject<HTMLElement | null>,
): TextSelection | null {
  const [selection, setSelection] = useState<TextSelection | null>(null);

  useEffect(() => {
    function handleMouseUp(e: MouseEvent) {
      // Il focus sull'input della toolbar azzera la selezione del browser:
      // ignoriamo il mouseup finche l'utente sta usando la toolbar.
      if (isToolbarEvent(e) || isToolbarFocused()) return;

      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.toString().trim() === "") {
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

      const startEditable = closestEditable(range.startContainer);
      const endEditable = closestEditable(range.endContainer);
      const startBlockId = closestBlockId(
        startEditable ?? range.startContainer,
      );
      const endBlockId = closestBlockId(endEditable ?? range.endContainer);
      const startOffset = startEditable
        ? offsetWithin(startEditable, range.startContainer, range.startOffset)
        : 0;
      const endOffset = endEditable
        ? offsetWithin(endEditable, range.endContainer, range.endOffset)
        : 0;

      setSelection({
        text: sel.toString().trim(),
        startBlockId,
        endBlockId,
        startOffset,
        endOffset,
        range: range.cloneRange(),
      });
    }

    function handleMouseDown(e: MouseEvent) {
      if (isToolbarEvent(e)) return;
      setSelection(null);
    }

    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("mousedown", handleMouseDown);
    return () => {
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mousedown", handleMouseDown);
    };
  }, [containerRef]);

  return selection;
}

export function clearBrowserSelection(): void {
  window.getSelection()?.removeAllRanges();
}
