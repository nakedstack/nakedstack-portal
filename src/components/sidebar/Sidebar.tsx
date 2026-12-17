import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useNav } from '@/lib/nav-context';
import { usePagesStore } from '@/lib/pages-store';
import { PageTreeItem } from './PageTreeItem';
import { WorkspaceHeader } from './WorkspaceHeader';
import { SidebarResizeHandle } from './SidebarResizeHandle';
import { ArrowUpRight, CaretDown, DotsThree, Plus, Trash } from '@phosphor-icons/react';

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen, sidebarWidth } = useNav();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { tree, favorites, loading, createPage, updatePage, deletePage, toggleFavorite } = usePagesStore();

  const [pagesCollapsed, setPagesCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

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
            <div className="relative mx-3 mb-1 flex items-center justify-between gap-1 rounded-lg bg-white/[0.06] px-1.5 py-1">
              <button
                className="flex cursor-pointer items-center gap-1 rounded-md border-none bg-transparent px-1.5 py-1 font-sans text-[0.82rem] font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white"
                onClick={() => setPagesCollapsed(v => !v)}
                aria-expanded={!pagesCollapsed}
              >
                Pagine
                <CaretDown
                  size={12}
                  weight="bold"
                  className={`text-white/45 transition-transform ${pagesCollapsed ? '-rotate-90' : ''}`}
                />
              </button>
              <div className="flex items-center gap-0.5">
                <button
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border-none bg-transparent text-white/55 transition-colors hover:bg-white/10 hover:text-white"
                  onClick={() => navigate('/pages')}
                  title="Apri pagine"
                >
                  <ArrowUpRight size={14} />
                </button>
                <button
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border-none bg-white/10 text-white/85 transition-colors hover:bg-white/20 hover:text-white"
                  onClick={handleNewPage}
                  title="Nuova pagina"
                >
                  <Plus size={14} weight="bold" />
                </button>
                <button
                  ref={menuBtnRef}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border-none bg-transparent text-white/55 transition-colors hover:bg-white/10 hover:text-white"
                  onClick={() => setMenuOpen(v => !v)}
                  title="Altre opzioni"
                  aria-expanded={menuOpen}
                >
                  <DotsThree size={16} weight="bold" />
                </button>
              </div>

              {menuOpen && (
                <div
                  ref={menuRef}
                  className="absolute right-0 top-full z-50 mt-1 flex w-40 flex-col gap-0.5 rounded-lg border border-white/10 bg-[#0b2a63] p-1 shadow-lg"
                  role="menu"
                >
                  <button
                    role="menuitem"
                    className="flex cursor-pointer items-center gap-2 rounded-md border-none bg-transparent px-2 py-1.5 text-left font-sans text-[0.8rem] text-white/75 transition-colors hover:bg-white/10 hover:text-white"
                    onClick={() => { setMenuOpen(false); handleNewPage(); }}
                  >
                    <Plus size={13} /> Nuova pagina
                  </button>
                  <button
                    role="menuitem"
                    className="flex cursor-pointer items-center gap-2 rounded-md border-none bg-transparent px-2 py-1.5 text-left font-sans text-[0.8rem] text-white/75 transition-colors hover:bg-white/10 hover:text-white"
                    onClick={() => { setMenuOpen(false); navigate('/trash'); }}
                  >
                    <Trash size={13} /> Cestino
                  </button>
                </div>
              )}
            </div>

            {!pagesCollapsed && (
              loading ? (
                <div className="sidebar__loading">Caricamento…</div>
              ) : tree.length === 0 ? (
                <div className="sidebar__empty">Nessuna pagina</div>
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
        </nav>

        <div className="sidebar__bottom">
          <button className="sidebar__new-page" onClick={handleNewPage}>
            <Plus size={14} /> Nuova pagina
          </button>
          <button className="sidebar__trash" onClick={() => navigate('/trash')}>
            <Trash size={14} /> Cestino
          </button>
        </div>

        <SidebarResizeHandle />
      </aside>
      <div className={`sidebar-overlay${sidebarOpen ? ' sidebar-overlay--visible' : ''}`} onClick={() => setSidebarOpen(false)} aria-hidden />
    </>
  );
}