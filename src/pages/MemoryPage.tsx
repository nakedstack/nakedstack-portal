import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Brain,
  Broom,
  CaretDown,
  CaretUp,
  ChatText,
  Check,
  DotsThree,
  Trash,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import * as api from "@/api";
import { useAssistant } from "@/lib/assistant-context";
import { ConfirmModal } from "@/components/ConfirmModal";
import { RenderTree } from "@/components/rendering/RenderTree";
import {
  Button,
  Chip,
  DropdownMenu,
  IconButton,
  MenuItem,
  PageLayout,
  cn,
} from "@/components/ui";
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

const SOURCE_STYLE: Record<string, string> = {
  page: "border-blue/20 bg-blue-soft text-blue",
  chat: "border-green/20 bg-green/10 text-green",
  memory: "border-orange/20 bg-orange/10 text-orange",
  node: "border-cyan/20 bg-cyan/10 text-teal",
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
  const [confirmDelete, setConfirmDelete] = useState<RagMemoryItem[] | null>(
    null,
  );
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.fetchRagMemory(filter || undefined);
      setItems(res.items);
      setTotal(res.total);
      setSelectedIds((prev) => {
        const next = new Set<number>();
        for (const item of res.items) {
          if (prev.has(item.id)) next.add(item.id);
        }
        return next;
      });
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

  async function handleDelete(targets: RagMemoryItem[]) {
    setConfirmDelete(null);
    const ids = new Set(targets.map((item) => item.id));
    setBusyId(targets.length === 1 ? targets[0].id : null);
    try {
      for (const item of targets) {
        await api.deleteRagMemoryItem(item.id);
      }
      setItems((prev) => prev.filter((item) => !ids.has(item.id)));
      setTotal((prev) => Math.max(0, prev - targets.length));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const id of ids) next.delete(id);
        return next;
      });
    } finally {
      setBusyId(null);
    }
  }

  function toggleExpanded(id: number) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelect(id: number, checked: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function selectAll() {
    setSelectedIds(new Set(items.map((item) => item.id)));
  }

  function clearSelection() {
    setSelectedIds(new Set());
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

  const allSelected = items.length > 0 && selectedIds.size === items.length;
  const summary =
    selectedIds.size > 0
      ? `${selectedIds.size} selezionati`
      : `${total} contenuti`;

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
        message={
          confirmDelete && confirmDelete.length > 1
            ? `Verranno rimossi ${confirmDelete.length} contenuti dalla memoria.`
            : "Il contenuto non verra piu usato dall'AI nelle risposte."
        }
        confirmLabel="Elimina"
        cancelLabel="Annulla"
        variant="danger"
        onConfirm={() => {
          if (confirmDelete) void handleDelete(confirmDelete);
        }}
        onCancel={() => setConfirmDelete(null)}
      />

      <div className="mb-6 flex flex-wrap items-start gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line-soft bg-paper text-blue">
            <Brain size={20} weight="duotone" />
          </span>
          <div>
            <h1 className="mb-1 text-[1.9rem] font-bold tracking-[-0.02em] text-ink">
              Memoria
            </h1>
            <p className="m-0 max-w-[52ch] text-[0.9rem] text-muted">
              Contenuti indicizzati usati dall'AI: pagine, risposte chat,
              informazioni e descrizioni dei nodi.
            </p>
          </div>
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
        <DropdownMenu
          className="ml-auto"
          trigger={(props) => (
            <IconButton {...props} label="Azioni" variant="ghost" size="sm">
              <DotsThree size={16} weight="bold" />
            </IconButton>
          )}
        >
          {(close) => (
            <>
              <div className="px-2.5 py-1.5 text-[0.72rem] text-faint">
                {summary}
              </div>
              <MenuItem
                variant="light"
                icon={<Check size={14} />}
                label="Seleziona tutte"
                disabled={allSelected || items.length === 0}
                onClick={() => {
                  close();
                  selectAll();
                }}
              />
              <MenuItem
                variant="light"
                icon={<X size={14} />}
                label="Deseleziona tutte"
                disabled={selectedIds.size === 0}
                onClick={() => {
                  close();
                  clearSelection();
                }}
              />
              <div className="my-1 h-px bg-line-soft" />
              <MenuItem
                variant="light"
                icon={<Broom size={14} />}
                label="Pulisci orfani"
                disabled={cleaning}
                onClick={() => {
                  close();
                  setConfirmCleanup(true);
                }}
              />
              <div className="my-1 h-px bg-line-soft" />
              <MenuItem
                variant="danger"
                icon={<Trash size={14} />}
                label="Elimina selezionati"
                disabled={selectedIds.size === 0}
                onClick={() => {
                  close();
                  setConfirmDelete(
                    items.filter((item) => selectedIds.has(item.id)),
                  );
                }}
              />
            </>
          )}
        </DropdownMenu>
      </div>

      {loading ? (
        <div className="flex flex-col items-center gap-2 py-14 text-center text-[0.9rem] text-muted">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-blue" />
          Caricamento…
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-line bg-paper/40 px-6 py-14 text-center">
          <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-line-soft bg-surface text-blue">
            <Brain size={22} weight="duotone" />
          </span>
          <h2 className="mb-1 text-[1rem] font-semibold text-ink">
            La memoria e vuota
          </h2>
          <p className="mb-5 max-w-[42ch] text-[0.9rem] text-muted">
            Quando l'AI indicizza pagine, risposte o informazioni, le trovi qui.
          </p>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate("/pages")}
          >
            Apri le pagine
          </Button>
        </div>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2.5 pl-0">
          {items.map((item) => {
            const expanded = expandedIds.has(item.id);
            const selected = selectedIds.has(item.id);
            const hasBlocks =
              item.contentBlocks && item.contentBlocks.length > 0;
            const isLong =
              item.content.length > 180 ||
              item.content.split("\n").length > 2 ||
              hasBlocks;
            const sourceLabel =
              SOURCE_LABEL[item.sourceType] ?? item.sourceType;
            const sourceStyle =
              SOURCE_STYLE[item.sourceType] ??
              "border-line-soft bg-paper text-muted";
            return (
              <li
                key={item.id}
                tabIndex={isLong ? 0 : undefined}
                role={isLong ? "button" : undefined}
                aria-expanded={isLong ? expanded : undefined}
                onClick={() => {
                  if (isLong) toggleExpanded(item.id);
                }}
                onKeyDown={(e) => {
                  if (!isLong || e.target !== e.currentTarget) return;
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleExpanded(item.id);
                  }
                }}
                className={cn(
                  "select-none rounded-lg border bg-surface p-3.5 transition-colors",
                  isLong && "cursor-pointer",
                  selected
                    ? "border-blue/30 bg-blue-soft/60 shadow-[0_4px_14px_rgba(0,105,255,0.08)]"
                    : "border-line-soft shadow-[0_1px_2px_rgba(3,27,78,0.04)] hover:border-line hover:shadow-[0_4px_14px_rgba(3,27,78,0.06)]",
                )}
              >
                <div className="flex items-start gap-3">
                  <label
                    className="mt-0.5 flex h-[18px] w-[18px] shrink-0 cursor-pointer items-center justify-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={(e) => toggleSelect(item.id, e.target.checked)}
                      aria-label="Seleziona contenuto"
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-blue/30",
                        selected
                          ? "border-blue bg-blue text-white"
                          : "border-line bg-white text-transparent hover:border-faint",
                      )}
                    >
                      <Check size={12} weight="bold" />
                    </span>
                  </label>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[0.68rem] font-medium uppercase tracking-[0.04em]",
                          sourceStyle,
                        )}
                      >
                        {sourceLabel}
                      </span>
                      <span className="truncate text-[0.92rem] font-semibold text-ink">
                        {item.title || "Senza titolo"}
                      </span>
                      {item.pageDeleted && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-orange/20 bg-orange/10 px-2 py-0.5 text-[0.68rem] font-medium text-orange">
                          <WarningCircle size={11} weight="fill" />
                          pagina eliminata
                        </span>
                      )}
                    </div>
                    {expanded ? (
                      hasBlocks ? (
                        <div className="rounded-md border border-line-soft bg-paper/60 p-3 text-[0.82rem] leading-relaxed text-muted">
                          <RenderTree nodes={item.contentBlocks} />
                        </div>
                      ) : (
                        <p className="m-0 whitespace-pre-wrap break-words rounded-md border border-line-soft bg-paper/60 p-3 text-[0.82rem] leading-relaxed text-muted">
                          {item.content}
                        </p>
                      )
                    ) : (
                      <p className="m-0 line-clamp-2 text-[0.84rem] leading-relaxed text-muted">
                        {item.content}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 text-[0.72rem] text-faint">
                      {isLong && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          icon={
                            expanded ? (
                              <CaretUp size={12} />
                            ) : (
                              <CaretDown size={12} />
                            )
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExpanded(item.id);
                          }}
                        >
                          {expanded ? "Riduci" : "Espandi"}
                        </Button>
                      )}
                      {item.pageTitle && <span>Pagina: {item.pageTitle}</span>}
                      <span>{formatDate(item.updatedAt)}</span>
                    </div>
                  </div>
                  <DropdownMenu
                    trigger={(props) => (
                      <IconButton
                        {...props}
                        label="Azioni"
                        variant="ghost"
                        size="sm"
                        disabled={busyId === item.id}
                      >
                        <DotsThree size={16} weight="bold" />
                      </IconButton>
                    )}
                  >
                    {(close) => (
                      <>
                        <MenuItem
                          variant="light"
                          icon={<ChatText size={14} />}
                          label="Riprendi"
                          disabled={busyId === item.id}
                          onClick={() => {
                            close();
                            void resumeMemory(item);
                          }}
                        />
                        <MenuItem
                          variant="danger"
                          icon={<Trash size={14} />}
                          label="Elimina dalla memoria"
                          disabled={busyId === item.id}
                          onClick={() => {
                            close();
                            setConfirmDelete([item]);
                          }}
                        />
                      </>
                    )}
                  </DropdownMenu>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </PageLayout>
  );
}
