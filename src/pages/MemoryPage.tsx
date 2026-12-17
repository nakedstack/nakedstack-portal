import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Broom, ChatText, Trash } from "@phosphor-icons/react";
import * as api from "@/api";
import { useAssistant } from "@/lib/assistant-context";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Button, Chip, IconButton, PageLayout } from "@/components/ui";
import type { RagMemoryItem } from "@/types";

const FILTERS: { id: string; label: string }[] = [
  { id: "", label: "Tutti" },
  { id: "page", label: "Pagine" },
  { id: "chat", label: "Chat" },
  { id: "memory", label: "Memoria" },
  { id: "node", label: "Nodi" },
];

const SOURCE_LABEL: Record<string, string> = {
  page: "Pagina",
  chat: "Chat",
  memory: "Memoria",
  node: "Nodo",
};

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function MemoryPage() {
  const navigate = useNavigate();
  const { resumeMemory } = useAssistant();
  const [items, setItems] = useState<RagMemoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [cleaning, setCleaning] = useState(false);
  const [confirmCleanup, setConfirmCleanup] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<RagMemoryItem | null>(
    null,
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.fetchRagMemory(filter || undefined);
      setItems(res.items);
      setTotal(res.total);
    } catch {
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleDelete(item: RagMemoryItem) {
    setConfirmDelete(null);
    setBusyId(item.id);
    try {
      await api.deleteRagMemoryItem(item.id);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      setTotal((prev) => Math.max(0, prev - 1));
    } finally {
      setBusyId(null);
    }
  }

  async function handleCleanup() {
    setConfirmCleanup(false);
    setCleaning(true);
    try {
      await api.cleanupRagMemory();
      await load();
    } finally {
      setCleaning(false);
    }
  }

  return (
    <PageLayout>
      <ConfirmModal
        open={confirmCleanup}
        title="Pulire i contenuti orfani?"
        message="Verranno rimossi dalla memoria i contenuti di pagine o mappe eliminate o non piu esistenti."
        confirmLabel="Pulisci"
        cancelLabel="Annulla"
        variant="danger"
        onConfirm={() => void handleCleanup()}
        onCancel={() => setConfirmCleanup(false)}
      />
      <ConfirmModal
        open={confirmDelete !== null}
        title="Eliminare dalla memoria?"
        message="Il contenuto non verra piu usato dall'AI nelle risposte."
        confirmLabel="Elimina"
        cancelLabel="Annulla"
        variant="danger"
        onConfirm={() => {
          if (confirmDelete) void handleDelete(confirmDelete);
        }}
        onCancel={() => setConfirmDelete(null)}
      />

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="mb-1 text-[1.9rem] font-bold tracking-[-0.02em] text-ink">
            Memoria
          </h1>
          <p className="m-0 max-w-[52ch] text-[0.9rem] text-muted">
            Contenuti indicizzati usati dall'AI: pagine, risposte chat,
            informazioni e descrizioni dei nodi.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            icon={<Broom size={14} />}
            disabled={cleaning}
            onClick={() => setConfirmCleanup(true)}
          >
            Pulisci orfani
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowLeft size={14} />}
            onClick={() => navigate("/pages")}
          >
            Torna alle pagine
          </Button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <Chip
            key={f.id}
            variant={filter === f.id ? "active" : "default"}
            size="sm"
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </Chip>
        ))}
        <span className="ml-auto text-[0.8rem] text-faint">
          {total} contenuti
        </span>
      </div>

      {loading ? (
        <div className="py-12 text-center text-[0.9rem] text-muted">
          Caricamento…
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <h2 className="mb-1 text-[1rem] font-semibold text-ink">
            La memoria e vuota
          </h2>
          <p className="mb-5 max-w-[42ch] text-[0.9rem] text-muted">
            Quando l'AI indicizza pagine, risposte o informazioni, le trovi qui.
          </p>
        </div>
      ) : (
        <ul className="m-0 flex flex-col gap-2 pl-0">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-3 rounded-md border border-line-soft px-3 py-2"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[0.72rem] text-faint">
                    {SOURCE_LABEL[item.sourceType] ?? item.sourceType}
                  </span>
                  <span className="truncate text-[0.9rem] font-medium text-ink">
                    {item.title || "Senza titolo"}
                  </span>
                  {item.pageDeleted && (
                    <span className="text-[0.72rem] text-orange">
                      pagina eliminata
                    </span>
                  )}
                </div>
                <p className="m-0 line-clamp-2 text-[0.82rem] leading-relaxed text-muted">
                  {item.content}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-[0.72rem] text-faint">
                  {item.pageTitle && <span>Pagina: {item.pageTitle}</span>}
                  <span>{formatDate(item.updatedAt)}</span>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<ChatText size={14} />}
                  disabled={busyId === item.id}
                  onClick={() => void resumeMemory(item)}
                >
                  Riprendi
                </Button>
                <IconButton
                  label="Elimina dalla memoria"
                  variant="ghost"
                  size="sm"
                  disabled={busyId === item.id}
                  onClick={() => setConfirmDelete(item)}
                >
                  <Trash size={14} />
                </IconButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </PageLayout>
  );
}
