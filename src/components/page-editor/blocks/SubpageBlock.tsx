import { Link } from "react-router-dom";
import type { BlockComponentProps, PageTreeNode } from "@/types";
import { FileText } from "@phosphor-icons/react";
import { usePagesStore } from "@/lib/pages-store";

function findPageTitle(nodes: PageTreeNode[], id: string): string | null {
  for (const node of nodes) {
    if (node.id === id) return node.title;
    const found = findPageTitle(node.children, id);
    if (found) return found;
  }
  return null;
}

export function SubpageBlock({ block }: BlockComponentProps) {
  const { tree, favorites, loading } = usePagesStore();
  const pageId = block.content.page_id;
  if (!pageId) return null;

  const storedTitle =
    findPageTitle(tree, pageId) ?? findPageTitle(favorites, pageId);
  const title = storedTitle ?? block.text ?? "Senza titolo";
  const missing =
    !storedTitle && !loading && (tree.length > 0 || favorites.length > 0);

  if (missing) {
    return (
      <span className="block-subpage opacity-60" data-block-id={block.id}>
        <FileText size={16} />
        <span>{title} (pagina eliminata)</span>
      </span>
    );
  }

  return (
    <Link
      to={`/pages/${pageId}`}
      className="block-subpage"
      data-block-id={block.id}
    >
      <FileText size={16} />
      <span>{title}</span>
    </Link>
  );
}
