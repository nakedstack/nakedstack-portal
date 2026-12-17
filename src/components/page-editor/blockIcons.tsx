import type { ReactNode } from "react";
import {
  CaretRight,
  Code,
  FileText,
  Image as ImageIcon,
  Info,
  ListBullets,
  ListNumbers,
  Minus,
  Quotes,
  TextHOne,
  Table,
  TextHThree,
  TextHTwo,
  TextT,
} from "@phosphor-icons/react";
import type { BlockType } from "@/types";

export const BLOCK_ICONS: Record<BlockType, ReactNode> = {
  paragraph: <TextT size={16} />,
  heading_1: <TextHOne size={16} />,
  heading_2: <TextHTwo size={16} />,
  heading_3: <TextHThree size={16} />,
  bulleted_list_item: <ListBullets size={16} />,
  numbered_list_item: <ListNumbers size={16} />,
  toggle: <CaretRight size={16} />,
  code: <Code size={16} />,
  quote: <Quotes size={16} />,
  callout: <Info size={16} />,
  divider: <Minus size={16} />,
  image: <ImageIcon size={16} />,
  subpage: <FileText size={16} />,
  table: <Table size={16} />,
};
