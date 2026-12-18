// Stato globale dell'assistente AI: conosce la pagina aperta, invia le richieste
// al backend (che sceglie l'agente con JEV) e gestisce anteprima e applicazione delle modifiche.

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import * as api from "@/api";
import { usePagesStore } from "@/lib/pages-store";
import { useNav } from "@/lib/nav-context";
import type {
  AgentInfo,
  AgentQuestion,
  AiBlockOp,
  AiDecision,
  AiPreview,
  Block,
  BlockStreamEvent,
  BlockType,
  ChatMessage,
  PageTreeNode,
  RagMemoryItem,
  StreamingBlockState,
  StreamingPreviewState,
  WorkStep,
} from "@/types";

interface AppliedBlocks {
  pageId: string;
  blocks: Block[];
  isEmpty: boolean;
  nonce: number;
}

interface ConversationState {
  messages: ChatMessage[];
  memoryId: number | null;
  title: string;
  path: string;
  question: AgentQuestion | null;
  needsTopic: boolean;
}

const CONVERSATIONS_KEY = "nakedstack.ai.conversations";

/** Recupera le conversazioni salvate nel browser. */
function loadConversations(): Record<string, ConversationState> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(CONVERSATIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ConversationState>;
    if (!parsed || typeof parsed !== "object") return {};
    return parsed;
  } catch {
    return {};
  }
}

/** Salva le conversazioni nel browser. */
function saveConversations(conversations: Record<string, ConversationState>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      CONVERSATIONS_KEY,
      JSON.stringify(conversations),
    );
  } catch {
    // Storage non disponibile o pieno: ignora.
  }
}

export interface ConversationTab {
  key: string;
  pageId: string | null;
  title: string;
  path: string;
  active: boolean;
}

interface AssistantContextValue {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  pageId: string | null;
  pageTitle: string | null;
  agents: AgentInfo[];
  history: ChatMessage[];
  tabs: ConversationTab[];
  switchConversation: (tab: ConversationTab) => void;
  liveActivity: WorkStep[];
  streamingReply: string;
  streamingPreview: StreamingPreviewState | null;
  isLoading: boolean;
  agentName: string | null;
  agentRole: string | null;
  needsTopic: boolean;
  question: AgentQuestion | null;
  pendingOps: AiBlockOp[];
  preview: AiPreview | null;
  decision: AiDecision | null;
  applied: AppliedBlocks | null;
  send: (
    message: string,
    options?: { memoryId?: number; answeringQuestion?: boolean },
  ) => Promise<void>;
  answerQuestionSelection: (
    labels: string[],
    otherText?: string,
  ) => Promise<void>;
  resumeMemory: (item: RagMemoryItem) => Promise<void>;
  applyOps: () => Promise<void>;
  discardOps: () => void;
}

const AssistantContext = createContext<AssistantContextValue | null>(null);

const GENERAL_KEY = "__general__";
const PAGE_SKILLS = new Set(["create_page", "update_page", "create_folder"]);
const PENDING_PREVIEW_KEY = "nakedstack.ai.pendingPreview";

interface PendingPreviewSnapshot {
  pageId: string | null;
  pendingOps: AiBlockOp[];
  preview: AiPreview;
  decision: AiDecision | null;
}

/** Recupera l'anteprima in sospeso per la pagina corrente, se presente nella sessione. */
function loadPendingPreview(
  pageId: string | null,
): PendingPreviewSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_PREVIEW_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingPreviewSnapshot;
    if (
      parsed.pageId !== pageId ||
      !parsed.preview ||
      !Array.isArray(parsed.pendingOps)
    ) {
      window.sessionStorage.removeItem(PENDING_PREVIEW_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/** Salva o rimuove l'anteprima in sospeso nella sessione del browser. */
function savePendingPreview(snapshot: PendingPreviewSnapshot | null) {
  if (typeof window === "undefined") return;
  try {
    if (snapshot) {
      window.sessionStorage.setItem(
        PENDING_PREVIEW_KEY,
        JSON.stringify(snapshot),
      );
    } else {
      window.sessionStorage.removeItem(PENDING_PREVIEW_KEY);
    }
  } catch {
    // Storage non disponibile: ignora.
  }
}

/** Intervallo tra una parola e la successiva durante la rivelazione della risposta. */
const REVEAL_INTERVAL_MS = 20;
/** Intervallo accelerato usato per svuotare il buffer quando lo stream e terminato. */
const REVEAL_DRAIN_MS = 5;

function conversationKey(pageId: string | null): string {
  return pageId ?? GENERAL_KEY;
}

function withPageId(
  prev: StreamingPreviewState,
  event: BlockStreamEvent,
): StreamingPreviewState {
  return event.pageId && event.pageId !== prev.pageId
    ? { ...prev, pageId: event.pageId }
    : prev;
}

/** Aggiorna l'anteprima in streaming dei blocchi in base a un evento del backend. */
function applyBlockStreamEvent(
  prev: StreamingPreviewState | null,
  event: BlockStreamEvent,
): StreamingPreviewState | null {
  switch (event.kind) {
    case "start":
      return {
        pageId: event.pageId ?? null,
        action: event.action ?? "append",
        title: "",
        blocks: [],
      };
    case "page_created":
      return {
        pageId: event.pageId ?? prev?.pageId ?? null,
        action: event.action ?? prev?.action ?? "generate",
        title: event.title ?? prev?.title ?? "",
        hideTitle: true,
        blocks: prev?.blocks ?? [],
      };
    case "page_title":
      if (!prev) return prev;
      return { ...prev, title: prev.title + (event.delta ?? "") };
    case "op_info": {
      if (!prev) return prev;
      const base = withPageId(prev, event);
      return {
        ...base,
        blocks: base.blocks.map((block) =>
          block.opIndex === event.opIndex
            ? {
                ...block,
                opType: event.opType ?? block.opType,
                afterId: event.afterId ?? block.afterId,
                blockId: event.blockId ?? block.blockId,
              }
            : block,
        ),
      };
    }
    case "block_start": {
      if (!prev) return prev;
      const base = withPageId(prev, event);
      const index = base.blocks.findIndex(
        (block) =>
          block.opIndex === event.opIndex &&
          block.blockIndex === event.blockIndex,
      );
      const next: StreamingBlockState = {
        opIndex: event.opIndex,
        blockIndex: event.blockIndex,
        opType: event.opType ?? "append",
        afterId: event.afterId ?? null,
        blockId: event.blockId ?? null,
        type: (event.blockType || "paragraph") as BlockType,
        text: "",
        done: false,
      };
      if (index >= 0) {
        const blocks = [...base.blocks];
        blocks[index] = { ...blocks[index], ...next, text: blocks[index].text };
        return { ...base, blocks };
      }
      return { ...base, blocks: [...base.blocks, next] };
    }
    case "block_delta": {
      if (!prev) return prev;
      const base = withPageId(prev, event);
      const index = base.blocks.findIndex(
        (block) =>
          block.opIndex === event.opIndex &&
          block.blockIndex === event.blockIndex,
      );
      if (index < 0) {
        const block: StreamingBlockState = {
          opIndex: event.opIndex,
          blockIndex: event.blockIndex,
          opType: "append",
          type: "paragraph",
          text: event.delta ?? "",
          done: false,
        };
        return { ...base, blocks: [...base.blocks, block] };
      }
      const blocks = [...base.blocks];
      blocks[index] = {
        ...blocks[index],
        text: blocks[index].text + (event.delta ?? ""),
      };
      return { ...base, blocks };
    }
    case "table_delta": {
      if (!prev) return prev;
      const base = withPageId(prev, event);
      const index = base.blocks.findIndex(
        (block) =>
          block.opIndex === event.opIndex &&
          block.blockIndex === event.blockIndex,
      );
      if (index < 0) return base;
      const blocks = [...base.blocks];
      const block = blocks[index];
      const table = block.table ? block.table.map((row) => [...row]) : [];
      const row = event.row ?? 0;
      const col = event.col ?? 0;
      while (table.length <= row) table.push([]);
      while (table[row].length <= col) table[row].push("");
      table[row][col] += event.delta ?? "";
      blocks[index] = { ...block, table };
      return { ...base, blocks };
    }
    case "block_end": {
      if (!prev) return prev;
      const base = withPageId(prev, event);
      return {
        ...base,
        blocks: base.blocks.map((block) =>
          block.opIndex === event.opIndex &&
          block.blockIndex === event.blockIndex
            ? { ...block, done: true }
            : block,
        ),
      };
    }
    default:
      return prev;
  }
}

/** Ricava l'id della pagina aperta dalla rotta corrente (pagina o mappa collegata a una pagina). */
function resolvePageId(pathname: string): string | null {
  const match = pathname.match(/^\/(?:pages|maps)\/([^/]+)$/);
  return match ? match[1] : null;
}

function findPageTitle(nodes: PageTreeNode[], id: string): string | null {
  for (const node of nodes) {
    if (node.id === id) return node.title;
    const found = findPageTitle(node.children, id);
    if (found) return found;
  }
  return null;
}

function findParentId(
  nodes: PageTreeNode[],
  targetId: string,
  parentId: string | null = null,
): string | null {
  for (const node of nodes) {
    if (node.id === targetId) return parentId;
    const found = findParentId(node.children, targetId, node.id);
    if (found) return found;
  }
  return null;
}

export function AssistantProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { tree, favorites, applyTree } = usePagesStore();
  const { expandPath } = useNav();

  const pageId = useMemo(
    () => resolvePageId(location.pathname),
    [location.pathname],
  );
  const pageTitle = useMemo(() => {
    if (!pageId) return null;
    return findPageTitle(tree, pageId) ?? findPageTitle(favorites, pageId);
  }, [pageId, tree, favorites]);
  const routeTitle =
    pageTitle ?? (location.state as { topic?: string } | null)?.topic ?? null;

  const initialPendingRef = useRef<PendingPreviewSnapshot | null | undefined>(
    undefined,
  );
  if (initialPendingRef.current === undefined) {
    initialPendingRef.current = location.pathname.startsWith("/pages/")
      ? loadPendingPreview(pageId)
      : null;
  }
  const initialPending = initialPendingRef.current;

  const [isOpen, setIsOpen] = useState(false);
  const [agents, setAgents] = useState<AgentInfo[]>([]);
  const [conversations, setConversations] =
    useState<Record<string, ConversationState>>(loadConversations);
  const [liveActivity, setLiveActivity] = useState<WorkStep[]>([]);
  const [streamingReply, setStreamingReply] = useState("");
  const [streamingPreview, setStreamingPreview] =
    useState<StreamingPreviewState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [pendingOps, setPendingOps] = useState<AiBlockOp[]>(
    initialPending?.pendingOps ?? [],
  );
  const [preview, setPreview] = useState<AiPreview | null>(
    initialPending?.preview ?? null,
  );
  const [decision, setDecision] = useState<AiDecision | null>(
    initialPending?.decision ?? null,
  );
  const [applied, setApplied] = useState<AppliedBlocks | null>(null);
  const applyNonce = useRef(0);
  const requestIdRef = useRef(0);
  const lastPageIdRef = useRef(pageId);
  const keepRequestOnPageChangeRef = useRef(false);
  const pendingReplyRef = useRef("");
  const revealTimerRef = useRef<number | null>(null);
  const revealSpeedRef = useRef(REVEAL_INTERVAL_MS);
  const revealWaitersRef = useRef<Array<() => void>>([]);

  const currentKey = conversationKey(pageId);
  const currentConversation = conversations[currentKey];
  const history = currentConversation?.messages ?? [];
  const memoryId = currentConversation?.memoryId ?? null;
  const question = currentConversation?.question ?? null;
  const needsTopic = currentConversation?.needsTopic ?? false;
  const lastAssistant = [...history]
    .reverse()
    .find((message) => message.role === "assistant" && message.agentName);
  const agentName = lastAssistant?.agentName ?? null;
  const agentRole = lastAssistant?.agentRole ?? null;

  const updateConversation = useCallback(
    (key: string, updater: (prev: ConversationState) => ConversationState) => {
      setConversations((prev) => {
        const existing = prev[key] ?? {
          messages: [],
          memoryId: null,
          title: "",
          path: "",
          question: null,
          needsTopic: false,
        };
        return { ...prev, [key]: updater(existing) };
      });
    },
    [],
  );

  // Rivelazione progressiva della risposta: i token in arrivo vengono accodati
  // e mostrati una parola alla volta, come in una chat in streaming.
  const stopReveal = useCallback(() => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    pendingReplyRef.current = "";
    revealSpeedRef.current = REVEAL_INTERVAL_MS;
    const waiters = revealWaitersRef.current;
    revealWaitersRef.current = [];
    waiters.forEach((resolve) => resolve());
  }, []);

  const pumpReveal = useCallback(() => {
    if (revealTimerRef.current !== null) return;
    const tick = () => {
      const pending = pendingReplyRef.current;
      if (!pending) {
        revealTimerRef.current = null;
        const waiters = revealWaitersRef.current;
        revealWaitersRef.current = [];
        waiters.forEach((resolve) => resolve());
        return;
      }
      const match = pending.match(/^\s*\S+\s*/);
      const word = match ? match[0] : pending;
      pendingReplyRef.current = pending.slice(word.length);
      setStreamingReply((prev) => prev + word);
      revealTimerRef.current = window.setTimeout(tick, revealSpeedRef.current);
    };
    revealTimerRef.current = window.setTimeout(tick, revealSpeedRef.current);
  }, []);

  const waitForRevealDrain = useCallback(() => {
    if (!pendingReplyRef.current) return Promise.resolve();
    revealSpeedRef.current = REVEAL_DRAIN_MS;
    pumpReveal();
    return new Promise<void>((resolve) => {
      revealWaitersRef.current.push(resolve);
    });
  }, [pumpReveal]);

  // Persiste le conversazioni nella sessione del browser per sopravvivere al reload.
  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  // Catalogo del personale della biblioteca (agenti e skill).
  useEffect(() => {
    api
      .fetchAgents()
      .then((res) => setAgents(res.agents))
      .catch(() => setAgents([]));
  }, []);

  // Apre il pannello se la navigazione lo richiede (es. location.state.openAi).
  useEffect(() => {
    if ((location.state as { openAi?: boolean } | null)?.openAi)
      setIsOpen(true);
  }, [location.key, location.state]);

  // Cambiando pagina si azzerano solo gli stati transitori: le conversazioni restano
  // disponibili nelle schede e le risposte in volo vengono salvate nella conversazione di origine.
  useEffect(() => {
    if (keepRequestOnPageChangeRef.current) {
      keepRequestOnPageChangeRef.current = false;
      lastPageIdRef.current = pageId;
      return;
    }
    requestIdRef.current += 1;
    stopReveal();
    if (lastPageIdRef.current === pageId) return;
    lastPageIdRef.current = pageId;
    setPendingOps([]);
    setPreview(null);
    setDecision(null);
    setApplied(null);
    setLiveActivity([]);
    setStreamingReply("");
    setStreamingPreview(null);
    setIsLoading(false);
    savePendingPreview(null);
  }, [pageId, stopReveal]);

  const send = useCallback(
    async (
      message: string,
      options?: { memoryId?: number; answeringQuestion?: boolean },
    ) => {
      const requestId = ++requestIdRef.current;
      const key = currentKey;
      const requestHistory = history;
      const answeringQuestion = options?.answeringQuestion ?? Boolean(question);
      const activeMemoryId = options?.memoryId ?? memoryId;

      updateConversation(key, (prev) => ({
        ...prev,
        title:
          prev.title ||
          (key === GENERAL_KEY ? "Generale" : routeTitle || "Pagina"),
        path: prev.path || location.pathname,
        question: null,
        needsTopic: false,
        messages: [...prev.messages, { role: "user", content: message }],
      }));

      stopReveal();
      setIsLoading(true);
      setPendingOps([]);
      setPreview(null);
      setDecision(null);
      setLiveActivity([]);
      setStreamingReply("");
      setStreamingPreview(null);
      savePendingPreview(null);

      try {
        const res = await api.askAIStream(
          {
            message,
            history: requestHistory.map(({ role, content }) => ({
              role,
              content,
            })),
            pageId: pageId ?? undefined,
            answeringQuestion,
            memoryId: activeMemoryId ?? undefined,
          },
          (step) => {
            if (requestId === requestIdRef.current) {
              setLiveActivity((prev) => [...prev, step]);
            }
          },
          (delta) => {
            if (requestId === requestIdRef.current) {
              pendingReplyRef.current += delta;
              pumpReveal();
            }
          },
          (event) => {
            if (requestId === requestIdRef.current) {
              if (
                event.kind === "start" &&
                event.action &&
                event.action !== "chat" &&
                event.pageId &&
                event.pageId === pageId
              ) {
                setIsOpen(false);
              }
              if (event.kind === "page_created" && event.pageId) {
                keepRequestOnPageChangeRef.current = true;
                setIsOpen(false);
                navigate(`/pages/${event.pageId}`);
              }
              setStreamingPreview((prev) => applyBlockStreamEvent(prev, event));
            }
          },
        );

        const isCurrent = requestId === requestIdRef.current;
        if (isCurrent) {
          await waitForRevealDrain();
          if (requestId === requestIdRef.current) {
            stopReveal();
            setStreamingReply("");
          }
        }

        if (res.reply || res.activity.length > 0) {
          updateConversation(key, (prev) => ({
            ...prev,
            messages: [
              ...prev.messages,
              {
                role: "assistant",
                content: res.reply,
                activity: res.activity,
                replyBlocks: res.replyBlocks,
                relatedPage: res.relatedPage ?? null,
                agentName: res.agentName,
                agentRole: res.agentRole,
              },
            ],
          }));
        }

        updateConversation(key, (prev) => ({
          ...prev,
          question: res.question ?? null,
          needsTopic: res.needsTopic,
        }));

        if (res.skill) {
          if (res.skill.tree && res.skill.favorites) {
            applyTree(res.skill.tree, res.skill.favorites);
          }
          if (res.skill.pageId && activeMemoryId != null) {
            const skillPageId = res.skill.pageId;
            const newKey = conversationKey(skillPageId);
            setConversations((prev) => {
              const existing = prev[newKey] ?? {
                messages: [],
                memoryId: null,
                title: "",
                path: "",
                question: null,
                needsTopic: false,
              };
              return {
                ...prev,
                [newKey]: {
                  ...existing,
                  memoryId: activeMemoryId,
                  title: existing.title || res.skill?.pageTitle || "Pagina",
                  path: existing.path || `/pages/${skillPageId}`,
                },
              };
            });
          }
          if (res.skill.pageId && PAGE_SKILLS.has(res.skill.skillId)) {
            const skillPageId = res.skill.pageId;
            const skillTitle = res.skill.pageTitle;
            const targetKey = conversationKey(skillPageId);
            if (targetKey !== key) {
              setConversations((prev) => {
                const source = prev[key];
                if (!source) return prev;
                const target = prev[targetKey];
                const next = { ...prev };
                delete next[key];
                next[targetKey] = {
                  messages: [...(target?.messages ?? []), ...source.messages],
                  memoryId: source.memoryId ?? target?.memoryId ?? null,
                  title:
                    target?.title || skillTitle || source.title || "Pagina",
                  path: `/pages/${skillPageId}`,
                  question: source.question ?? target?.question ?? null,
                  needsTopic: source.needsTopic,
                };
                return next;
              });
            }
          }
        }

        if (!isCurrent) return;

        if (res.hasBlockChanges) {
          const nextDecision = res.decision
            ? {
                ...res.decision,
                newPageTitle: res.pageTitle ?? res.decision.newPageTitle,
              }
            : null;
          setPendingOps(res.blockOps);
          setPreview(res.preview ?? null);
          setDecision(nextDecision);
          if (
            res.preview &&
            pageId &&
            location.pathname.startsWith("/pages/")
          ) {
            savePendingPreview({
              pageId,
              pendingOps: res.blockOps,
              preview: res.preview,
              decision: nextDecision,
            });
          }
          setIsOpen(false);
        }
        setStreamingPreview(null);

        if (res.skill) {
          if (
            res.skill.pageId &&
            (res.skill.skillId === "create_page" ||
              res.skill.skillId === "update_page")
          ) {
            setApplied({
              pageId: res.skill.pageId,
              blocks: res.skill.blocks ?? [],
              isEmpty:
                res.skill.isEmpty ?? (res.skill.blocks?.length ?? 0) === 0,
              nonce: ++applyNonce.current,
            });
          }
          if (res.skill.pageId) {
            const parent = res.skill.tree
              ? findParentId(res.skill.tree, res.skill.pageId)
              : null;
            if (parent) expandPath([parent]);
            setIsOpen(false);
            navigate(`/pages/${res.skill.pageId}`);
          } else if (res.skill.graphTopicId) {
            setIsOpen(false);
            navigate(`/maps/${res.skill.graphTopicId}`, {
              state: { topic: res.skill.graphTitle ?? "" },
            });
          }
        }
      } catch {
        updateConversation(key, (prev) => ({
          ...prev,
          messages: [
            ...prev.messages,
            {
              role: "assistant",
              content: "Errore nel contattare l'AI. Riprova.",
            },
          ],
        }));
      } finally {
        if (requestId === requestIdRef.current) {
          stopReveal();
          setLiveActivity([]);
          setStreamingReply("");
          setStreamingPreview(null);
          setIsLoading(false);
        }
      }
    },
    [
      currentKey,
      history,
      pageId,
      routeTitle,
      location.pathname,
      question,
      memoryId,
      applyTree,
      expandPath,
      navigate,
      updateConversation,
      stopReveal,
      pumpReveal,
      waitForRevealDrain,
    ],
  );

  const answerQuestionSelection = useCallback(
    async (labels: string[], otherText?: string) => {
      const trimmedOther = otherText?.trim();
      let message: string;
      if (labels.length === 1 && !trimmedOther) {
        message = labels[0];
      } else {
        const parts: string[] = [];
        if (labels.length > 0) {
          parts.push(
            `Scelte:\n${labels.map((label) => `- ${label}`).join("\n")}`,
          );
        }
        if (trimmedOther) {
          parts.push(`Altro: ${trimmedOther}`);
        }
        message = parts.join("\n");
      }
      if (!message) return;
      await send(message, { answeringQuestion: true });
    },
    [send],
  );

  const resumeMemory = useCallback(
    async (item: RagMemoryItem) => {
      setIsOpen(true);
      updateConversation(currentKey, (prev) => ({
        ...prev,
        memoryId: item.id,
        title:
          prev.title ||
          (currentKey === GENERAL_KEY ? "Generale" : routeTitle || "Pagina"),
        path: prev.path || location.pathname,
      }));
      await send(
        `Riprendiamo l'argomento: ${item.title || "contenuto della memoria"}`,
        {
          memoryId: item.id,
          answeringQuestion: false,
        },
      );
    },
    [currentKey, routeTitle, location.pathname, send, updateConversation],
  );

  const applyOps = useCallback(async () => {
    if (!pageId || pendingOps.length === 0) return;
    setIsLoading(true);
    try {
      const res = await api.applyAiOps(pageId, pendingOps, decision);
      if (res.pageCreated && res.tree && res.favorites) {
        applyTree(res.tree, res.favorites);
        const parent = findParentId(res.tree, res.pageId);
        if (parent) expandPath([parent]);
        navigate(`/pages/${res.pageId}`);
      } else {
        setApplied({
          pageId: res.pageId,
          blocks: res.blocks,
          isEmpty: res.isEmpty,
          nonce: ++applyNonce.current,
        });
      }
    } catch (err) {
      console.error("[assistant] applyOps failed", err);
    } finally {
      setPendingOps([]);
      setPreview(null);
      setDecision(null);
      savePendingPreview(null);
      setIsLoading(false);
    }
  }, [pageId, pendingOps, decision, applyTree, expandPath, navigate]);

  const discardOps = useCallback(() => {
    setPendingOps([]);
    setPreview(null);
    setDecision(null);
    savePendingPreview(null);
  }, []);

  const tabs = useMemo<ConversationTab[]>(() => {
    const result: ConversationTab[] = [];
    for (const [key, conv] of Object.entries(conversations)) {
      if (conv.messages.length === 0) continue;
      const tabPageId = key === GENERAL_KEY ? null : key;
      const title = tabPageId
        ? (findPageTitle(tree, tabPageId) ??
            findPageTitle(favorites, tabPageId) ??
            conv.title) ||
          "Pagina"
        : conv.title || "Generale";
      result.push({
        key,
        pageId: tabPageId,
        title,
        path: conv.path || (tabPageId ? `/pages/${tabPageId}` : "/pages"),
        active: key === currentKey,
      });
    }
    return result;
  }, [conversations, currentKey, tree, favorites]);

  const switchConversation = useCallback(
    (tab: ConversationTab) => {
      if (tab.path === location.pathname) return;
      navigate(tab.path);
    },
    [location.pathname, navigate],
  );

  const value = useMemo<AssistantContextValue>(
    () => ({
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      toggle: () => setIsOpen((v) => !v),
      pageId,
      pageTitle,
      agents,
      history,
      tabs,
      switchConversation,
      liveActivity,
      streamingReply,
      streamingPreview,
      isLoading,
      agentName,
      agentRole,
      needsTopic,
      question,
      pendingOps,
      preview,
      decision,
      applied,
      send,
      answerQuestionSelection,
      resumeMemory,
      applyOps,
      discardOps,
    }),
    [
      isOpen,
      pageId,
      pageTitle,
      agents,
      history,
      tabs,
      switchConversation,
      liveActivity,
      streamingReply,
      streamingPreview,
      isLoading,
      agentName,
      agentRole,
      needsTopic,
      question,
      pendingOps,
      preview,
      decision,
      applied,
      send,
      answerQuestionSelection,
      resumeMemory,
      applyOps,
      discardOps,
    ],
  );

  return (
    <AssistantContext.Provider value={value}>
      {children}
    </AssistantContext.Provider>
  );
}

export function useAssistant(): AssistantContextValue {
  const ctx = useContext(AssistantContext);
  if (!ctx)
    throw new Error("useAssistant must be used within AssistantProvider");
  return ctx;
}
