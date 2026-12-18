// Blocco modificato mostrato come diff inline: le parti rimosse in rosso barrato,
// quelle aggiunte in verde, il resto normale.

import { useMemo } from "react";
import { CaretRight } from "@phosphor-icons/react";
import type { AiPreviewBlock, Block } from "@/types";
import { diffWords, type DiffSegment } from "@/lib/diff";
import { useWordReveal } from "@/hooks/useWordReveal";
import { BLOCK_REGISTRY } from "./registry";
import { paragraphBlockClassName } from "./blocks/ParagraphBlock";
import { CalloutIcon } from "./blocks/CalloutIcon";

interface Props {
  item: AiPreviewBlock;
  index: number;
  streaming?: boolean;
}

const noop = () => {};

const HEADING_TAG: Record<string, "h1" | "h2" | "h3"> = {
  heading_1: "h1",
  heading_2: "h2",
  heading_3: "h3",
};

function DiffSpans({ segments }: { segments: DiffSegment[] }) {
  return (
    <>
      {segments.map((segment, i) => {
        if (segment.type === "equal") {
          return <span key={i}>{segment.text}</span>;
        }
        if (segment.type === "removed") {
          return (
            <span
              key={i}
              className="rounded-[3px] bg-[rgba(255,59,48,0.14)] px-[1px] text-[#b42318] line-through decoration-[#ff3b30]"
            >
              {segment.text}
            </span>
          );
        }
        return (
          <span
            key={i}
            className="rounded-[3px] bg-[rgba(0,169,92,0.16)] px-[1px] text-[#067647]"
          >
            {segment.text}
          </span>
        );
      })}
    </>
  );
}

function DiffTable({ item }: { item: AiPreviewBlock }) {
  const oldTable = item.oldContent?.table ?? [];
  const newTable = item.content.table ?? [];
  const rows = Math.max(oldTable.length, newTable.length);
  const cols = Math.max(
    ...oldTable.map((row) => row.length),
    ...newTable.map((row) => row.length),
    0,
  );
  if (rows === 0 || cols === 0) return null;

  const renderCell = (r: number, c: number) => {
    const oldCell = oldTable[r]?.[c] ?? "";
    const newCell = newTable[r]?.[c] ?? "";
    return <DiffSpans segments={diffWords(oldCell, newCell)} />;
  };

  const headerCells = Array.from({ length: cols }, (_, c) => (
    <th
      key={c}
      className="border border-line px-2 py-1 text-left font-semibold text-ink"
    >
      <div className="whitespace-pre-wrap">{renderCell(0, c)}</div>
    </th>
  ));

  const bodyRows = Array.from({ length: Math.max(0, rows - 1) }, (_, r) => (
    <tr key={r + 1}>
      {Array.from({ length: cols }, (_, c) => (
        <td key={c} className="border border-line px-2 py-1 align-top text-ink">
          <div className="whitespace-pre-wrap">{renderCell(r + 1, c)}</div>
        </td>
      ))}
    </tr>
  ));

  return (
    <div className="my-2 overflow-x-auto">
      <table className="w-full border-collapse text-[0.85rem]">
        <thead>
          <tr>{headerCells}</tr>
        </thead>
        <tbody>{bodyRows}</tbody>
      </table>
    </div>
  );
}

export function DiffBlock({ item, index, streaming }: Props) {
  const revealed = useWordReveal(item.text, Boolean(streaming));
  const newText = streaming ? revealed : item.text;
  const segments = useMemo(
    () => diffWords(item.oldText ?? "", newText),
    [item.oldText, newText],
  );

  if (item.type === "table") {
    return <DiffTable item={item} />;
  }

  const HeadingTag = HEADING_TAG[item.type];
  if (HeadingTag) {
    return (
      <HeadingTag
        className={`block-heading block-heading--${item.type} whitespace-pre-wrap`}
      >
        <DiffSpans segments={segments} />
      </HeadingTag>
    );
  }

  if (item.type === "paragraph") {
    return (
      <div className={`${paragraphBlockClassName} whitespace-pre-wrap`}>
        <DiffSpans segments={segments} />
      </div>
    );
  }

  if (
    item.type === "bulleted_list_item" ||
    item.type === "numbered_list_item"
  ) {
    const isBullet = item.type === "bulleted_list_item";
    return (
      <div
        className={`block-list-item block-list-item--${isBullet ? "bullet" : "numbered"}`}
      >
        <span className="block-list-item__marker" aria-hidden />
        <div className="block-list-item__content whitespace-pre-wrap">
          <DiffSpans segments={segments} />
        </div>
      </div>
    );
  }

  if (item.type === "quote") {
    return (
      <blockquote className="block-quote">
        <div className="whitespace-pre-wrap">
          <DiffSpans segments={segments} />
        </div>
      </blockquote>
    );
  }

  if (item.type === "callout") {
    return (
      <div className="block-callout">
        <span className="block-callout__icon" aria-hidden>
          <CalloutIcon name={item.content.icon} />
        </span>
        <div className="block-callout__text whitespace-pre-wrap">
          <DiffSpans segments={segments} />
        </div>
      </div>
    );
  }

  if (item.type === "toggle") {
    return (
      <div className="block-toggle">
        <div className="block-toggle__header">
          <span className="block-toggle__arrow">
            <CaretRight size={14} weight="bold" />
          </span>
          <div className="block-toggle__summary whitespace-pre-wrap">
            <DiffSpans segments={segments} />
          </div>
        </div>
      </div>
    );
  }

  if (item.type === "code") {
    const lang = item.content.language ?? "plaintext";
    return (
      <div className="block-code">
        <div className="block-code__lang-label">{lang}</div>
        <pre>
          <code className={`language-${lang} whitespace-pre-wrap`}>
            <DiffSpans segments={segments} />
          </code>
        </pre>
      </div>
    );
  }

  const Component = BLOCK_REGISTRY[item.type];
  if (!Component) return null;
  const block: Block = {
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
