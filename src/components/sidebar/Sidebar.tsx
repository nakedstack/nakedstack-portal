import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useNav } from "@/lib/nav-context";
import { usePagesStore } from "@/lib/pages-store";
import { useConceptMaps } from "@/hooks/useConceptMaps";
import { PageTreeItem } from "./PageTreeItem";
import { GraphTreeItem } from "./GraphTreeItem";
import { WorkspaceHeader } from "./WorkspaceHeader";
import { SidebarResizeHandle } from "./SidebarResizeHandle";
import { SidebarEmpty } from "./SidebarEmpty";
import {
  Brain,
  CaretDown,
  DotsThree,
  FileText,
  Folder,
  House,
  Plus,
  Trash,
  TreeStructure,
} from "@phosphor-icons/react";
import type { ConceptMapSummary } from "@/types";
import {
  DropdownMenu,
  IconButton,
  MenuItem,
  MenuSurface,
} from "@/components/ui";

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen, sidebarWidth } = useNav();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const {
    tree,
    favorites,
    loading,
    createPage,
    updatePage,
    deletePage,
    toggleFavorite,
  } = usePagesStore();
  const {
    maps: conceptMaps,
    loading: mapsLoading,
    rename: renameMap,
    toggleFavorite: toggleMapFavorite,
    remove: removeMap,
  } = useConceptMaps();

  const [pagesCollapsed, setPagesCollapsed] = useState(false);
  const [graphsCollapsed, setGraphsCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  // Grafici raggruppati per pagina contenitore: ogni pagina puo contenere grafici.
  const graphsByParent = useMemo(() => {
    const map = new Map<string, ConceptMapSummary[]>();
    for (const m of conceptMaps) {
      if (!m.parentPageId) continue;
      const list = map.get(m.parentPageId) ?? [];
      list.push(m);
      map.set(m.parentPageId, list);
    }
    return map;
  }, [conceptMaps]);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        !menuRef.current?.contains(target) &&
        !menuBtnRef.current?.contains(target)
      ) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [menuOpen]);

  function handleNewPage() {
    navigate("/new");
  }

  async function handleNewFolder() {
    const { page } = await createPage({
      title: "Nuova cartella",
      kind: "folder",
    });
    navigate(`/pages/${page.id}`);
  }

  function handleNewGraph() {
    const id = crypto.randomUUID();
    navigate(`/maps/${id}`, { state: { topic: "Nuovo grafico" } });
  }

  async function handleDeletePage(id: string) {
    const nextPageId = await deletePage(id);
    if (pathname === `/pages/${id}`) {
      navigate(nextPageId ? `/pages/${nextPageId}` : "/pages");
    }
  }

  return (
    <>
      <aside
        className={`sidebar${sidebarOpen ? " sidebar--open" : ""}`}
        style={{ width: sidebarWidth }}
        aria-label="Navigazione"
      >
        <WorkspaceHeader />

        <nav className="sidebar__nav">
          <section className="sidebar__section">
            <MenuItem
              variant="dark"
              icon={<House size={14} />}
              label="Home"
              className="px-3 py-2"
              onClick={() => navigate("/pages")}
            />
          </section>

          {favorites.length > 0 && (
            <section className="sidebar__section">
              <div className="sidebar__section-title">Preferiti</div>
              {favorites.map((page) => (
                <PageTreeItem
                  key={page.id}
                  node={page}
                  depth={0}
                  graphsByParent={graphsByParent}
                  onCreateChild={createPage}
                  onUpdate={updatePage}
                  onDelete={handleDeletePage}
                  onToggleFavorite={toggleFavorite}
                  onRenameGraph={renameMap}
                  onToggleGraphFavorite={toggleMapFavorite}
                  onDeleteGraph={removeMap}
                />
              ))}
            </section>
          )}

          <section className="sidebar__section">
            <div
              className="relative mx-3 mb-1 flex cursor-pointer items-center justify-between gap-1 rounded-[7px] bg-white/[0.06] px-1.5 py-1"
              onClick={() => setPagesCollapsed((v) => !v)}
              role="button"
              tabIndex={0}
              aria-expanded={!pagesCollapsed}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setPagesCollapsed((v) => !v);
                }
              }}
            >
              <span className="flex items-center gap-1 px-1.5 py-1 text-[0.82rem] text-white/85">
                Pagine
                <CaretDown
                  size={12}
                  weight="bold"
                  className={`text-white/45 transition-transform ${pagesCollapsed ? "-rotate-90" : ""}`}
                />
              </span>
              <div
                className="flex items-center gap-0.5"
                onClick={(e) => e.stopPropagation()}
              >
                <IconButton
                  label="Nuova pagina"
                  variant="ghostDark"
                  size="sm"
                  onClick={handleNewPage}
                >
                  <Plus size={14} weight="bold" />
                </IconButton>
                <IconButton
                  ref={menuBtnRef}
                  label="Altre opzioni"
                  variant="ghostDark"
                  size="sm"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-expanded={menuOpen}
                >
                  <DotsThree size={16} weight="bold" />
                </IconButton>
              </div>

              {menuOpen && (
                <MenuSurface
                  ref={menuRef}
                  variant="dark"
                  className="absolute right-0 top-full z-50 mt-1 w-40 p-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MenuItem
                    variant="dark"
                    icon={<Plus size={13} />}
                    label="Nuova pagina"
                    onClick={() => {
                      setMenuOpen(false);
                      void handleNewPage();
                    }}
                  />
                  <MenuItem
                    variant="dark"
                    icon={<Folder size={13} />}
                    label="Nuova cartella"
                    onClick={() => {
                      setMenuOpen(false);
                      void handleNewFolder();
                    }}
                  />
                  <MenuItem
                    variant="dark"
                    icon={<Trash size={13} />}
                    label="Cestino"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/trash");
                    }}
                  />
                </MenuSurface>
              )}
            </div>

            {!pagesCollapsed &&
              (loading ? (
                <div className="sidebar__loading">Caricamento…</div>
              ) : tree.length === 0 ? (
                <SidebarEmpty
                  icon={<FileText size={18} />}
                  label="Nessuna pagina"
                  hint="Crea la prima con il tasto +"
                />
              ) : (
                tree.map((node) => (
                  <PageTreeItem
                    key={node.id}
                    node={node}
                    depth={0}
                    graphsByParent={graphsByParent}
                    onCreateChild={createPage}
                    onUpdate={updatePage}
                    onDelete={handleDeletePage}
                    onToggleFavorite={toggleFavorite}
                    onRenameGraph={renameMap}
                    onToggleGraphFavorite={toggleMapFavorite}
                    onDeleteGraph={removeMap}
                  />
                ))
              ))}
          </section>

          <section className="sidebar__section">
            <div
              className="relative mx-3 mb-1 flex cursor-pointer items-center justify-between gap-1 rounded-[7px] bg-white/[0.06] px-1.5 py-1"
              onClick={() => setGraphsCollapsed((v) => !v)}
              role="button"
              tabIndex={0}
              aria-expanded={!graphsCollapsed}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setGraphsCollapsed((v) => !v);
                }
              }}
            >
              <span className="flex items-center gap-1 px-1.5 py-1 text-[0.82rem] text-white/85">
                Grafici
                <CaretDown
                  size={12}
                  weight="bold"
                  className={`text-white/45 transition-transform ${graphsCollapsed ? "-rotate-90" : ""}`}
                />
              </span>
              <div
                className="flex items-center gap-0.5"
                onClick={(e) => e.stopPropagation()}
              >
                <IconButton
                  label="Nuovo grafico"
                  variant="ghostDark"
                  size="sm"
                  onClick={handleNewGraph}
                >
                  <Plus size={14} weight="bold" />
                </IconButton>
                <DropdownMenu
                  variant="dark"
                  trigger={(props) => (
                    <IconButton
                      {...props}
                      label="Altre opzioni"
                      variant="ghostDark"
                      size="sm"
                    >
                      <DotsThree size={16} weight="bold" />
                    </IconButton>
                  )}
                >
                  {(close) => (
                    <>
                      <MenuItem
                        variant="dark"
                        icon={<Plus size={13} />}
                        label="Nuovo grafico"
                        onClick={() => {
                          close();
                          handleNewGraph();
                        }}
                      />
                      <MenuItem
                        variant="dark"
                        icon={<Trash size={13} />}
                        label="Cestino"
                        onClick={() => {
                          close();
                          navigate("/trash");
                        }}
                      />
                    </>
                  )}
                </DropdownMenu>
              </div>
            </div>

            {!graphsCollapsed &&
              (mapsLoading ? (
                <div className="sidebar__loading">Caricamento…</div>
              ) : conceptMaps.length === 0 ? (
                <SidebarEmpty
                  icon={<TreeStructure size={18} />}
                  label="Nessun grafico"
                  hint="Apri una pagina e premi Mappa"
                />
              ) : (
                conceptMaps.map((map) => (
                  <GraphTreeItem
                    key={map.conceptMapId}
                    map={map}
                    depth={0}
                    onRename={(topic) => renameMap(map, topic)}
                    onToggleFavorite={() => toggleMapFavorite(map)}
                    onDelete={() => removeMap(map)}
                  />
                ))
              ))}
          </section>
        </nav>

        <div className="sidebar__bottom">
          <MenuItem
            variant="dark"
            icon={<Plus size={14} />}
            label="Nuova pagina"
            className="px-3 py-2"
            onClick={handleNewPage}
          />
          <MenuItem
            variant="dark"
            icon={<Brain size={14} />}
            label="Memoria"
            className="px-3 py-2"
            onClick={() => navigate("/memory")}
          />
          <MenuItem
            variant="dark"
            icon={<Trash size={14} />}
            label="Cestino"
            className="px-3 py-2"
            onClick={() => navigate("/trash")}
          />
        </div>

        <SidebarResizeHandle />
      </aside>
      <div
        className={`sidebar-overlay${sidebarOpen ? " sidebar-overlay--visible" : ""}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden
      />
    </>
  );
}
