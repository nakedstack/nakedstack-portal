import { useRef, useEffect, type KeyboardEvent } from "react";
import type { BlockComponentProps } from "@/types";

export function ListItemBlock({
  block,
  onUpdate,
  onDelete,
  onInsertAfter,
  readOnly,
}: BlockComponentProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isBullet = block.type === "bulleted_list_item";

  useEffect(() => {
    if (ref.current && ref.current.textContent !== block.text) {
      ref.current.textContent = block.text;
    }
  }, [block.id, block.text]);

  function handleInput() {
    onUpdate(block.id, { text: ref.current?.textContent ?? "" });
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onInsertAfter(block.id, block.type);
    }
    if (e.key === "Backspace" && ref.current?.textContent === "") {
      e.preventDefault();
      onDelete(block.id);
    }
  }

  return (
    <div
      className={`block-list-item block-list-item--${isBullet ? "bullet" : "numbered"}`}
    >
      <span className="block-list-item__marker" aria-hidden />
      <div
        ref={ref}
        className="block-list-item__content"
        contentEditable={!readOnly}
        suppressContentEditableWarning
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        data-placeholder="List item"
        data-block-id={block.id}
      />
    </div>
  );
}
