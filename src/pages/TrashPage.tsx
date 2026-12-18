import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import * as api from "@/api";
import {
  ArrowCounterClockwise,
  ArrowLeft,
  Check,
  DotsThree,
  FileText,
  TrashSimple,
  TreeStructure,
  X,
} from "@phosphor-icons/react";
import { ConfirmModal } from "@/components/ConfirmModal";
import { usePagesStore } from "@/lib/pages-store";
import {
  Button,
  DropdownMenu,
  IconButton,
  MenuItem,
  PageLayout,
  cn,
} from "@/components/ui";

type TrashItem =
  | {
      key: string;
      kind: "page";
      id: string;
      title: string;
      icon?: string | null;
      deletedLabel: string;
    }
  | {
      key: string;
      kind: "graph";
      id: number;
      topicId: string;
      title: string;
      deletedLabel: string;
    };

function formatDeletedAt(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function TrashPage() {
  const navigate = useNavigate();
  const { applyTree } = usePagesStore();
  const [items, setItems] = useState<TrashItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [confirmDeleteItems, setConfirmDeleteItems] = useState<
    TrashItem[] | null
  >(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [pages, maps] = await Promise.all([
      api.fetchDeletedPages(),
      api.fetchDeletedConceptMaps("it"),
    ]);
    const pageItems: TrashItem[] = pages.map((page) => ({
      key: `page:${page.id}`,
      kind: "page",
      id: page.id,
      title: page.title || "Senza titolo",
      icon: page.icon,
      deletedLabel: `Eliminata il ${page.deletedAtLabel}`,
    }));
    const graphItems: TrashItem[] = maps.items.map((map) => ({
      key: `graph:${map.conceptMapId}`,
      kind: "graph",
      id: map.conceptMapId,
      topicId: map.topicId,
      title: map.topic || "Senza titolo",
      deletedLabel: `Eliminato il ${formatDeletedAt(map.deleted_at)}`,
    }));
    const next = [...pageItems, ...graphItems];
    setItems(next);
    setSelectedKeys(
      (prev) =>
        new Set(
          [...prev].filter((key) => next.some((item) => item.key === key)),
        ),
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function toggleSelect(key: string) {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function selectAll() {
    setSelectedKeys(new Set(items.map((item) => item.key)));
  }

  function clearSelection() {
    setSelectedKeys(new Set());
  }

  async function handleRestoreItem(item: TrashItem) {
    setBusyKey(item.key);
    try {
      if (item.kind === "page") {
        const restored = await api.restorePage(item.id);
        applyTree(restored.tree, restored.favorites);
        setSelectedKeys((prev) => {
          const next = new Set(prev);
          next.delete(item.key);
          return next;
        });
        await load();
        navigate(`/pages/${restored.page.id}`);
      } else {
        await api.restoreConceptMap(item.id);
        setSelectedKeys((prev) => {
          const next = new Set(prev);
          next.delete(item.key);
          return next;
        });
        await load();
        navigate(`/maps/${item.topicId}`);
      }
    } finally {
      setBusyKey(null);
    }
  }

  async function handleRestoreSelected() {
    if (selectedKeys.size === 0) return;
    setBulkBusy(true);
    try {
      let lastTree: Awaited<ReturnType<typeof api.restorePage>> | null = null;
      for (const item of items) {
        if (!selectedKeys.has(item.key)) continue;
        if (item.kind === "page") {
          lastTree = await api.restorePage(item.id);
        } else {
          await api.restoreConceptMap(item.id);
        }
      }
      if (lastTree) applyTree(lastTree.tree, lastTree.favorites);
      setSelectedKeys(new Set());
      await load();
    } finally {
      setBulkBusy(false);
    }
  }

  async function handlePermanentDelete() {
    if (!confirmDeleteItems || confirmDeleteItems.length === 0) return;
    const targets = confirmDeleteItems;
    setConfirmDeleteItems(null);
    const single = targets.length === 1;
    if (single) setBusyKey(targets[0].key);
    else setBulkBusy(true);
    try {
      let lastTree: Awaited<ReturnType<typeof api.permanentDeletePage>> | null =
        null;
      for (const item of targets) {
        if (item.kind === "page") {
          lastTree = await api.permanentDeletePage(item.id);
        } else {
          await api.permanentDeleteConceptMap(item.id);
        }
      }
      if (lastTree) applyTree(lastTree.tree, lastTree.favorites);
      setSelectedKeys(new Set());
      await load();
    } finally {
      if (single) setBusyKey(null);
      else setBulkBusy(false);
    }
  }

  const pageCount = items.filter((item) => item.kind === "page").length;
  const graphCount = items.filter((item) => item.kind === "graph").length;
  const summary =
    selectedKeys.size > 0
      ? `${selectedKeys.size} selezionati`
      : [
          pageCount > 0
            ? `${pageCount} ${pageCount === 1 ? "pagina" : "pagine"}`
            : null,
          graphCount > 0
            ? `${graphCount} ${graphCount === 1 ? "grafico" : "grafici"}`
            : null,
        ]
          .filter(Boolean)
          .join(", ");
  const allSelected = items.length > 0 && selectedKeys.size === items.length;
  const deleteCount = confirmDeleteItems?.length ?? 0;
  const deleteMessage =
    deleteCount > 1
      ? "Questa azione e irreversibile. Gli elementi selezionati e i loro contenuti verranno rimossi dal database."
      : confirmDeleteItems?.[0]?.kind === "graph"
        ? "Questa azione e irreversibile. Il grafico verra rimosso dal database."
        : "Questa azione e irreversibile. La pagina e tutti i suoi blocchi verranno rimossi dal database.";

  return (
    <PageLayout>
      <ConfirmModal
        open={confirmDeleteItems !== null}
        title="Eliminare definitivamente?"
        message={deleteMessage}
        confirmLabel="Elimina definitivamente"
        cancelLabel="Annulla"
        variant="danger"
        onConfirm={handlePermanentDelete}
        onCancel={() => setConfirmDeleteItems(null)}
      />

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="mb-1 text-[1.9rem] font-bold tracking-[-0.02em] text-ink">
            Cestino
          </h1>
          <p className="m-0 max-w-[52ch] text-[0.9rem] text-muted">
            Le pagine e i grafici eliminati restano qui finche non li elimini
            definitivamente.
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          icon={<ArrowLeft size={14} />}
          onClick={() => navigate("/pages")}
        >
          Torna alle pagine
        </Button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-[0.9rem] text-muted">
          Caricamento…
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <span className="mb-4 text-muted">
            <TrashSimple size={22} />
          </span>
          <h2 className="mb-1 text-[1rem] font-semibold text-ink">
            Il cestino e vuoto
          </h2>
          <p className="mb-5 max-w-[42ch] text-[0.9rem] text-muted">
            Quando elimini una pagina o un grafico, lo trovi qui per
            ripristinarlo o rimuoverlo definitivamente.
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
        <>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[0.8rem] text-faint">{summary}</span>
            <DropdownMenu
              trigger={(props) => (
                <IconButton {...props} label="Azioni" variant="ghost" size="sm">
                  <DotsThree size={16} weight="bold" />
                </IconButton>
              )}
            >
              {(close) => (
                <>
                  <MenuItem
                    variant="light"
                    icon={<Check size={14} />}
                    label="Seleziona tutte"
                    disabled={allSelected}
                    onClick={() => {
                      close();
                      selectAll();
                    }}
                  />
                  <MenuItem
                    variant="light"
                    icon={<X size={14} />}
                    label="Deseleziona tutte"
                    disabled={selectedKeys.size === 0}
                    onClick={() => {
                      close();
                      clearSelection();
                    }}
                  />
                  <div className="my-1 h-px bg-line-soft" />
                  <MenuItem
                    variant="light"
                    icon={<ArrowCounterClockwise size={14} />}
                    label="Ripristina selezionati"
                    disabled={selectedKeys.size === 0 || bulkBusy}
                    onClick={() => {
                      close();
                      void handleRestoreSelected();
                    }}
                  />
                  <MenuItem
                    variant="danger"
                    icon={<TrashSimple size={14} />}
                    label="Elimina selezionati"
                    disabled={selectedKeys.size === 0 || bulkBusy}
                    onClick={() => {
                      close();
                      setConfirmDeleteItems(
                        items.filter((item) => selectedKeys.has(item.key)),
                      );
                    }}
                  />
                </>
              )}
            </DropdownMenu>
          </div>

          <ul
            className="m-0 flex list-none flex-col gap-1 pl-0"
            role="listbox"
            aria-multiselectable="true"
          >
            {items.map((item) => {
              const selected = selectedKeys.has(item.key);
              return (
                <li
                  key={item.key}
                  role="option"
                  aria-selected={selected}
                  tabIndex={0}
                  onClick={() => toggleSelect(item.key)}
                  onKeyDown={(e) => {
                    if (e.target !== e.currentTarget) return;
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleSelect(item.key);
                    }
                  }}
                  className={cn(
                    "-mx-3 flex cursor-pointer select-none items-center gap-3 rounded-md px-3 py-2 transition-colors max-sm:flex-wrap",
                    selected ? "bg-blue-soft/60" : "hover:bg-paper",
                  )}
                >
                  <span className="shrink-0 text-muted">
                    {item.kind === "page" ? (
                      (item.icon ?? <FileText size={16} />)
                    ) : (
                      <TreeStructure size={16} />
                    )}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[0.9rem] font-medium text-ink">
                      {item.title}
                    </span>
                    <span className="text-[0.72rem] text-faint">
                      {item.deletedLabel}
                    </span>
                  </div>
                  <DropdownMenu
                    trigger={(props) => (
                      <IconButton
                        {...props}
                        label="Azioni elemento"
                        variant="ghost"
                        size="sm"
                      >
                        <DotsThree size={16} weight="bold" />
                      </IconButton>
                    )}
                  >
                    {(close) => (
                      <>
                        <MenuItem
                          variant="light"
                          icon={
                            selected ? <X size={14} /> : <Check size={14} />
                          }
                          label={selected ? "Deseleziona" : "Seleziona"}
                          onClick={() => {
                            close();
                            toggleSelect(item.key);
                          }}
                        />
                        <MenuItem
                          variant="light"
                          icon={<ArrowCounterClockwise size={14} />}
                          label="Ripristina"
                          disabled={busyKey === item.key || bulkBusy}
                          onClick={() => {
                            close();
                            void handleRestoreItem(item);
                          }}
                        />
                        <MenuItem
                          variant="danger"
                          icon={<TrashSimple size={14} />}
                          label="Elimina"
                          disabled={busyKey === item.key || bulkBusy}
                          onClick={() => {
                            close();
                            setConfirmDeleteItems([item]);
                          }}
                        />
                      </>
                    )}
                  </DropdownMenu>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </PageLayout>
  );
}
