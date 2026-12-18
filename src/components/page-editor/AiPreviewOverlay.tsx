// Anteprima in pagina delle modifiche proposte dall'AI: la pagina completa come sara
// alla fine, con i blocchi resi dagli stessi componenti della pagina. I blocchi invariati
// restano normali; quelli aggiunti o modificati sono evidenziati sul posto (anche in mezzo
// ai paragrafi). Nessuna etichetta o informazione aggiuntiva: solo il contenuto.
// I comandi Applica/Scarta vivono in una barra fluttuante in basso al centro.

import { Check, Trash } from "@phosphor-icons/react";
import type { AiPreview, AiPreviewBlock, Block, BlockType } from "@/types";
import { BLOCK_REGISTRY } from "./registry";
import { pageTitleClassName } from "./PageTitle";
import { useWordReveal } from "@/hooks/useWordReveal";
import { DiffBlock } from "./DiffBlock";

interface Props {
  preview: AiPreview;
  streaming?: boolean;
}

interface ActionsProps {
  isLoading: boolean;
  onApply: () => void;
  onDiscard: () => void;
}

const noop = () => {};

function toBlock(item: AiPreviewBlock, index: number): Block {
  return {
    id: item.id ?? `ai-preview-${index}`,
    page_id: "ai-preview",
    parent_block_id: null,
    type: item.type,
    content: item.content ?? {},
    text: item.text ?? "",
    position: index,
    createdAt: 0,
    updatedAt: 0,
  };
}

function StreamingBlockContent({
  item,
  index,
}: {
  item: AiPreviewBlock;
  index: number;
}) {
  const revealed = useWordReveal(item.text, true);
  const Component = BLOCK_REGISTRY[item.type];
  if (!Component) return null;

  const block =
    item.type === "table"
      ? toBlock(item, index)
      : toBlock(
          {
            ...item,
            text: revealed,
            content: {
              ...item.content,
              rich_text: [{ text: revealed, annotations: {} }],
            },
          },
          index,
        );

  return (
    <Component
      block={block}
      onUpdate={noop}
      onDelete={noop}
      onInsertAfter={noop}
      onConvertType={noop}
      readOnly
    />
  );
}

function StreamingTitle({ title }: { title: string }) {
  const revealed = useWordReveal(title, true);
  return (
    <div className={`page-title ai-preview__title ${pageTitleClassName}`}>
      {revealed}
    </div>
  );
}

type RowVariant = "unchanged" | "added" | "removed";

/** Allinea il marcatore alla prima riga del blocco, in base ai suoi margini e alla sua interlinea. */
function markerAlignClass(type: BlockType): string {
  switch (type) {
    case "heading_1":
      return "mt-[1.75rem] leading-[2.73rem]";
    case "heading_2":
      return "mt-[1.4rem] leading-[1.95rem]";
    case "heading_3":
      return "mt-[1.1rem] leading-[1.53rem]";
    case "bulleted_list_item":
    case "numbered_list_item":
      return "pt-[0.1rem] leading-[1.615rem]";
    case "quote":
      return "pt-[0.6rem] leading-[1.615rem]";
    case "callout":
      return "pt-[0.85rem] leading-[1.615rem]";
    case "code":
      return "pt-[2.31rem] leading-[1.36rem]";
    case "table":
      return "pt-[0.75rem] leading-[1.02rem]";
    case "toggle":
      return "pt-[0.4rem] leading-[1.615rem]";
    case "paragraph":
    default:
      return "pt-[0.2rem] leading-[1.715rem]";
  }
}

function PreviewBlockRow({
  item,
  index,
  variant,
  streaming,
}: {
  item: AiPreviewBlock;
  index: number;
  variant: RowVariant;
  streaming?: boolean;
}) {
  const Component = BLOCK_REGISTRY[item.type];
  if (!Component) return null;

  const isAdded = variant === "added";
  const isRemoved = variant === "removed";
  const marker = isAdded ? "+" : isRemoved ? "-" : "";
  const rowClass = isAdded
    ? "relative -ml-[1.5rem] flex items-start rounded-[6px] bg-[rgba(0,169,92,0.08)] py-[0.15rem] pl-[1.5rem]"
    : isRemoved
      ? "relative -ml-[1.5rem] flex items-start rounded-[6px] bg-[rgba(255,59,48,0.08)] py-[0.15rem] pl-[1.5rem]"
      : "relative flex items-start rounded-[6px] py-[0.15rem]";
  const markerClass = `${markerAlignClass(item.type)} absolute left-0 top-[0.15rem] w-4 shrink-0 select-none text-center font-mono text-[0.8rem] font-semibold ${isAdded ? "text-[#00a95c]" : "text-[#ff3b30]"}`;

  return (
    <div className={rowClass}>
      {marker && (
        <span className={markerClass} aria-hidden>
          {marker}
        </span>
      )}
      <div className="block-row__content flex-1 min-w-0">
        {streaming && isAdded ? (
          <StreamingBlockContent item={item} index={index} />
        ) : (
          <Component
            block={toBlock(item, index)}
            onUpdate={noop}
            onDelete={noop}
            onInsertAfter={noop}
            onConvertType={noop}
            readOnly
          />
        )}
      </div>
    </div>
  );
}

export function AiPreviewOverlay({ preview, streaming }: Props) {
  if (preview.blocks.length === 0) return null;

  return (
    <div
      className={`ai-preview ai-preview--${preview.action}`}
      role="region"
      aria-label="Anteprima modifiche AI"
    >
      {preview.action === "generate" &&
        preview.title &&
        (streaming ? (
          <StreamingTitle title={preview.title} />
        ) : (
          <div className={`page-title ai-preview__title ${pageTitleClassName}`}>
            {preview.title}
          </div>
        ))}
      <div className="ai-preview__blocks">
        {preview.blocks.map((item, i) => {
          if (item.change === "modified") {
            return (
              <div
                className="relative flex items-start rounded-[6px] py-[0.15rem]"
                key={item.id ?? `modified-${i}`}
              >
                <div className="block-row__content flex-1 min-w-0">
                  <DiffBlock item={item} index={i} streaming={streaming} />
                </div>
              </div>
            );
          }

          const variant: RowVariant =
            item.change === "added"
              ? "added"
              : item.change === "removed"
                ? "removed"
                : "unchanged";

          return (
            <PreviewBlockRow
              key={item.id ?? `${variant}-${i}`}
              item={item}
              index={i}
              variant={variant}
              streaming={streaming}
            />
          );
        })}
      </div>
    </div>
  );
}

export function AiPreviewActions({
  isLoading,
  onApply,
  onDiscard,
}: ActionsProps) {
  return (
    <div
      className="ai-preview-bar"
      role="group"
      aria-label="Comandi anteprima AI"
    >
      <button
        className="ai-preview-bar__apply"
        onClick={onApply}
        disabled={isLoading}
      >
        <Check size={14} weight="bold" />
        Applica
      </button>
      <button
        className="ai-preview-bar__discard"
        onClick={onDiscard}
        disabled={isLoading}
      >
        <Trash size={14} />
        Scarta
      </button>
    </div>
  );
}
