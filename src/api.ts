// Client HTTP verso il backend C# (nakedstack-api).
// Nessuna logica: solo chiamate agli endpoint e restituzione dei dati cosi come arrivano.

import type {
  AiPageResponse,
  ApplyAiResponse,
  Block,
  BlockContent,
  BlockDraft,
  BlockType,
  BlocksResponse,
  ChatEntry,
  ChatResponse,
  ConceptMapListResponse,
  ConceptMapView,
  CreateBlockResponse,
  CreatePageResponse,
  DeleteBlockResponse,
  DeletePageResponse,
  NodeChatResponse,
  NodeDescriptionResponse,
  Page,
  PageChatResponse,
  PageTreeResponse,
  PageWithBlocks,
  PermanentDeleteResponse,
  RestorePageResponse,
  ToggleFavoriteResponse,
  UpdateBlockResponse,
  UpdatePageResponse,
} from './types';

const BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:5080').replace(/\/$/, '');

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
    throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) });
const put = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: 'PUT', body: body === undefined ? undefined : JSON.stringify(body) });
const del = <T>(path: string) => request<T>(path, { method: 'DELETE' });

// ---- Pagine ----

export const fetchPageTree = () => request<PageTreeResponse>('/api/pages');
export const fetchPageWithBlocks = (id: string) => request<PageWithBlocks>(`/api/pages/${id}`);
export const fetchAncestors = (id: string) => request<Page[]>(`/api/pages/${id}/ancestors`);
export const fetchDeletedPages = () => request<Page[]>('/api/pages/trash');
export const createPage = (data: { title?: string; parent_id?: string | null; icon?: string | null }) =>
  post<CreatePageResponse>('/api/pages', data);
export const updatePage = (
  id: string,
  data: Partial<Pick<Page, 'title' | 'parent_id' | 'icon' | 'cover' | 'is_favorite'>>,
) => put<UpdatePageResponse>(`/api/pages/${id}`, data);
export const deletePage = (id: string) => del<DeletePageResponse>(`/api/pages/${id}`);
export const toggleFavorite = (id: string) => post<ToggleFavoriteResponse>(`/api/pages/${id}/favorite`);
export const restorePage = (id: string) => post<RestorePageResponse>(`/api/pages/${id}/restore`);
export const permanentDeletePage = (id: string) => del<PermanentDeleteResponse>(`/api/pages/${id}/permanent`);

// ---- Blocchi ----

export const createBlock = (data: {
  page_id: string;
  type: BlockType;
  content?: BlockContent;
  text?: string;
  position?: number;
  after_id?: string;
}) => post<CreateBlockResponse>('/api/blocks', data);
export const updateBlock = (id: string, data: { content?: BlockContent; type?: BlockType; text?: string; expanded?: boolean }) =>
  put<UpdateBlockResponse>(`/api/blocks/${id}`, data);
export const deleteBlock = (id: string) => del<DeleteBlockResponse>(`/api/blocks/${id}`);
export const reorderBlocks = (pageId: string, activeId: string, overId: string) =>
  put<BlocksResponse>('/api/blocks/reorder', { page_id: pageId, active_id: activeId, over_id: overId });
export const insertBlocksBulk = (pageId: string, blocks: BlockDraft[], afterId?: string | null) =>
  post<BlocksResponse>(`/api/blocks/bulk?pageId=${pageId}`, { blocks, after_id: afterId ?? null });
export const replaceBlocks = (pageId: string, blocks: BlockDraft[]) =>
  put<BlocksResponse>(`/api/blocks/replace?pageId=${pageId}`, { blocks });

// ---- AI ----

export const callPageAI = (pageId: string, payload: { message: string; action: string; history: ChatEntry[]; language?: string; detailLevel?: string }) =>
  post<AiPageResponse>(`/api/pages/${pageId}/ai`, payload);
export const applyAiOps = (pageId: string, blockOps: unknown[], decision?: unknown) =>
  post<ApplyAiResponse>(`/api/pages/${pageId}/ai/apply`, { block_ops: blockOps, decision });
export const callInlineAI = (pageId: string, payload: { block_id: string; selected_text: string; action: string; custom_prompt?: string }) =>
  post<{ text: string }>(`/api/pages/${pageId}/ai/inline`, payload);
export const callPageChat = (pageId: string, payload: { message: string; history: ChatEntry[]; language?: string; detailLevel?: string; pageTitle?: string }) =>
  post<PageChatResponse>(`/api/pages/${pageId}/chat`, payload);
export const callChat = (payload: { question: string; history: ChatEntry[]; language?: string; detailLevel?: string; context?: string }) =>
  post<ChatResponse>('/api/chat', payload);

// ---- Mappe concettuali ----

export const fetchConceptMaps = (language = 'it') =>
  request<ConceptMapListResponse>(`/api/concept-map/list?language=${encodeURIComponent(language)}`);
export const deleteConceptMap = (id: number) => del<void>(`/api/concept-map/${id}`);
export const fetchDeletedConceptMaps = (language = 'it') =>
  request<ConceptMapListResponse>(`/api/concept-map/trash?language=${encodeURIComponent(language)}`);
export const restoreConceptMap = (id: number) => post<void>(`/api/concept-map/${id}/restore`);
export const permanentDeleteConceptMap = (id: number) => del<void>(`/api/concept-map/${id}/permanent`);
export const updateConceptMapTopic = (id: number, topic: string) =>
  put<void>(`/api/concept-map/${id}/topic`, { topic });
export const toggleConceptMapFavorite = (id: number) =>
  post<{ is_favorite: boolean }>(`/api/concept-map/${id}/favorite`);
export const generateConceptMap = (payload: { topic: string; topicId?: string | null; language?: string; regenerate?: boolean; layout?: string }) =>
  post<ConceptMapView>('/api/concept-map', payload);
export const fetchConceptMapVersion = (conceptMapId: number, topicId: string, language: string) =>
  request<ConceptMapView>(`/api/concept-map?conceptMapId=${conceptMapId}&topicId=${encodeURIComponent(topicId)}&language=${language}`);
export const saveConceptMapPositions = (conceptMapId: number, nodes: { id: string; x: number; y: number }[]) =>
  put<ConceptMapView>('/api/concept-map/positions', { conceptMapId, nodes });
export const fetchNodeDescription = (payload: { conceptMapId: number; nodeId: string; language?: string; detailLevel?: string; regenerate?: boolean }) =>
  post<NodeDescriptionResponse>('/api/node-description', payload);
export const callNodeChat = (payload: { conceptMapId: number; nodeId: string; message: string; history: ChatEntry[]; language?: string; detailLevel?: string }) =>
  post<NodeChatResponse>('/api/node-chat', payload);

export type { Block };
