// Tipi dei contratti del backend C# (NakedStack.Contracts).
// Il web non esegue logica: questi tipi descrivono solo cio che il server invia.

export type BlockType =
  | 'paragraph'
  | 'heading_1'
  | 'heading_2'
  | 'heading_3'
  | 'bulleted_list_item'
  | 'numbered_list_item'
  | 'toggle'
  | 'code'
  | 'divider'
  | 'quote'
  | 'subpage'
  | 'callout'
  | 'image';

export interface RichTextAnnotations {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  code: boolean;
  link: string | null;
}

export interface RichTextSpan {
  text: string;
  annotations: Partial<RichTextAnnotations>;
}

export interface BlockContent {
  rich_text?: RichTextSpan[];
  language?: string;
  url?: string;
  caption?: string;
  icon?: string;
  page_id?: string;
  expanded?: boolean;
}

export interface Block {
  id: string;
  page_id: string;
  parent_block_id: string | null;
  type: BlockType;
  content: BlockContent;
  text: string;
  position: number;
  createdAt: number;
  updatedAt: number;
}

export interface Page {
  id: string;
  title: string;
  parent_id: string | null;
  icon: string | null;
  cover: string | null;
  is_favorite: boolean;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
  deletedAtLabel?: string | null;
}

export interface PageTreeNode extends Page {
  children: PageTreeNode[];
}

export interface PageTreeResponse {
  tree: PageTreeNode[];
  favorites: PageTreeNode[];
  firstPageId: string;
}

export interface PageWithBlocks {
  page: Page;
  blocks: Block[];
  isEmpty: boolean;
}

export interface CreatePageResponse {
  page: Page;
  block: Block;
}

export interface UpdatePageResponse {
  page: Page;
  tree: PageTreeNode[];
  favorites: PageTreeNode[];
}

export interface ToggleFavoriteResponse {
  page: Page;
  tree: PageTreeNode[];
  favorites: PageTreeNode[];
}

export interface RestorePageResponse {
  page: Page;
  tree: PageTreeNode[];
  favorites: PageTreeNode[];
}

export interface DeletePageResponse {
  next_page_id: string;
  tree: PageTreeNode[];
  favorites: PageTreeNode[];
}

export interface PermanentDeleteResponse {
  tree: PageTreeNode[];
  favorites: PageTreeNode[];
}

export interface CreateBlockResponse {
  block: Block;
  blocks: Block[];
  isEmpty: boolean;
}

export interface UpdateBlockResponse {
  block: Block;
  blocks: Block[];
  isEmpty: boolean;
}

export interface DeleteBlockResponse {
  blocks: Block[];
  isEmpty: boolean;
}

export interface BlocksResponse {
  blocks: Block[];
  isEmpty: boolean;
}

export interface BlockDraft {
  type: BlockType;
  content: BlockContent;
  text: string;
}

export interface AiBlockOp {
  type: 'append' | 'replace_all' | 'insert_after';
  blocks: BlockDraft[];
  afterId?: string | null;
}

/** Stato di un blocco nell'anteprima: invariato, aggiunto o modificato dall'AI. */
export type AiPreviewChange = 'unchanged' | 'added' | 'modified';

/** Blocco dell'anteprima: contenuto completo e stato rispetto alla pagina attuale. */
export interface AiPreviewBlock {
  id?: string | null;
  type: BlockType;
  content: BlockContent;
  text: string;
  change: AiPreviewChange;
}

/** Anteprima delle modifiche proposte dall'AI: la pagina completa come sara alla fine. */
export interface AiPreview {
  action: 'append' | 'rewrite' | 'generate';
  title?: string | null;
  blocks: AiPreviewBlock[];
}

/** Decisione presa da JEV sull'operazione AI da eseguire. */
export interface AiDecision {
  action: 'chat' | 'append' | 'rewrite' | 'generate';
  newPageTitle?: string | null;
  parentPageId?: string | null;
  parentPageTitle?: string | null;
  reason?: string | null;
}

export interface AiPageResponse {
  reply: string;
  blockOps: AiBlockOp[];
  hasBlockChanges: boolean;
  inlineResult?: string | null;
  preview?: AiPreview | null;
  decidedAction?: string | null;
  decision?: AiDecision | null;
  pageTitle?: string | null;
}

/** Risposta di POST /api/pages/{id}/ai/apply. */
export interface ApplyAiResponse {
  blocks: Block[];
  isEmpty: boolean;
  pageId: string;
  pageCreated: boolean;
  tree?: PageTreeNode[] | null;
  favorites?: PageTreeNode[] | null;
}

export type AIAction = 'chat' | 'generate' | 'append' | 'rewrite' | 'rewrite_selection' | 'auto';

export interface ChatEntry {
  role: 'user' | 'assistant';
  content: string;
}

export interface RenderNode {
  type: string;
  text?: string | null;
  language?: string | null;
  children?: RenderNode[] | null;
}

export interface PageChatResponse {
  reply: string;
  replyBlocks: RenderNode[];
}

export interface ChatResponse {
  question: string;
  answer: string;
  answerBlocks: RenderNode[];
}

export interface NodeDescriptionResponse {
  description: string;
  descriptionBlocks: RenderNode[];
  cached: boolean;
}

export interface NodeChatResponse {
  reply: string;
  replyBlocks: RenderNode[];
}

export interface NodePosition {
  x: number;
  y: number;
}

export interface NodeConnection {
  otherNodeId: string;
  otherNodeLabel: string;
  relation: string;
  direction: 'incoming' | 'outgoing';
}

export interface FlowNodeData {
  label: string;
  group: string;
  description: string;
  color: string;
  textColor: string;
  borderColor: string;
  connections: NodeConnection[];
}

export interface FlowNode {
  id: string;
  type: string;
  position: NodePosition;
  data: FlowNodeData;
}

export interface FlowEdgeData {
  relation: string;
  edgeColor: string;
  highlightForNodeIds: string[];
  /** Stato di evidenziazione calcolato lato client in base a selezione/hover. */
  highlighted?: boolean;
  highlightColor?: string;
  highlightStyle?: 'solid' | 'dashed';
  animated?: boolean;
}

export interface FlowEdge {
  id: string;
  type: string;
  source: string;
  target: string;
  data: FlowEdgeData;
}

export interface LegendEntry {
  group: string;
  color: string;
}

export interface ConceptMapVersion {
  id: number;
  version: number;
  created_at: string;
}

export interface ConceptMapSummary {
  topicId: string;
  topic: string;
  conceptMapId: number;
  version: number;
  is_favorite: boolean;
  created_at: string;
  deleted_at?: string | null;
}

export interface ConceptMapListResponse {
  items: ConceptMapSummary[];
}

export interface ConceptMapView {
  topic: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  legend: LegendEntry[];
  conceptMapId: number | null;
  version: number;
  versions: ConceptMapVersion[];
  cached: boolean;
  layout: string;
}

export interface ErrorResponse {
  error: string;
}

// ---- Interfaccia dei componenti blocco ----

/** Modifica richiesta da un blocco: testo semplice, stato toggle o contenuto completo. */
export interface BlockUpdatePatch {
  text?: string;
  expanded?: boolean;
  content?: BlockContent;
}

export interface BlockComponentProps {
  block: Block;
  onUpdate: (id: string, patch: BlockUpdatePatch) => void;
  onDelete: (id: string) => void;
  onInsertAfter: (afterId: string, type: BlockType) => void;
  onConvertType: (id: string, type: BlockType) => void;
  readOnly?: boolean;
}
