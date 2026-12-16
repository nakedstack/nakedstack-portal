import { useCallback, type ReactNode } from 'react';
import type { FlowNode, FlowNodeData } from '@/types';

export interface NodeSidebarProps {
  node: FlowNode | null;
  isOpen: boolean;
  onClose: () => void;
  headerActions?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
}

export default function NodeSidebar({ node, isOpen, onClose, headerActions, footer, children }: NodeSidebarProps) {
  const handlePanelClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
  }, []);

  if (!isOpen || !node) return null;
  const data: FlowNodeData = node.data;

  return (
    <>
      <div className="node-sidebar-overlay" onClick={onClose} aria-hidden="true" />

      <aside
        className={`node-sidebar${isOpen ? ' node-sidebar--open' : ''}`}
        onClick={handlePanelClick}
        role="complementary"
        aria-label={`Dettagli nodo: ${data.label}`}
      >
        <div className="ns-header">
          <div className="ns-header-top">
            <div className="ns-header-accent" style={{ background: data.color }} />
            <h2 className="ns-title">{data.label}</h2>
            <button className="ns-close-btn" onClick={onClose} title="Chiudi dettagli" aria-label="Chiudi pannello dettagli">
              ✕
            </button>
          </div>
          {headerActions && <div className="ns-header-actions">{headerActions}</div>}
        </div>

        <div className="ns-body">
          <div className="ns-section">
            <h3 className="ns-section-title">Panoramica</h3>
            <div className="ns-section-body">
              <div className="ns-field">
                <span className="ns-field-label">Tipo</span>
                <span className="ns-field-value ns-field-value--group">
                  <span className="ns-group-dot" style={{ background: data.color }} />
                  {data.group}
                </span>
              </div>
              <div className="ns-field">
                <span className="ns-field-label">ID Nodo</span>
                <span className="ns-field-value ns-field-value--mono">{node.id}</span>
              </div>
            </div>
          </div>
          {children}
        </div>

        {footer && <div className="ns-footer">{footer}</div>}
      </aside>
    </>
  );
}
