// Costruisce l'anteprima della pagina a partire dai blocchi esistenti e dai blocchi
// che l'AI sta generando in streaming, con la stessa logica dell'anteprima finale.

import type {
  AiPreview,
  AiPreviewBlock,
  Block,
  BlockContent,
  StreamingBlockState,
  StreamingPreviewState,
} from "@/types";

function toPreviewBlock(block: StreamingBlockState): AiPreviewBlock {
  const content: BlockContent = block.table
    ? { table: block.table }
    : { rich_text: [{ text: block.text, annotations: {} }] };
  return {
    id: null,
    type: block.type,
    content,
    text: block.text,
    change: "added",
  };
}

/** Traduce l'alias del modello (b1, b2, ...) nell'id reale del blocco esistente. */
function resolveAlias(
  alias: string | null | undefined,
  existingBlocks: Block[],
): string | null {
  if (!alias) return null;
  const match = /^b(\d+)$/i.exec(alias.trim());
  if (!match) return alias;
  const index = Number(match[1]) - 1;
  const ordered = [...existingBlocks].sort((a, b) => a.position - b.position);
  return ordered[index]?.id ?? null;
}

function mergeContent(
  current: BlockContent,
  block: StreamingBlockState,
): BlockContent {
  if (block.table) return { ...current, table: block.table };
  return {
    ...current,
    rich_text: [{ text: block.text, annotations: {} }],
  };
}

export function buildStreamingPreview(
  existingBlocks: Block[],
  streaming: StreamingPreviewState,
): AiPreview {
  const result: AiPreviewBlock[] = [];
  const clearedOps = new Set<number>();
  const insertPositions = new Map<number, number>();

  if (streaming.action !== "generate") {
    for (const block of [...existingBlocks].sort(
      (a, b) => a.position - b.position,
    )) {
      result.push({
        id: block.id,
        type: block.type,
        content: block.content,
        text: block.text,
        change: "unchanged",
      });
    }
  }

  for (const block of streaming.blocks) {
    const opType = block.opType || "append";

    if (opType === "replace_all") {
      if (!clearedOps.has(block.opIndex)) {
        for (let i = 0; i < result.length; i++) {
          result[i] = { ...result[i], change: "removed" };
        }
        clearedOps.add(block.opIndex);
      }
      result.push(toPreviewBlock(block));
      continue;
    }

    if (opType === "update_block" && block.blockId) {
      const targetId = resolveAlias(block.blockId, existingBlocks);
      const index = result.findIndex((item) => item.id === targetId);
      if (index >= 0) {
        const current = result[index];
        result[index] = {
          id: current.id,
          type: current.type,
          content: mergeContent(current.content, block),
          text: block.text,
          change: "modified",
          oldContent: current.content,
          oldText: current.text,
        };
        continue;
      }
    }

    if (opType === "insert_after" && block.afterId) {
      const previous = insertPositions.get(block.opIndex);
      if (previous !== undefined) {
        result.splice(previous + 1, 0, toPreviewBlock(block));
        insertPositions.set(block.opIndex, previous + 1);
        continue;
      }
      const targetId = resolveAlias(block.afterId, existingBlocks);
      const index = result.findIndex((item) => item.id === targetId);
      if (index >= 0) {
        result.splice(index + 1, 0, toPreviewBlock(block));
        insertPositions.set(block.opIndex, index + 1);
        continue;
      }
    }

    result.push(toPreviewBlock(block));
  }

  const action =
    streaming.action === "generate"
      ? "generate"
      : streaming.action === "rewrite"
        ? "rewrite"
        : "append";

  return {
    action,
    title:
      action === "generate" && !streaming.hideTitle
        ? streaming.title || null
        : null,
    blocks: result,
  };
}
