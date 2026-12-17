import { Link } from 'react-router-dom';
import type { BlockComponentProps } from '@/types';
import { FileText } from '@phosphor-icons/react';

export function SubpageBlock({ block }: BlockComponentProps) {
  const pageId = block.content.page_id;
  const title = block.text || 'Senza titolo';

  if (!pageId) return null;

  return (
    <Link to={`/pages/${pageId}`} className="block-subpage" data-block-id={block.id}>
      <FileText size={16} />
      <span>{title}</span>
    </Link>
  );
}
