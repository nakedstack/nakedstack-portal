// Client HTTP verso il backend C# (nakedstack-api).
// Nessuna logica: solo chiamate agli endpoint e restituzione dei dati cosi come arrivano.

import type {
  AgentsResponse,
  AiBlockOp,
  AiDecision,
  ApplyAiResponse,
  AskResponse,
  Block,
  BlockContent,
  BlockDraft,
  BlockStreamEvent,
  BlockType,
  BlocksResponse,
  ChatEntry,
  ConceptMapListResponse,
  ConceptMapView,
  CreateBlockResponse,
  CreatePageResponse,
  DeleteBlockResponse,
  DeletePageResponse,
  ContentProfile,
  NodeDescriptionResponse,
  Page,
  PageKind,
  PageTreeResponse,
  PageWithBlocks,
  PermanentDeleteResponse,
  RagCleanupResponse,
  RagMemoryListResponse,
  RestorePageResponse,
  ToggleFavoriteResponse,
  UpdateBlockResponse,
  UpdatePageResponse,
  WorkStep,
} from "./types";

const BASE_URL = (
  import.meta.env.VITE_API_URL ?? "http://localhost:5080"
).replace(/\/$/, "");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    const body = await res
      .json()
      .catch(() => ({ error: `HTTP ${res.status}` }));
    throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

const post = <T>(path: string, body?: unknown) =>
  request<T>(path, {
    method: "POST",
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const put = <T>(path: string, body?: unknown) =>
  request<T>(path, {
    method: "PUT",
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const del = <T>(path: string) => request<T>(path, { method: "DELETE" });

// ---- Pagine ----

export const fetchPageTree = () => request<PageTreeResponse>("/api/pages");
export const fetchPageWithBlocks = (id: string) =>
  request<PageWithBlocks>(`/api/pages/${id}`);
export const fetchAncestors = (id: string) =>
  request<Page[]>(`/api/pages/${id}/ancestors`);
export const fetchContentProfile = (id: string) =>
  request<ContentProfile>(`/api/pages/${id}/profile`);
export const fetchDeletedPages = () => request<Page[]>("/api/pages/trash");
export const createPage = (data: {
  title?: string;
  parent_id?: string | null;
  icon?: string | null;
  kind?: PageKind;
}) => post<CreatePageResponse>("/api/pages", data);
export const updatePage = (
  id: string,
  data: Partial<
    Pick<Page, "title" | "parent_id" | "icon" | "cover" | "is_favorite">
  >,
) => put<UpdatePageResponse>(`/api/pages/${id}`, data);
export const deletePage = (id: string) =>
  del<DeletePageResponse>(`/api/pages/${id}`);
export const toggleFavorite = (id: string) =>
  post<ToggleFavoriteResponse>(`/api/pages/${id}/favorite`);
export const restorePage = (id: string) =>
  post<RestorePageResponse>(`/api/pages/${id}/restore`);
export const permanentDeletePage = (id: string) =>
  del<PermanentDeleteResponse>(`/api/pages/${id}/permanent`);

// ---- Blocchi ----

export const createBlock = (data: {
  page_id: string;
  type: BlockType;
  content?: BlockContent;
  text?: string;
  position?: number;
  after_id?: string;
}) => post<CreateBlockResponse>("/api/blocks", data);
export const updateBlock = (
  id: string,
  data: {
    content?: BlockContent;
    type?: BlockType;
    text?: string;
    expanded?: boolean;
  },
) => put<UpdateBlockResponse>(`/api/blocks/${id}`, data);
export const deleteBlock = (id: string) =>
  del<DeleteBlockResponse>(`/api/blocks/${id}`);
export const reorderBlocks = (
  pageId: string,
  activeId: string,
  overId: string,
) =>
  put<BlocksResponse>("/api/blocks/reorder", {
    page_id: pageId,
    active_id: activeId,
    over_id: overId,
  });
export const insertBlocksBulk = (
  pageId: string,
  blocks: BlockDraft[],
  afterId?: string | null,
) =>
  post<BlocksResponse>(`/api/blocks/bulk?pageId=${pageId}`, {
    blocks,
    after_id: afterId ?? null,
  });
export const replaceBlocks = (pageId: string, blocks: BlockDraft[]) =>
  put<BlocksResponse>(`/api/blocks/replace?pageId=${pageId}`, { blocks });

// ---- Agenti e AI ----

export const fetchAgents = () => request<AgentsResponse>("/api/agents");

/** Legge uno stream SSE e invoca il callback per ogni evento completo. */
async function consumeSse(
  res: Response,
  onEvent: (event: string, data: unknown) => void,
): Promise<void> {
  if (!res.body) throw new Error("Stream non disponibile");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let separator = buffer.indexOf("\n\n");
    while (separator !== -1) {
      const chunk = buffer.slice(0, separator);
      buffer = buffer.slice(separator + 2);
      separator = buffer.indexOf("\n\n");

      let event = "message";
      let data = "";
      for (const line of chunk.split("\n")) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) data += line.slice(5).trim();
      }
      if (!data) continue;
      onEvent(event, JSON.parse(data));
    }
  }
}

/** Richiesta all'assistente con streaming delle attivita (JEV, agenti, skill) in tempo reale. */
export async function askAIStream(
  payload: {
    message: string;
    history: ChatEntry[];
    pageId?: string;
    language?: string;
    detailLevel?: string;
    answeringQuestion?: boolean;
    memoryId?: number;
  },
  onStep: (step: WorkStep) => void,
  onToken?: (delta: string) => void,
  onBlock?: (event: BlockStreamEvent) => void,
): Promise<AskResponse> {
  const res = await fetch(`${BASE_URL}/api/ai/ask/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res
      .json()
      .catch(() => ({ error: `HTTP ${res.status}` }));
    throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
  }

  let result: AskResponse | null = null;
  await consumeSse(res, (event, data) => {
    if (event === "step") onStep(data as WorkStep);
    else if (event === "token")
      onToken?.((data as { delta?: string }).delta ?? "");
    else if (event === "block") onBlock?.(data as BlockStreamEvent);
    else if (event === "result") result = data as AskResponse;
    else if (event === "error") {
      throw new Error((data as { error?: string }).error ?? "Errore AI");
    }
  });

  if (!result) throw new Error("Risposta AI mancante");
  return result;
}
export const applyAiOps = (
  pageId: string,
  blockOps: AiBlockOp[],
  decision?: AiDecision | null,
) =>
  post<ApplyAiResponse>(`/api/pages/${pageId}/ai/apply`, {
    block_ops: blockOps,
    decision,
  });
/** Rielaborazione inline in streaming: notifica i frammenti di testo e restituisce il testo finale. */
export async function callInlineAIStream(
  pageId: string,
  payload: {
    block_id: string;
    selected_text: string;
    action: string;
    custom_prompt?: string;
  },
  onDelta: (delta: string) => void,
): Promise<{ text: string }> {
  const res = await fetch(`${BASE_URL}/api/pages/${pageId}/ai/inline/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res
      .json()
      .catch(() => ({ error: `HTTP ${res.status}` }));
    throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
  }

  let result: { text: string } | null = null;
  await consumeSse(res, (event, data) => {
    if (event === "token") onDelta((data as { delta?: string }).delta ?? "");
    else if (event === "result") result = data as { text: string };
    else if (event === "error") {
      throw new Error((data as { error?: string }).error ?? "Errore AI");
    }
  });

  if (!result) throw new Error("Risposta AI mancante");
  return result;
}

// ---- Mappe concettuali ----

export const fetchConceptMaps = (language = "it") =>
  request<ConceptMapListResponse>(
    `/api/concept-map/list?language=${encodeURIComponent(language)}`,
  );
export const deleteConceptMap = (id: number) =>
  del<void>(`/api/concept-map/${id}`);
export const fetchDeletedConceptMaps = (language = "it") =>
  request<ConceptMapListResponse>(
    `/api/concept-map/trash?language=${encodeURIComponent(language)}`,
  );
export const restoreConceptMap = (id: number) =>
  post<void>(`/api/concept-map/${id}/restore`);
export const permanentDeleteConceptMap = (id: number) =>
  del<void>(`/api/concept-map/${id}/permanent`);
export const updateConceptMapTopic = (id: number, topic: string) =>
  put<void>(`/api/concept-map/${id}/topic`, { topic });
export const toggleConceptMapFavorite = (id: number) =>
  post<{ is_favorite: boolean }>(`/api/concept-map/${id}/favorite`);
export const generateConceptMap = (payload: {
  topic: string;
  topicId?: string | null;
  language?: string;
  regenerate?: boolean;
  layout?: string;
}) => post<ConceptMapView>("/api/concept-map", payload);
export const fetchConceptMapVersion = (
  conceptMapId: number,
  topicId: string,
  language: string,
) =>
  request<ConceptMapView>(
    `/api/concept-map?conceptMapId=${conceptMapId}&topicId=${encodeURIComponent(topicId)}&language=${language}`,
  );
export const saveConceptMapPositions = (
  conceptMapId: number,
  nodes: { id: string; x: number; y: number }[],
) => put<ConceptMapView>("/api/concept-map/positions", { conceptMapId, nodes });
export const fetchNodeDescription = (payload: {
  conceptMapId: number;
  nodeId: string;
  language?: string;
  detailLevel?: string;
  regenerate?: boolean;
}) => post<NodeDescriptionResponse>("/api/node-description", payload);

// ---- Memoria vettoriale ----

export const fetchRagMemory = (sourceType?: string) =>
  request<RagMemoryListResponse>(
    `/api/rag/memory${sourceType ? `?sourceType=${encodeURIComponent(sourceType)}` : ""}`,
  );
export const deleteRagMemoryItem = (id: number) =>
  del<void>(`/api/rag/memory/${id}`);
export const cleanupRagMemory = () =>
  post<RagCleanupResponse>("/api/rag/memory/cleanup");

export type { Block };
