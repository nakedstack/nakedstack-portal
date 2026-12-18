// Selezione del testo nell'editor.
// - Tra blocchi contentEditable diversi: la selezione nativa del browser si ferma al
//   singolo editing host, quindi durante il trascinamento calcoliamo la selezione tra
//   il punto iniziale e quello corrente e la esponiamo alla toolbar inline.
// - Dentro un singolo blocco: la selezione nativa resta quella del browser.
// In entrambi i casi la parte visibile e un overlay di rettangoli arrotondati; la
// selezione nativa e nascosta via CSS dentro gli elementi modificabili.

import { useCallback, useEffect, useRef, useState } from "react";
import {
  createSelectionOverlay,
  type SelectionOverlay,
} from "@/lib/selection-overlay";
import {
  closestBlockId,
  closestEditable,
  offsetWithin,
  type TextSelection,
} from "./useTextSelection";

// Attributo sul contenitore: abilita lo stile che nasconde la selezione nativa negli
// elementi modificabili, perche la selezione visibile e disegnata dall'overlay.
const OVERLAY_ATTRIBUTE = "data-selection-overlay";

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
  const overlayRef = useRef<SelectionOverlay | null>(null);

  const clear = useCallback(() => {
    selectedTextRef.current = null;
    setSelection(null);
    overlayRef.current?.hide();
    window.getSelection()?.removeAllRanges();
  }, [container]);

  useEffect(() => {
    if (!container) return;
    const root = container;
    const overlay = createSelectionOverlay();
    overlayRef.current = overlay;
    root.setAttribute(OVERLAY_ATTRIBUTE, "");

    let anchor: { node: Node; offset: number; blockId: string } | null = null;
    // Punto sotto il mouse nell'ultimo movimento valido: li va messo il cursore al rilascio.
    let focusPoint: { node: Node; offset: number } | null = null;

    function clearHighlight() {
      selectedTextRef.current = null;
      overlay.hide();
    }

    // Disegna la selezione nativa (dentro un solo blocco) con lo stesso overlay.
    // Se e attiva una selezione su piu blocchi, quella nativa e solo un residuo: si ignora.
    function syncNativeSelection() {
      if (selectedTextRef.current) return;
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
        overlay.hide();
        return;
      }
      const range = sel.getRangeAt(0);
      const editable = closestEditable(range.startContainer);
      if (
        !editable ||
        !root.contains(editable) ||
        editable !== closestEditable(range.endContainer)
      ) {
        overlay.hide();
        return;
      }
      overlay.show(range.cloneRange());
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
        syncNativeSelection();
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
      overlay.show(range);
      selectedTextRef.current = range.toString();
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
    document.addEventListener("selectionchange", syncNativeSelection);
    return () => {
      root.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mousedown", handleDocumentMouseDown);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("selectionchange", syncNativeSelection);
      root.removeAttribute(OVERLAY_ATTRIBUTE);
      clearHighlight();
      overlay.destroy();
      overlayRef.current = null;
    };
  }, [container]);

  return { selection, clear };
}
