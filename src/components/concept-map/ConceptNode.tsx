import { memo, useState, useCallback } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { FlowNodeData } from '@/types';

function ConceptNode({ data, selected }: NodeProps) {
  const { label, description, color, borderColor } = data as unknown as FlowNodeData;
  const [hovered, setHovered] = useState(false);

  const handleMouseEnter = useCallback(() => setHovered(true), []);
  const handleMouseLeave = useCallback(() => setHovered(false), []);

  const isActive = hovered || selected;

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        userSelect: 'none',
        position: 'relative',
        minWidth: 140,
        maxWidth: 180,
        background: '#FFFFFF',
        borderRadius: 10,
        border: `1.5px solid ${isActive ? color : borderColor}`,
        boxShadow: isActive ? `0 2px 12px ${color}30` : '0 1px 3px rgba(0,0,0,0.06)',
        overflow: 'hidden',
        transition: 'border-color 0.15s, box-shadow 0.15s',
        fontFamily: "'Space Grotesk','Segoe UI',sans-serif",
      }}
      title={label}
    >
      <div style={{ height: 4, background: color, flexShrink: 0 }} />
      <div style={{ padding: '8px 12px 10px' }}>
        <div
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: '#031B4E',
            lineHeight: 1.3,
            marginBottom: 3,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontSize: 10,
            color: '#5B6B86',
            lineHeight: 1.3,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {description}
        </div>
      </div>

      <Handle type="target" position={Position.Top} id="t-top" style={{ visibility: 'hidden', width: 1, height: 1 }} />
      <Handle type="source" position={Position.Top} id="s-top" style={{ visibility: 'hidden', width: 1, height: 1 }} />
      <Handle type="target" position={Position.Right} id="t-right" style={{ visibility: 'hidden', width: 1, height: 1 }} />
      <Handle type="source" position={Position.Right} id="s-right" style={{ visibility: 'hidden', width: 1, height: 1 }} />
      <Handle type="target" position={Position.Bottom} id="t-bottom" style={{ visibility: 'hidden', width: 1, height: 1 }} />
      <Handle type="source" position={Position.Bottom} id="s-bottom" style={{ visibility: 'hidden', width: 1, height: 1 }} />
      <Handle type="target" position={Position.Left} id="t-left" style={{ visibility: 'hidden', width: 1, height: 1 }} />
      <Handle type="source" position={Position.Left} id="s-left" style={{ visibility: 'hidden', width: 1, height: 1 }} />
    </div>
  );
}

export default memo(ConceptNode);
