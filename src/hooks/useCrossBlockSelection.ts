// Permette di selezionare testo tra blocchi contentEditable diversi.
// La selezione nativa del browser si ferma al singolo editing host: durante il
// trascinamento calcoliamo la selezione tra il punto iniziale e quello corrente,
// la evidenziamo con la CSS Custom Highlight API e la esponiamo alla toolbar inline.

import { useCallback, useEffect, useRef, useState } from "react";
import {
  closestBlockId,
  closestEditable,
  offsetWithin,
  type TextSelection,
} from "./useTextSelection";

const HIGHLIGHT_NAME = "cross-block-selection";
// Attributo sul contenitore: nasconde la selezione nativa mentre ne e attiva una su piu blocchi.
const ACTIVE_ATTRIBUTE = "data-cross-selecting";

type HighlightRegistry = {
  set: (name: string, highlight: unknown) => void;
  delete: (name: string) => void;
};

function caretRangeFromPoint(x: number, y: number): Range | null {
  const doc = document as Document & {
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
    caretPositionFromPoint?: (
      x: number,
      y: number,
    ) => { offsetNode: Node; offset: number } | null;
  };
  if (doc.caretRangeFromPoint) return doc.caretRangeFromPoint(x, y);
  if (doc.caretPositionFromPoint) {
    const pos = doc.caretPositionFromPoint(x, y);
    if (!pos) return null;
    const range = document.createRange();
    range.setStart(pos.offsetNode, pos.offset);
    range.collapse(true);
    return range;
  }
  return null;
}

function getHighlightRegistry(): HighlightRegistry | null {
  const css = CSS as unknown as { highlights?: HighlightRegistry };
  return css.highlights ?? null;
}

function createHighlight(range: Range): unknown | null {
  const ctor = (
    window as unknown as { Highlight?: new (...ranges: Range[]) => unknown }
  ).Highlight;
  if (!ctor) return null;
  return new ctor(range);
}

export interface CrossBlockSelectionState {
  selection: TextSelection | null;
  clear: () => void;
}

// Riceve l'elemento (non un ref): il contenitore puo montarsi dopo il primo
// render e l'effetto deve ripartire quando compare.
export function useCrossBlockSelection(
  container: HTMLElement | null,
): CrossBlockSelectionState {
  const [selection, setSelection] = useState<TextSelection | null>(null);
  const selectedTextRef = useRef<string | null>(null);

  const clear = useCallback(() => {
    selectedTextRef.current = null;
    setSelection(null);
    getHighlightRegistry()?.delete(HIGHLIGHT_NAME);
    container?.removeAttribute(ACTIVE_ATTRIBUTE);
    window.getSelection()?.removeAllRanges();
  }, [container]);

  useEffect(() => {
    if (!container) return;
    const root = container;

    let anchor: { node: Node; offset: number; blockId: string } | null = null;
    // Punto sotto il mouse nell'ultimo movimento valido: li va messo il cursore al rilascio.
    let focusPoint: { node: Node; offset: number } | null = null;

    function clearHighlight() {
      selectedTextRef.current = null;
      root.removeAttribute(ACTIVE_ATTRIBUTE);
      getHighlightRegistry()?.delete(HIGHLIGHT_NAME);
    }

    function handleMouseDown(e: MouseEvent) {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement;
      if (target.closest(".selection-toolbar")) return;
      clearHighlight();
      setSelection(null);
      if (!target.closest("[contenteditable='true']")) return;
      const range = caretRangeFromPoint(e.clientX, e.clientY);
      if (!range || !root.contains(range.startContainer)) return;
      const blockId = closestBlockId(range.startContainer);
      if (!blockId) return;
      anchor = {
        node: range.startContainer,
        offset: range.startOffset,
        blockId,
      };
    }

    function handleMouseMove(e: MouseEvent) {
      if (!anchor || (e.buttons & 1) === 0) return;
      const focus = caretRangeFromPoint(e.clientX, e.clientY);
      if (!focus || !root.contains(focus.startContainer)) return;
      const focusBlockId = closestBlockId(focus.startContainer);
      if (!focusBlockId) return;
      if (focusBlockId === anchor.blockId) {
        focusPoint = null;
        clearHighlight();
        setSelection(null);
        return;
      }

      const anchorBeforeFocus =
        anchor.node === focus.startContainer
          ? anchor.offset <= focus.startOffset
          : (anchor.node.compareDocumentPosition(focus.startContainer) &
              Node.DOCUMENT_POSITION_FOLLOWING) !==
            0;
      const startNode = anchorBeforeFocus ? anchor.node : focus.startContainer;
      const startOffset = anchorBeforeFocus ? anchor.offset : focus.startOffset;
      const endNode = anchorBeforeFocus ? focus.startContainer : anchor.node;
      const endOffset = anchorBeforeFocus ? focus.startOffset : anchor.offset;

      const range = document.createRange();
      try {
        range.setStart(startNode, startOffset);
        range.setEnd(endNode, endOffset);
      } catch {
        return;
      }

      const startEditable = closestEditable(startNode);
      const endEditable = closestEditable(endNode);
      const startBlockId = closestBlockId(startEditable ?? startNode);
      const endBlockId = closestBlockId(endEditable ?? endNode);
      if (!startBlockId || !endBlockId) return;

      const startOffsetInBlock = startEditable
        ? offsetWithin(startEditable, startNode, startOffset)
        : 0;
      const endOffsetInBlock = endEditable
        ? offsetWithin(endEditable, endNode, endOffset)
        : 0;

      const text = range.toString().trim();
      if (!text) return;

      const rect = range.getBoundingClientRect();
      const registry = getHighlightRegistry();
      const highlight = createHighlight(range);
      if (registry && highlight) registry.set(HIGHLIGHT_NAME, highlight);
      selectedTextRef.current = range.toString();
      root.setAttribute(ACTIVE_ATTRIBUTE, "");
      focusPoint = { node: focus.startContainer, offset: focus.startOffset };

      e.preventDefault();
      setSelection({
        text,
        blockId: startBlockId,
        startBlockId,
        endBlockId,
        startOffset: startOffsetInBlock,
        endOffset: endOffsetInBlock,
        top: rect.top,
        bottom: rect.bottom,
        left: rect.left,
        right: rect.right,
        width: rect.width,
      });
    }

    // Al rilascio il cursore va sul punto finale del trascinamento, come in una
    // selezione normale; l'evidenziazione personalizzata resta visibile.
    function handleMouseUp() {
      const point = focusPoint;
      anchor = null;
      focusPoint = null;
      if (!point || !root.contains(point.node)) return;
      const editable = closestEditable(point.node);
      if (!editable) return;
      editable.focus({ preventScroll: true });
      window.getSelection()?.collapse(point.node, point.offset);
    }

    // La selezione su piu blocchi non e nativa: copiamo il testo a mano.
    function handleCopy(e: ClipboardEvent) {
      const text = selectedTextRef.current;
      if (!text || !e.clipboardData) return;
      e.clipboardData.setData("text/plain", text);
      e.preventDefault();
    }

    function handleDocumentMouseDown(e: MouseEvent) {
      const target = e.target as HTMLElement;
      if (target.closest(".selection-toolbar")) return;
      if (root.contains(target)) return;
      focusPoint = null;
      clearHighlight();
      setSelection(null);
    }

    root.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("mousedown", handleDocumentMouseDown);
    document.addEventListener("copy", handleCopy);
    return () => {
      root.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mousedown", handleDocumentMouseDown);
      document.removeEventListener("copy", handleCopy);
      clearHighlight();
    };
  }, [container]);

  return { selection, clear };
}
