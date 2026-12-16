import type { BlockComponentProps } from '@/types';

export function DividerBlock({ block }: BlockComponentProps) {
  return <hr className="block-divider" data-block-id={block.id} />;
}
