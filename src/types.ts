// Tipi dei contratti del backend C# (NakedStack.Contracts).
// Il web non esegue logica: questi tipi descrivono solo cio che il server invia.

export type BlockType =
  | "paragraph"
  | "heading_1"
  | "heading_2"
  | "heading_3"
  | "bulleted_list_item"
  | "numbered_list_item"
  | "toggle"
  | "code"
  | "divider"
  | "quote"
  | "subpage"
  | "callout"
  | "image"
  | "table";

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
  table?: string[][] | null;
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

export type PageKind = "page" | "folder";

export interface Page {
  id: string;
  title: string;
  kind: PageKind;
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
  type: "append" | "replace_all" | "insert_after" | "update_block";
  blocks: BlockDraft[];
  afterId?: string | null;
  blockId?: string | null;
}

/** Stato di un blocco nell'anteprima: invariato, aggiunto o modificato dall'AI. */
export type AiPreviewChange = "unchanged" | "added" | "modified";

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
  action: "append" | "rewrite" | "generate";
  title?: string | null;
  blocks: AiPreviewBlock[];
}

/** Decisione presa da JEV sull'operazione AI da eseguire. */
export interface AiDecision {
  action: "chat" | "append" | "rewrite" | "generate";
  newPageTitle?: string | null;
  parentPageId?: string | null;
  parentPageTitle?: string | null;
  reason?: string | null;
}

/** Descrizione di una skill di un agente. */
export interface SkillInfo {
  id: string;
  name: string;
  description: string;
}

/** Descrizione di un agente della biblioteca. */
export interface AgentInfo {
  id: string;
  name: string;
  role: string;
  description: string;
  skills: SkillInfo[];
}

/** Risposta di GET /api/agents. */
export interface AgentsResponse {
  agents: AgentInfo[];
}

/** Esito di una skill che ha modificato la biblioteca. */
export interface SkillOutcome {
  skillId: string;
  skillName: string;
  message: string;
  pageId?: string | null;
  pageTitle?: string | null;
  pageKind?: PageKind | null;
  graphTopicId?: string | null;
  graphTitle?: string | null;
  conceptMapId?: number | null;
  tree?: PageTreeNode[] | null;
  favorites?: PageTreeNode[] | null;
}

/** Opzione di risposta a una domanda di chiarimento dell'assistente. */
export interface AgentQuestionOption {
  id: string;
  label: string;
  description?: string | null;
}

/** Domanda di chiarimento con opzioni di risposta. */
export interface AgentQuestion {
  prompt: string;
  options: AgentQuestionOption[];
  allowFreeText: boolean;
}

/** Pagina esistente collegata alla risposta dell'assistente. */
export interface RelatedPage {
  id: string;
  title: string;
}

/** Fase del lavoro svolto per una richiesta: JEV, agente, sotto agente o skill. */
export interface WorkStep {
  kind: "jev" | "agent" | "subagent" | "skill" | string;
  id: string;
  name: string;
  detail?: string | null;
  status: string;
  durationMs: number;
}

/** Voce della memoria vettoriale mostrata nella pagina di gestione. */
export interface RagMemoryItem {
  id: number;
  sourceType: string;
  sourceId: string;
  pageId?: string | null;
  pageTitle?: string | null;
  pageDeleted: boolean;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface RagMemoryListResponse {
  items: RagMemoryItem[];
  total: number;
}

export interface RagCleanupResponse {
  deleted: number;
}

/** Passaggio di conoscenza recuperato dalla memoria vettoriale. */
export interface RagChunk {
  id: number;
  sourceType: string;
  sourceId: string;
  pageId?: string | null;
  title: string;
  content: string;
  score: number;
  rerankScore?: number | null;
}

/** Risposta di POST /api/ai/ask. */
export interface AskResponse {
  reply: string;
  replyBlocks: RenderNode[];
  sources: RagChunk[];
  agentId: string;
  agentName: string;
  agentRole: string;
  needsTopic: boolean;
  detailLevel: string;
  intent: string;
  stored: boolean;
  question?: AgentQuestion | null;
  activity: WorkStep[];
  relatedPage?: RelatedPage | null;
  blockOps: AiBlockOp[];
  hasBlockChanges: boolean;
  preview?: AiPreview | null;
  decision?: AiDecision | null;
  pageTitle?: string | null;
  skill?: SkillOutcome | null;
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

export interface ChatEntry {
  role: "user" | "assistant";
  content: string;
}

/** Messaggio mostrato nella chat, con la traccia delle attivita dell'assistente. */
export interface ChatMessage extends ChatEntry {
  activity?: WorkStep[];
  replyBlocks?: RenderNode[];
  relatedPage?: RelatedPage | null;
  agentName?: string;
  agentRole?: string;
}

export interface RenderNode {
  type: string;
  text?: string | null;
  language?: string | null;
  children?: RenderNode[] | null;
}

export interface NodeDescriptionResponse {
  description: string;
  descriptionBlocks: RenderNode[];
  cached: boolean;
}

export interface NodePosition {
  x: number;
  y: number;
}

export interface NodeConnection {
  otherNodeId: string;
  otherNodeLabel: string;
  relation: string;
  direction: "incoming" | "outgoing";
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
  highlightStyle?: "solid" | "dashed";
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
  parentPageId?: string | null;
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
