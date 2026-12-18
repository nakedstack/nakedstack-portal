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

/** Profilo di una pagina o cartella: sintesi, tag, temi, argomenti, toni, riflessioni e altri tratti utili a JEV. */
export interface ContentProfile {
  summary: string;
  tags: string[];
  themes: string[];
  topics: string[];
  keywords: string[];
  synonyms: string[];
  entities: string[];
  contentTypes: string[];
  tones: string[];
  reflections: string[];
  questions: string[];
  openQuestions: string[];
  prerequisites: string[];
  relatedTopics: string[];
  useCases: string[];
  examples: string[];
  risks: string[];
  nextSteps: string[];
  sources: string[];
  placementHints: string[];
  notBelongsHere: string[];
  audience: string;
  difficulty: string;
  language: string;
  maturity: string;
  keyConcepts: string[];
  glossary: string[];
  commonMisconceptions: string[];
  bestPractices: string[];
  antiPatterns: string[];
  comparisons: string[];
  history: string[];
  standards: string[];
  tools: string[];
  technologies: string[];
  languages: string[];
  frameworks: string[];
  libraries: string[];
  commands: string[];
  formulas: string[];
  codeSnippets: string[];
  dataStructures: string[];
  algorithms: string[];
  patterns: string[];
  architectures: string[];
  security: string[];
  performance: string[];
  testing: string[];
  deployment: string[];
  troubleshooting: string[];
  faq: string[];
  checklists: string[];
  decisionCriteria: string[];
  tradeoffs: string[];
  limitations: string[];
  alternatives: string[];
  dependencies: string[];
  compatibility: string[];
  versions: string[];
  licenses: string[];
  costs: string[];
  complexity: string[];
  learningPath: string[];
  exercises: string[];
  projects: string[];
  references: string[];
  aliases: string[];
  abbreviations: string[];
  acronyms: string[];
  metrics: string[];
  benchmarks: string[];
  counterExamples: string[];
  analogies: string[];
  quotes: string[];
  openProblems: string[];
  researchDirections: string[];
  ethics: string[];
  regulations: string[];
  accessibility: string[];
  scalability: string[];
  reliability: string[];
  observability: string[];
  maintainability: string[];
  usability: string[];
  interoperability: string[];
  portability: string[];
  extensibility: string[];
  modularity: string[];
  reusability: string[];
  testability: string[];
  documentation: string[];
  community: string[];
  ecosystem: string[];
  stability: string[];
  popularity: string[];
  adoption: string[];
  learningCurve: string[];
  signature: string;
}

export interface Page {
  id: string;
  title: string;
  kind: PageKind;
  profile?: ContentProfile | null;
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

/** Stato di un blocco nell'anteprima: invariato, aggiunto, modificato o rimosso dall'AI. */
export type AiPreviewChange = "unchanged" | "added" | "modified" | "removed";

/** Blocco dell'anteprima: contenuto completo e stato rispetto alla pagina attuale. */
export interface AiPreviewBlock {
  id?: string | null;
  type: BlockType;
  content: BlockContent;
  text: string;
  change: AiPreviewChange;
  oldContent?: BlockContent | null;
  oldText?: string | null;
}

/** Anteprima delle modifiche proposte dall'AI: la pagina completa come sara alla fine. */
export interface AiPreview {
  action: "append" | "rewrite" | "generate";
  title?: string | null;
  blocks: AiPreviewBlock[];
}

/** Evento di streaming strutturato dei blocchi generati dall'AI. */
export interface BlockStreamEvent {
  kind: string;
  delta?: string | null;
  title?: string | null;
  pageId?: string | null;
  action?: string | null;
  opIndex: number;
  blockIndex: number;
  opType?: string | null;
  afterId?: string | null;
  blockId?: string | null;
  blockType?: string | null;
  row?: number;
  col?: number;
}

/** Blocco in corso di generazione durante lo streaming strutturato. */
export interface StreamingBlockState {
  opIndex: number;
  blockIndex: number;
  opType: string;
  afterId?: string | null;
  blockId?: string | null;
  type: BlockType;
  text: string;
  table?: string[][];
  done: boolean;
}

/** Anteprima in streaming dei blocchi generati dall'AI. */
export interface StreamingPreviewState {
  pageId: string | null;
  action: string;
  title: string;
  hideTitle?: boolean;
  blocks: StreamingBlockState[];
}

/** Decisione presa da JEV sull'operazione AI da eseguire. */
export interface AiDecision {
  action: "chat" | "append" | "rewrite" | "generate";
  integrationAction?: string | null;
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
  blocks?: Block[] | null;
  isEmpty?: boolean;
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
  contentBlocks: RenderNode[];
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
