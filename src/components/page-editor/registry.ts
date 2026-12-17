import type { FC } from "react";
import type { BlockComponentProps, BlockType } from "@/types";
import { ParagraphBlock } from "./blocks/ParagraphBlock";
import { HeadingBlock } from "./blocks/HeadingBlock";
import { ListItemBlock } from "./blocks/ListItemBlock";
import { CodeBlock } from "./blocks/CodeBlock";
import { DividerBlock } from "./blocks/DividerBlock";
import { QuoteBlock } from "./blocks/QuoteBlock";
import { ToggleBlock } from "./blocks/ToggleBlock";
import { SubpageBlock } from "./blocks/SubpageBlock";
import { CalloutBlock } from "./blocks/CalloutBlock";
import { ImageBlock } from "./blocks/ImageBlock";
import { TableBlock } from "./blocks/TableBlock";

export const BLOCK_REGISTRY: Record<BlockType, FC<BlockComponentProps>> = {
  paragraph: ParagraphBlock,
  heading_1: HeadingBlock,
  heading_2: HeadingBlock,
  heading_3: HeadingBlock,
  bulleted_list_item: ListItemBlock,
  numbered_list_item: ListItemBlock,
  toggle: ToggleBlock,
  code: CodeBlock,
  divider: DividerBlock,
  quote: QuoteBlock,
  subpage: SubpageBlock,
  callout: CalloutBlock,
  image: ImageBlock,
  table: TableBlock,
};

export const BLOCK_LABELS: Record<BlockType, string> = {
  paragraph: "Testo",
  heading_1: "Titolo 1",
  heading_2: "Titolo 2",
  heading_3: "Titolo 3",
  bulleted_list_item: "Elenco puntato",
  numbered_list_item: "Elenco numerato",
  toggle: "Sezione richiudibile",
  code: "Codice",
  divider: "Separatore",
  quote: "Citazione",
  subpage: "Sottopagina",
  callout: "Avviso",
  image: "Immagine",
  table: "Tabella",
};
