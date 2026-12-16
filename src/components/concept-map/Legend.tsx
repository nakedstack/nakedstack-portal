import { memo } from 'react';
import type { LegendEntry } from '@/types';

interface LegendProps {
  entries: LegendEntry[];
}

function Legend({ entries }: LegendProps) {
  if (entries.length === 0) return null;

  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: '1.25rem', padding: '0.75rem', flexWrap: 'wrap' }}>
      {entries.map(entry => (
        <div key={entry.group} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: '#5B6B86' }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: entry.color, display: 'inline-block' }} />
          {entry.group}
        </div>
      ))}
    </div>
  );
}

export default memo(Legend);
