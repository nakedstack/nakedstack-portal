import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useNav } from '@/lib/nav-context';
import { usePagesStore } from '@/lib/pages-store';
import { PageTreeItem } from './PageTreeItem';
import { WorkspaceHeader } from './WorkspaceHeader';
import { SidebarResizeHandle } from './SidebarResizeHandle';
import { SidebarEmpty } from './SidebarEmpty';
import { CaretDown, DotsThree, FileText, PencilSimple, Plus, Star, StarHalf, Trash, TreeStructure } from '@phosphor-icons/react';
import * as api from '@/api';
import type { ConceptMapSummary } from '@/types';
import { DropdownMenu, IconButton, MenuItem, MenuSurface } from '@/components/ui';

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen, sidebarWidth } = useNav();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { tree, favorites, loading, createPage, updatePage, deletePage, toggleFavorite } = usePagesStore();

  const [pagesCollapsed, setPagesCollapsed] = useState(false);
  const [graphsCollapsed, setGraphsCollapsed] = useState(false);
  const [renamingMapId, setRenamingMapId] = useState<number | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [conceptMaps, setConceptMaps] = useState<ConceptMapSummary[]>([]);
  const [mapsLoading, setMapsLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  const loadConceptMaps = useCallback(async () => {
    setMapsLoading(true);
    try {
      const res = await api.fetchConceptMaps('it');
      setConceptMaps(res.items);
    } catch {
      setConceptMaps([]);
    } finally {
      setMapsLoading(false);
    }
  }, []);

  useEffect(() => { void loadConceptMaps(); }, [loadConceptMaps, pathname]);

  useEffect(() => {
    function handleChanged() { void loadConceptMaps(); }
    window.addEventListener('concept-maps-changed', handleChanged);
    return () => window.removeEventListener('concept-maps-changed', handleChanged);
  }, [loadConceptMaps]);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (!menuRef.current?.contains(target) && !menuBtnRef.current?.contains(target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  async function handleNewPage() {
    const { page } = await createPage({ title: 'Nuova pagina' });
    navigate(`/pages/${page.id}`);
  }

  function handleNewGraph() {
    const id = crypto.randomUUID();
    navigate(`/maps/${id}`, { state: { topic: 'Nuovo grafico' } });
  }

  async function submitRename(map: ConceptMapSummary) {
    const topic = renameValue.trim();
    setRenamingMapId(null);
    if (!topic || topic === map.topic) return;
    await api.updateConceptMapTopic(map.conceptMapId, topic);
    setConceptMaps(prev => prev.map(m => m.conceptMapId === map.conceptMapId ? { ...m, topic } : m));
  }

  async function handleToggleMapFavorite(map: ConceptMapSummary) {
    const res = await api.toggleConceptMapFavorite(map.conceptMapId);
    setConceptMaps(prev => prev.map(m => m.conceptMapId === map.conceptMapId ? { ...m, is_favorite: res.is_favorite } : m));
  }

  async function handleDeleteMap(conceptMapId: number, topicId: string) {
    await api.deleteConceptMap(conceptMapId);
    setConceptMaps(prev => prev.filter(m => m.conceptMapId !== conceptMapId));
    if (pathname === `/maps/${topicId}`) navigate('/pages');
  }

  async function handleDeletePage(id: string) {
    const nextPageId = await deletePage(id);
    if (pathname === `/pages/${id}`) {
      navigate(nextPageId ? `/pages/${nextPageId}` : '/pages');
    }
  }

  return (
    <>
      <aside
        className={`sidebar${sidebarOpen ? ' sidebar--open' : ''}`}
        style={{ width: sidebarWidth }}
        aria-label="Navigazione"
      >
        <WorkspaceHeader />

        <nav className="sidebar__nav">
          {favorites.length > 0 && (
            <section className="sidebar__section">
              <div className="sidebar__section-title">Preferiti</div>
              {favorites.map(page => (
                <PageTreeItem
                  key={page.id}
                  node={page}
                  depth={0}
                  onCreateChild={createPage}
                  onUpdate={updatePage}
                  onDelete={handleDeletePage}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </section>
          )}

          <section className="sidebar__section">
            <div
              className="relative mx-3 mb-1 flex cursor-pointer items-center justify-between gap-1 rounded-[7px] bg-white/[0.06] px-1.5 py-1"
              onClick={() => setPagesCollapsed(v => !v)}
              role="button"
              tabIndex={0}
              aria-expanded={!pagesCollapsed}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setPagesCollapsed(v => !v);
                }
              }}
            >
              <span className="flex items-center gap-1 px-1.5 py-1 text-[0.82rem] text-white/85">
                Pagine
                <CaretDown
                  size={12}
                  weight="bold"
                  className={`text-white/45 transition-transform ${pagesCollapsed ? '-rotate-90' : ''}`}
                />
              </span>
              <div className="flex items-center gap-0.5" onClick={e => e.stopPropagation()}>
                <IconButton label="Nuova pagina" variant="ghostDark" size="sm" onClick={handleNewPage}>
                  <Plus size={14} weight="bold" />
                </IconButton>
                <IconButton
                  ref={menuBtnRef}
                  label="Altre opzioni"
                  variant="ghostDark"
                  size="sm"
                  onClick={() => setMenuOpen(v => !v)}
                  aria-expanded={menuOpen}
                >
                  <DotsThree size={16} weight="bold" />
                </IconButton>
              </div>

              {menuOpen && (
                <MenuSurface ref={menuRef} variant="dark" className="absolute right-0 top-full z-50 mt-1 w-40 p-1" onClick={e => e.stopPropagation()}>
                  <MenuItem
                    variant="dark"
                    icon={<Plus size={13} />}
                    label="Nuova pagina"
                    onClick={() => { setMenuOpen(false); handleNewPage(); }}
                  />
                  <MenuItem
                    variant="dark"
                    icon={<Trash size={13} />}
                    label="Cestino"
                    onClick={() => { setMenuOpen(false); navigate('/trash'); }}
                  />
                </MenuSurface>
              )}
            </div>

            {!pagesCollapsed && (
              loading ? (
                <div className="sidebar__loading">Caricamento…</div>
              ) : tree.length === 0 ? (
                <SidebarEmpty icon={<FileText size={18} />} label="Nessuna pagina" hint="Crea la prima con il tasto +" />
              ) : (
                tree.map(node => (
                  <PageTreeItem
                    key={node.id}
                    node={node}
                    depth={0}
                    onCreateChild={createPage}
                    onUpdate={updatePage}
                    onDelete={handleDeletePage}
                    onToggleFavorite={toggleFavorite}
                  />
                ))
              )
            )}
          </section>

          <section className="sidebar__section">
            <div
              className="relative mx-3 mb-1 flex cursor-pointer items-center justify-between gap-1 rounded-[7px] bg-white/[0.06] px-1.5 py-1"
              onClick={() => setGraphsCollapsed(v => !v)}
              role="button"
              tabIndex={0}
              aria-expanded={!graphsCollapsed}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setGraphsCollapsed(v => !v);
                }
              }}
            >
              <span className="flex items-center gap-1 px-1.5 py-1 text-[0.82rem] text-white/85">
                Grafici
                <CaretDown
                  size={12}
                  weight="bold"
                  className={`text-white/45 transition-transform ${graphsCollapsed ? '-rotate-90' : ''}`}
                />
              </span>
              <div className="flex items-center gap-0.5" onClick={e => e.stopPropagation()}>
                <IconButton label="Nuovo grafico" variant="ghostDark" size="sm" onClick={handleNewGraph}>
                  <Plus size={14} weight="bold" />
                </IconButton>
                <DropdownMenu
                  variant="dark"
                  trigger={props => (
                    <IconButton {...props} label="Altre opzioni" variant="ghostDark" size="sm">
                      <DotsThree size={16} weight="bold" />
                    </IconButton>
                  )}
                >
                  {close => (
                    <>
                      <MenuItem
                        variant="dark"
                        icon={<Plus size={13} />}
                        label="Nuovo grafico"
                        onClick={() => { close(); handleNewGraph(); }}
                      />
                      <MenuItem
                        variant="dark"
                        icon={<Trash size={13} />}
                        label="Cestino"
                        onClick={() => { close(); navigate('/trash'); }}
                      />
                    </>
                  )}
                </DropdownMenu>
              </div>
            </div>

            {!graphsCollapsed && (
              mapsLoading ? (
                <div className="sidebar__loading">Caricamento…</div>
              ) : conceptMaps.length === 0 ? (
                <SidebarEmpty icon={<TreeStructure size={18} />} label="Nessun grafico" hint="Apri una pagina e premi Mappa" />
              ) : (
                conceptMaps.map(map => {
                  const active = pathname === `/maps/${map.topicId}`;
                  return (
                    <div
                      key={map.conceptMapId}
                      className="group mx-[0.6rem] flex min-h-9 items-center gap-[0.15rem] rounded-[7px] pr-[0.15rem] transition-colors hover:bg-white/[0.06]"
                    >
                      <span className="w-[22px] shrink-0" aria-hidden />
                      {renamingMapId === map.conceptMapId ? (
                        <div className="flex min-w-0 flex-1 items-center gap-[0.45rem] py-[0.3rem] pr-1">
                          <span className="flex min-w-[16px] shrink-0 items-center justify-center text-white/45">
                            <TreeStructure size={14} />
                          </span>
                          <input
                            className="min-w-0 flex-1 border-b border-[#00b5d8] bg-transparent px-0 py-0 font-sans text-[0.86rem] text-white outline-none"
                            value={renameValue}
                            onChange={e => setRenameValue(e.target.value)}
                            onBlur={() => void submitRename(map)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') { e.preventDefault(); void submitRename(map); }
                              if (e.key === 'Escape') setRenamingMapId(null);
                            }}
                            autoFocus
                            onClick={e => e.stopPropagation()}
                          />
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="flex min-w-0 flex-1 cursor-pointer items-center gap-[0.45rem] border-none bg-transparent py-[0.3rem] pl-0 pr-1 text-left font-sans text-[0.86rem] text-white/78"
                          onClick={() => navigate(`/maps/${map.topicId}`, { state: { topic: map.topic } })}
                        >
                          <span className={`flex min-w-[16px] shrink-0 items-center justify-center ${active ? 'text-[#7cc4ff]' : 'text-white/45'}`}>
                            <TreeStructure size={14} />
                          </span>
                          <span className={`min-w-0 flex-1 truncate ${active ? 'text-white' : ''}`}>
                            {map.topic || 'Senza titolo'}
                          </span>
                        </button>
                      )}
                      <DropdownMenu
                        variant="dark"
                        trigger={props => (
                          <IconButton
                            {...props}
                            label="Azioni grafico"
                            variant="ghostDark"
                            size="xs"
                            className="opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100"
                          >
                            <DotsThree size={14} weight="bold" />
                          </IconButton>
                        )}
                      >
                        {close => (
                          <>
                            <MenuItem
                              variant="dark"
                              icon={<PencilSimple size={13} />}
                              label="Rinomina"
                              onClick={() => { close(); setRenamingMapId(map.conceptMapId); setRenameValue(map.topic); }}
                            />
                            <MenuItem
                              variant="dark"
                              icon={map.is_favorite ? <StarHalf size={13} /> : <Star size={13} />}
                              label={map.is_favorite ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti'}
                              onClick={() => { close(); void handleToggleMapFavorite(map); }}
                            />
                            <MenuItem
                              variant="darkDanger"
                              icon={<Trash size={13} />}
                              label="Elimina"
                              onClick={() => { close(); void handleDeleteMap(map.conceptMapId, map.topicId); }}
                            />
                          </>
                        )}
                      </DropdownMenu>
                    </div>
                  );
                })
              )
            )}
          </section>
        </nav>

        <div className="sidebar__bottom">
          <MenuItem
            variant="dark"
            icon={<Trash size={14} />}
            label="Cestino"
            className="px-3 py-2"
            onClick={() => navigate('/trash')}
          />
        </div>

        <SidebarResizeHandle />
      </aside>
      <div className={`sidebar-overlay${sidebarOpen ? ' sidebar-overlay--visible' : ''}`} onClick={() => setSidebarOpen(false)} aria-hidden />
    </>
  );
}