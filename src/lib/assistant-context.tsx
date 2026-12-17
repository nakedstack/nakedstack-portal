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
  AgentQuestionOption,
  AiBlockOp,
  AiDecision,
  AiPreview,
  Block,
  ChatMessage,
  PageTreeNode,
  RagMemoryItem,
  WorkStep,
} from "@/types";

interface AppliedBlocks {
  pageId: string;
  blocks: Block[];
  isEmpty: boolean;
  nonce: number;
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
  liveActivity: WorkStep[];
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
  answerQuestion: (option: AgentQuestionOption) => Promise<void>;
  resumeMemory: (item: RagMemoryItem) => Promise<void>;
  applyOps: () => Promise<void>;
  discardOps: () => void;
}

const AssistantContext = createContext<AssistantContextValue | null>(null);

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

  const [isOpen, setIsOpen] = useState(false);
  const [agents, setAgents] = useState<AgentInfo[]>([]);
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [liveActivity, setLiveActivity] = useState<WorkStep[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [agentName, setAgentName] = useState<string | null>(null);
  const [agentRole, setAgentRole] = useState<string | null>(null);
  const [needsTopic, setNeedsTopic] = useState(false);
  const [question, setQuestion] = useState<AgentQuestion | null>(null);
  const [memoryId, setMemoryId] = useState<number | null>(null);
  const [pendingOps, setPendingOps] = useState<AiBlockOp[]>([]);
  const [preview, setPreview] = useState<AiPreview | null>(null);
  const [decision, setDecision] = useState<AiDecision | null>(null);
  const [applied, setApplied] = useState<AppliedBlocks | null>(null);
  const applyNonce = useRef(0);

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

  // Cambiando pagina si azzera la conversazione: ogni pagina ha il suo contesto.
  useEffect(() => {
    setHistory([]);
    setPendingOps([]);
    setPreview(null);
    setDecision(null);
    setApplied(null);
    setNeedsTopic(false);
    setQuestion(null);
    setMemoryId(null);
    setLiveActivity([]);
    setAgentName(null);
    setAgentRole(null);
  }, [pageId]);

  const send = useCallback(
    async (
      message: string,
      options?: { memoryId?: number; answeringQuestion?: boolean },
    ) => {
      const answeringQuestion = options?.answeringQuestion ?? Boolean(question);
      const activeMemoryId = options?.memoryId ?? memoryId;
      setHistory((prev) => [...prev, { role: "user", content: message }]);
      setIsLoading(true);
      setPendingOps([]);
      setPreview(null);
      setDecision(null);
      setNeedsTopic(false);
      setQuestion(null);
      setLiveActivity([]);

      try {
        const res = await api.askAIStream(
          {
            message,
            history: history.map(({ role, content }) => ({ role, content })),
            pageId: pageId ?? undefined,
            answeringQuestion,
            memoryId: activeMemoryId ?? undefined,
          },
          (step) => setLiveActivity((prev) => [...prev, step]),
        );

        if (res.reply || res.activity.length > 0) {
          setHistory((prev) => [
            ...prev,
            {
              role: "assistant",
              content: res.reply,
              activity: res.activity,
              replyBlocks: res.replyBlocks,
              relatedPage: res.relatedPage ?? null,
              agentName: res.agentName,
              agentRole: res.agentRole,
            },
          ]);
        }
        setAgentName(res.agentName);
        setAgentRole(res.agentRole);
        setNeedsTopic(res.needsTopic);
        setQuestion(res.question ?? null);

        if (res.hasBlockChanges) {
          setPendingOps(res.blockOps);
          setPreview(res.preview ?? null);
          setDecision(
            res.decision
              ? {
                  ...res.decision,
                  newPageTitle: res.pageTitle ?? res.decision.newPageTitle,
                }
              : null,
          );
          setIsOpen(false);
        }

        if (res.skill) {
          if (res.skill.tree && res.skill.favorites) {
            applyTree(res.skill.tree, res.skill.favorites);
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
        setHistory((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Errore nel contattare l'AI. Riprova.",
          },
        ]);
      } finally {
        setLiveActivity([]);
        setIsLoading(false);
      }
    },
    [history, pageId, question, memoryId, applyTree, expandPath, navigate],
  );

  const answerQuestion = useCallback(
    async (option: AgentQuestionOption) => {
      await send(option.label);
    },
    [send],
  );

  const resumeMemory = useCallback(
    async (item: RagMemoryItem) => {
      setIsOpen(true);
      setMemoryId(item.id);
      await send(
        `Riprendiamo l'argomento: ${item.title || "contenuto della memoria"}`,
        {
          memoryId: item.id,
          answeringQuestion: false,
        },
      );
    },
    [send],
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
      setIsLoading(false);
    }
  }, [pageId, pendingOps, decision, applyTree, expandPath, navigate]);

  const discardOps = useCallback(() => {
    setPendingOps([]);
    setPreview(null);
    setDecision(null);
  }, []);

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
      liveActivity,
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
      answerQuestion,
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
      liveActivity,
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
      answerQuestion,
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
