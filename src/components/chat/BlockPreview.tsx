import type { AiPreview } from '@/types';

interface Props {
  preview: AiPreview;
}

export function BlockPreview({ preview }: Props) {
  if (preview.items.length === 0) return null;

  return (
    <div className="block-preview">
      <div className="block-preview__label">{preview.label}</div>
      <div className="block-preview__list">
        {preview.items.map((item, i) => (
          <div key={i} className="block-preview__item">
            <span className="block-preview__type">{item.type}</span>
            {item.text && <span className="block-preview__text">{item.text}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
