// Selezione del testo tra blocchi diversi con la selezione nativa del browser.
// Il trascinamento nativo si ferma al singolo editing host: durante il drag
// impostiamo la selezione nativa dal punto iniziale a quello corrente, cosi il
// browser la disegna e la copia come una selezione standard.

import { useEffect, type RefObject } from "react";
import { closestBlockId } from "./useTextSelection";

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

export function useCrossBlockSelection(
  containerRef: RefObject<HTMLElement | null>,
): void {
  useEffect(() => {
    let anchor: { node: Node; offset: number; blockId: string } | null = null;
    let crossBlockActive = false;

    function handleMouseDown(e: MouseEvent) {
      anchor = null;
      crossBlockActive = false;
      if (e.button !== 0) return;
      const target = e.target as HTMLElement;
      if (target.closest(".selection-toolbar")) return;
      const container = containerRef.current;
      if (!container || !container.contains(target)) return;
      if (!target.closest("[contenteditable='true']")) return;
      const range = caretRangeFromPoint(e.clientX, e.clientY);
      if (!range || !container.contains(range.startContainer)) return;
      const blockId = closestBlockId(range.startContainer);
      if (!blockId) return;
      anchor = {
        node: range.startContainer,
        offset: range.startOffset,
        blockId,
      };
    }

    function handleMouseMove(e: MouseEvent) {
      if (!anchor) return;
      if ((e.buttons & 1) === 0) {
        anchor = null;
        crossBlockActive = false;
        return;
      }
      const container = containerRef.current;
      if (!container) return;
      const focus = caretRangeFromPoint(e.clientX, e.clientY);
      if (!focus || !container.contains(focus.startContainer)) return;
      const focusBlockId = closestBlockId(focus.startContainer);
      if (!focusBlockId) return;

      // Dentro lo stesso blocco la selezione nativa funziona da sola.
      if (focusBlockId === anchor.blockId && !crossBlockActive) return;
      if (focusBlockId !== anchor.blockId) crossBlockActive = true;

      const sel = window.getSelection();
      if (!sel) return;
      sel.setBaseAndExtent(
        anchor.node,
        anchor.offset,
        focus.startContainer,
        focus.startOffset,
      );
      e.preventDefault();
    }

    function handleMouseUp(e: MouseEvent) {
      if (crossBlockActive) e.preventDefault();
      anchor = null;
      crossBlockActive = false;
    }

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [containerRef]);
}
