// ConceptMap — rendering della mappa concettuale.
// Posizioni, colori, archi e connessioni arrivano gia calcolati dal backend C#.
// Il componente gestisce solo interazione visiva (selezione, hover, drag, fullscreen).

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Panel,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import * as api from '@/api';
import AutoFitView from './AutoFitView';
import ConceptNode from './ConceptNode';
import ConceptEdge from './ConceptEdge';
import Legend from './Legend';
import ConceptMapHeader from './ConceptMapHeader';
import NodeSidebar from './NodeSidebar';
import { RenderTree } from '@/components/rendering/RenderTree';
import type { ConceptMapView, FlowEdgeData, FlowNode, FlowNodeData, NodeDescriptionResponse } from '@/types';

const DEFAULT_NODE_TYPES = { conceptNode: ConceptNode };
const DEFAULT_EDGE_TYPES = { conceptEdge: ConceptEdge };

export interface ConceptMapProps {
  topicId: string;
  topic: string;
  language?: string;
  detailLevel?: string;
}

export default function ConceptMap({ topicId, topic, language = 'it', detailLevel = 'base' }: ConceptMapProps) {
  const [view, setView] = useState<ConceptMapView | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [sidebarNode, setSidebarNode] = useState<FlowNode | null>(null);
  const [description, setDescription] = useState<NodeDescriptionResponse | null>(null);
  const [descLoading, setDescLoading] = useState(false);
  const [descError, setDescError] = useState<string | null>(null);

  const loadMap = useCallback(async (regenerate: boolean) => {
    if (!topic) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.generateConceptMap({ topic, topicId, language, regenerate });
      setView(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossibile caricare la mappa concettuale');
    } finally {
      setLoading(false);
    }
  }, [topic, topicId, language]);

  useEffect(() => {
    void loadMap(false);
  }, [loadMap]);

  const loadVersion = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      setView(await api.fetchConceptMapVersion(id, topicId, language));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossibile caricare la versione');
    } finally {
      setLoading(false);
    }
  }, [topicId, language]);

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  // Sincronizza nodi/archi quando arriva una nuova vista dal server.
  useEffect(() => {
    if (!view) return;
    setNodes(view.nodes.map(n => ({ id: n.id, type: n.type, position: n.position, data: { ...n.data } })));
    setEdges(view.edges.map(e => ({ id: e.id, type: e.type, source: e.source, target: e.target, data: { ...e.data } })));
  }, [view, setNodes, setEdges]);

  // Evidenzia gli archi in base al nodo selezionato (solid) o in hover (dashed).
  useEffect(() => {
    if (!view) return;
    const activeId = selectedNodeId ?? hoveredNodeId;
    const style = selectedNodeId ? 'solid' : 'dashed';
    setEdges(view.edges.map(e => {
      const highlighted = activeId !== null && e.data.highlightForNodeIds.includes(activeId);
      return {
        id: e.id,
        type: e.type,
        source: e.source,
        target: e.target,
        data: {
          ...e.data,
          highlighted,
          highlightColor: highlighted ? '#0069FF' : undefined,
          highlightStyle: highlighted ? style : undefined,
          animated: highlighted && style === 'dashed',
        },
      };
    }));
  }, [view, selectedNodeId, hoveredNodeId, setEdges]);

  const handleNodeEnter = useCallback((_event: React.MouseEvent, node: Node) => setHoveredNodeId(node.id), []);
  const handleNodeLeave = useCallback(() => setHoveredNodeId(null), []);

  const handleSelectionChange = useCallback(({ nodes: selNodes }: { nodes: Node[] }) => {
    setSelectedNodeId(selNodes.length === 1 ? selNodes[0].id : null);
  }, []);

  const handleNodeDragStop = useCallback((_event: React.MouseEvent, _node: Node, allNodes: Node[]) => {
    if (!view?.conceptMapId) return;
    const positions = allNodes.map(n => ({ id: n.id, x: n.position.x, y: n.position.y }));
    api.saveConceptMapPositions(view.conceptMapId, positions)
      .then(updated => setView(prev => prev ? { ...prev, nodes: updated.nodes } : prev))
      .catch(console.error);
  }, [view]);

  const loadDescription = useCallback(async (node: FlowNode, regenerate: boolean) => {
    if (!view?.conceptMapId) return;
    setDescLoading(true);
    setDescError(null);
    try {
      setDescription(await api.fetchNodeDescription({
        conceptMapId: view.conceptMapId,
        nodeId: node.id,
        language,
        detailLevel,
        regenerate,
      }));
    } catch (err) {
      setDescError(err instanceof Error ? err.message : 'Errore sconosciuto');
    } finally {
      setDescLoading(false);
    }
  }, [view, language, detailLevel]);

  const handleNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    const flowNode = view?.nodes.find(n => n.id === node.id) ?? null;
    setSidebarNode(flowNode);
    setDescription(null);
    if (flowNode) void loadDescription(flowNode, false);
  }, [view, loadDescription]);

  const closeSidebar = useCallback(() => {
    setSidebarNode(null);
    setDescription(null);
    setDescError(null);
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsFullscreen(false); };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isFullscreen]);

  useEffect(() => {
    if (view?.conceptMapId) window.dispatchEvent(new Event('concept-maps-changed'));
  }, [view?.conceptMapId]);

  const nodeTypes = useMemo(() => DEFAULT_NODE_TYPES, []);
  const edgeTypes = useMemo(() => DEFAULT_EDGE_TYPES, []);

  const hasGraph = !loading && !error && nodes.length > 0;

  return (
    <div>
      <div
        className="concept-map-container"
        style={{
          height: isFullscreen ? '100dvh' : 'calc(100vh - 220px)',
          minHeight: 480,
          ...(isFullscreen ? { position: 'fixed', inset: 0, zIndex: 1000, borderRadius: 0, margin: 0, border: 'none' } : {}),
        }}
      >
        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '3rem', color: '#5B6B86' }}>
            <div className="explore__loading-spinner" />
            <p style={{ marginTop: '0.75rem' }}>Generando mappa concettuale...</p>
          </div>
        )}

        {error && !loading && (
          <div style={{ padding: '2rem', color: '#FF3B30', textAlign: 'center' }}>
            <p>Errore: {error}</p>
            <button className="concept-map-btn" onClick={() => loadMap(false)} style={{ marginTop: '0.75rem' }}>Riprova</button>
          </div>
        )}

        {hasGraph && (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            defaultViewport={{ x: 0, y: 0, zoom: 1 }}
            fitViewOptions={{ padding: 0.3 }}
            minZoom={0.3}
            maxZoom={3}
            nodesDraggable
            nodesConnectable={false}
            elementsSelectable
            onNodeMouseEnter={handleNodeEnter}
            onNodeMouseLeave={handleNodeLeave}
            onNodeClick={handleNodeClick}
            onSelectionChange={handleSelectionChange}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onNodeDragStop={handleNodeDragStop as any}
            proOptions={{ hideAttribution: true }}
          >
            <AutoFitView trigger={`${isFullscreen}-${nodes.length}`} />
            <Background color="#E2E6ED" gap={20} size={1} />
            <Controls style={{ background: '#FFFFFF', border: '1px solid #E2E6ED', borderRadius: 8 }} />
            <MiniMap
              style={{ background: '#F7F8FA', border: '1px solid #E2E6ED', borderRadius: 8 }}
              nodeColor={(node) => (node.data as unknown as FlowNodeData | undefined)?.color ?? '#8895AD'}
            />
            <Panel position="top-right">
              <button
                onClick={() => setIsFullscreen(v => !v)}
                style={{
                  background: 'rgba(255,255,255,0.88)',
                  backdropFilter: 'blur(6px)',
                  border: '1px solid #E2E6ED',
                  borderRadius: 8,
                  padding: '4px 9px',
                  fontSize: 13,
                  color: '#5B6B86',
                  cursor: 'pointer',
                  fontFamily: "'Space Grotesk','Segoe UI',sans-serif",
                  lineHeight: 1,
                  boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                }}
                title={isFullscreen ? 'Esci da schermo intero (Esc)' : 'Schermo intero'}
              >
                {isFullscreen ? 'Riduci' : 'Espandi'}
              </button>
            </Panel>
          </ReactFlow>
        )}

        {!loading && !error && nodes.length === 0 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#8895AD' }}>
            <p>Nessun nodo disponibile. Riprova.</p>
          </div>
        )}

        {view && (
          <ConceptMapHeader
            versions={view.versions}
            conceptMapId={view.conceptMapId}
            loading={loading}
            canRegenerate={!!topicId}
            onVersionChange={loadVersion}
            onRegenerate={() => loadMap(true)}
          />
        )}
      </div>

      <NodeSidebar node={sidebarNode} isOpen={sidebarNode !== null} onClose={closeSidebar}>
        <div className="ns-section">
          <h3 className="ns-section-title">Descrizione</h3>
          <div className="ns-section-body">
            {descLoading && (
              <div className="ns-description-loading"><span>Generando descrizione...</span></div>
            )}
            {descError && (
              <div className="ns-description-error">
                <p className="ns-error-text">{descError}</p>
                <button className="ns-retry-btn" onClick={() => sidebarNode && loadDescription(sidebarNode, false)}>Riprova</button>
              </div>
            )}
            {!descLoading && !descError && description && (
              <>
                <div className="ns-description">
                  <RenderTree nodes={description.descriptionBlocks} />
                </div>
                <button
                  className="ns-retry-btn ns-regenerate-btn"
                  onClick={() => sidebarNode && loadDescription(sidebarNode, true)}
                  title="Genera una nuova descrizione per questo nodo"
                >
                  Rigenera descrizione
                </button>
              </>
            )}
            {!descLoading && !descError && !description && (
              <p className="ns-description ns-description--empty">Nessuna descrizione disponibile.</p>
            )}
          </div>
        </div>

        {sidebarNode && sidebarNode.data.connections.length > 0 && (
          <div className="ns-section">
            <h3 className="ns-section-title">Connessioni</h3>
            <div className="ns-section-body">
              <ul className="ns-edge-list">
                {sidebarNode.data.connections.map((c, i) => (
                  <li key={i} className="ns-edge-item">
                    <span className="ns-edge-direction">{c.direction === 'incoming' ? 'da' : 'verso'}</span>
                    <span className="ns-edge-label">{c.relation}</span>
                    <span className="ns-edge-node">{c.otherNodeLabel}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </NodeSidebar>

      {!loading && !error && nodes.length > 0 && view && <Legend entries={view.legend} />}
    </div>
  );
}
