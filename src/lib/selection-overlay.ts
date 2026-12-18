// Overlay che disegna una selezione di testo come rettangoli arrotondati, uno per riga.
// La CSS Custom Highlight API accetta solo colori (niente border-radius o padding),
// quindi la selezione e fatta di elementi DOM posizionati con le misure del Range
// e ricalcolati quando la pagina scorre o cambia dimensione.
// Il padding orizzontale si applica solo ai bordi che coincidono con l'inizio o la
// fine della riga di testo: a meta riga il bordo combacia con i caratteri.

const PADDING_X = 5;
const EDGE_TOLERANCE = 1.5;
const MIN_OVERLAP_RATIO = 0.5;

const LAYER_CLASS = "pointer-events-none fixed inset-0 z-[1]";
const RECT_BASE_CLASS = "absolute rounded-[3px]";
// Su sfondo chiaro il multiply mantiene il testo scuro leggibile; su sfondo scuro
// scurirebbe il testo, quindi si usa un blu piu intenso con fusione normale.
const RECT_LIGHT_CLASS = `${RECT_BASE_CLASS} bg-blue/35 mix-blend-multiply`;
const RECT_DARK_CLASS = `${RECT_BASE_CLASS} bg-[#4d8dff]/45`;
const DARK_LUMINANCE_THRESHOLD = 0.4;

export interface SelectionOverlay {
  show: (range: Range) => void;
  hide: () => void;
  destroy: () => void;
}

interface LineRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
  // Elemento modificabile (o contenitore del testo) a cui appartiene la riga.
  owner: Element | null;
}

// Luminanza percepita (0-1) del primo sfondo opaco trovato risalendo dall'elemento.
function isDarkSurface(element: Element | null): boolean {
  for (let el = element; el; el = el.parentElement) {
    const match = getComputedStyle(el).backgroundColor.match(
      /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?/,
    );
    if (!match) continue;
    const alpha = match[4] === undefined ? 1 : Number(match[4]);
    if (alpha < 0.5) continue;
    const [r, g, b] = [match[1], match[2], match[3]].map(Number);
    return (
      (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < DARK_LUMINANCE_THRESHOLD
    );
  }
  return false;
}

function ownerOf(node: Node): Element | null {
  const parent = node.parentElement;
  return parent?.closest("[contenteditable]") ?? parent;
}

function textNodesUnder(root: Node, range?: Range): Text[] {
  if (root.nodeType === Node.TEXT_NODE) {
    return range && !range.intersectsNode(root) ? [] : [root as Text];
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!range || range.intersectsNode(node)) nodes.push(node as Text);
  }
  return nodes;
}

function rectsOfText(node: Text, start: number, end: number): LineRect[] {
  if (start >= end) return [];
  const part = document.createRange();
  part.setStart(node, start);
  part.setEnd(node, end);
  const owner = ownerOf(node);
  const rects: LineRect[] = [];
  for (const r of Array.from(part.getClientRects())) {
    if (r.width > 0 && r.height > 0) {
      rects.push({
        left: r.left,
        right: r.right,
        top: r.top,
        bottom: r.bottom,
        owner,
      });
    }
  }
  return rects;
}

function selectedRects(range: Range): LineRect[] {
  const root = range.commonAncestorContainer;
  return textNodesUnder(root, range).flatMap((node) =>
    rectsOfText(
      node,
      node === range.startContainer ? range.startOffset : 0,
      node === range.endContainer ? range.endOffset : node.length,
    ),
  );
}

function sameLine(a: LineRect, b: LineRect): boolean {
  if (a.owner !== b.owner) return false;
  const overlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  const minHeight = Math.min(a.bottom - a.top, b.bottom - b.top);
  return overlap > minHeight * MIN_OVERLAP_RATIO;
}

// Unisce i frammenti della stessa riga in un unico rettangolo, cosi non si sovrappongono.
function mergeByLine(rects: LineRect[]): LineRect[] {
  const lines: LineRect[] = [];
  for (const rect of rects) {
    const line = lines.find((l) => sameLine(l, rect));
    if (line) {
      line.left = Math.min(line.left, rect.left);
      line.right = Math.max(line.right, rect.right);
      line.top = Math.min(line.top, rect.top);
      line.bottom = Math.max(line.bottom, rect.bottom);
    } else {
      lines.push({ ...rect });
    }
  }
  return lines;
}

// Estensione completa delle righe di un elemento, indipendentemente dalla selezione.
function fullLinesOf(owner: Element): LineRect[] {
  return mergeByLine(
    textNodesUnder(owner).flatMap((node) => rectsOfText(node, 0, node.length)),
  );
}

export function createSelectionOverlay(): SelectionOverlay {
  const layer = document.createElement("div");
  layer.className = LAYER_CLASS;
  layer.setAttribute("aria-hidden", "true");
  document.body.appendChild(layer);

  let current: Range | null = null;
  let frame = 0;

  function render() {
    frame = 0;
    layer.replaceChildren();
    if (!current) return;

    const darkCache = new Map<Element | null, boolean>();
    function isDark(owner: Element | null): boolean {
      let dark = darkCache.get(owner);
      if (dark === undefined) {
        dark = isDarkSurface(owner);
        darkCache.set(owner, dark);
      }
      return dark;
    }

    const fullLinesCache = new Map<Element, LineRect[]>();
    function fullLineOf(line: LineRect): LineRect | undefined {
      if (!line.owner) return undefined;
      let lines = fullLinesCache.get(line.owner);
      if (!lines) {
        lines = fullLinesOf(line.owner);
        fullLinesCache.set(line.owner, lines);
      }
      return lines.find((l) => sameLine(l, line));
    }

    for (const line of mergeByLine(selectedRects(current))) {
      const full = fullLineOf(line);
      const padLeft = full && line.left - full.left <= EDGE_TOLERANCE;
      const padRight = full && full.right - line.right <= EDGE_TOLERANCE;
      const left = line.left - (padLeft ? PADDING_X : 0);
      const right = line.right + (padRight ? PADDING_X : 0);

      const el = document.createElement("div");
      el.className = isDark(line.owner) ? RECT_DARK_CLASS : RECT_LIGHT_CLASS;
      el.style.left = `${left}px`;
      el.style.top = `${line.top}px`;
      el.style.width = `${right - left}px`;
      el.style.height = `${line.bottom - line.top}px`;
      layer.appendChild(el);
    }
  }

  function scheduleRender() {
    if (frame) return;
    frame = requestAnimationFrame(render);
  }

  window.addEventListener("scroll", scheduleRender, true);
  window.addEventListener("resize", scheduleRender);
  document.addEventListener("input", scheduleRender);

  return {
    show(range) {
      current = range;
      render();
    },
    hide() {
      current = null;
      layer.replaceChildren();
    },
    destroy() {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleRender, true);
      window.removeEventListener("resize", scheduleRender);
      document.removeEventListener("input", scheduleRender);
      layer.remove();
    },
  };
}
