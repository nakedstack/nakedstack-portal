// Posizione della toolbar inline ancorata alla selezione: si ricalcola quando la
// pagina scorre, cambia dimensione o cambia la dimensione della toolbar.

import { useLayoutEffect, useState, type RefObject } from "react";
import type { TextSelection } from "./useTextSelection";

const GAP = 6;
const VIEWPORT_MARGIN = 8;

export interface ToolbarPosition {
  top: number;
  left: number;
}

function visibleRects(range: Range): DOMRect[] {
  return Array.from(range.getClientRects()).filter(
    (rect) => rect.width > 0 && rect.height > 0,
  );
}

function computePosition(
  range: Range,
  toolbar: HTMLElement,
): ToolbarPosition | null {
  const rects = visibleRects(range);
  if (rects.length === 0) return null;

  const first = rects[0];
  const last = rects[rects.length - 1];
  const { width, height } = toolbar.getBoundingClientRect();
  const above = first.top - height - GAP;
  const placeAbove = above >= VIEWPORT_MARGIN;
  const anchor = placeAbove ? first : last;
  const center = anchor.left + anchor.width / 2;
  const half = width / 2;
  const left = Math.max(
    VIEWPORT_MARGIN + half,
    Math.min(center, window.innerWidth - VIEWPORT_MARGIN - half),
  );

  return {
    top: placeAbove ? above : last.bottom + GAP,
    left,
  };
}

export function useSelectionToolbarPosition(
  selection: TextSelection,
  toolbarRef: RefObject<HTMLElement | null>,
): ToolbarPosition | null {
  const [position, setPosition] = useState<ToolbarPosition | null>(null);

  useLayoutEffect(() => {
    const toolbar = toolbarRef.current;
    if (!toolbar) return;

    let frame = 0;

    function update() {
      frame = 0;
      const current = toolbarRef.current;
      if (!current) return;
      const next = computePosition(selection.range, current);
      setPosition((prev) =>
        prev && next && prev.top === next.top && prev.left === next.left
          ? prev
          : next,
      );
    }

    function schedule() {
      if (frame) return;
      frame = requestAnimationFrame(update);
    }

    update();
    const observer = new ResizeObserver(schedule);
    observer.observe(toolbar);
    window.addEventListener("scroll", schedule, true);
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
    };
  }, [selection, toolbarRef]);

  return position;
}
