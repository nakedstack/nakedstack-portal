import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useNav } from '@/lib/nav-context';
import { usePagesStore } from '@/lib/pages-store';
import { PageTreeItem } from './PageTreeItem';
import { WorkspaceHeader } from './WorkspaceHeader';
import { SidebarResizeHandle } from './SidebarResizeHandle';
import { ArrowUpRight, CaretDown, DotsThree, Plus, Trash } from '@phosphor-icons/react';
import { Button, IconButton, MenuItem, MenuSurface } from '@/components/ui';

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
            <div className="relative mx-3 mb-1 flex items-center justify-between gap-1 rounded-[7px] bg-white/[0.06] px-1.5 py-1">
              <Button
                variant="ghostDark"
                size="sm"
                className="gap-1 px-1.5 py-1"
                onClick={() => setPagesCollapsed(v => !v)}
                aria-expanded={!pagesCollapsed}
              >
                Pagine
                <CaretDown
                  size={12}
                  weight="bold"
                  className={`text-white/45 transition-transform ${pagesCollapsed ? '-rotate-90' : ''}`}
                />
              </Button>
              <div className="flex items-center gap-0.5">
                <IconButton label="Apri pagine" variant="ghostDark" size="sm" onClick={() => navigate('/pages')}>
                  <ArrowUpRight size={14} />
                </IconButton>
                <IconButton label="Nuova pagina" variant="solidDark" size="sm" onClick={handleNewPage}>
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
                <MenuSurface ref={menuRef} variant="dark" className="absolute right-0 top-full z-50 mt-1 w-40 p-1">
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