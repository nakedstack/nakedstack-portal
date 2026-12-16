import { useNavigate, useLocation } from 'react-router-dom';
import { useNav } from '@/lib/nav-context';
import { usePagesStore } from '@/lib/pages-store';
import { PageTreeItem } from './PageTreeItem';
import { WorkspaceHeader } from './WorkspaceHeader';
import { SidebarSearch } from './SidebarSearch';
import { SidebarResizeHandle } from './SidebarResizeHandle';
import { Plus, Trash } from '@phosphor-icons/react';

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen, sidebarWidth } = useNav();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { tree, favorites, loading, createPage, updatePage, deletePage, toggleFavorite } = usePagesStore();

  async function handleNewPage() {
    const { page } = await createPage({ title: 'Untitled' });
    navigate(`/pages/${page.id}`);
  }

  async function handleDeletePage(id: string) {
    const nextPageId = await deletePage(id);
    if (pathname === `/pages/${id}`) {
      navigate(`/pages/${nextPageId}`);
    }
  }

  return (
    <>
      <aside
        className={`sidebar${sidebarOpen ? ' sidebar--open' : ''}`}
        style={{ width: sidebarWidth }}
        aria-label="Navigation"
      >
        <WorkspaceHeader />
        <SidebarSearch tree={tree} />

        <nav className="sidebar__nav">
          {favorites.length > 0 && (
            <section className="sidebar__section">
              <div className="sidebar__section-title">Favorites</div>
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
            <div className="sidebar__section-title">Pages</div>
            {loading ? (
              <div className="sidebar__loading">Loading…</div>
            ) : tree.length === 0 ? (
              <div className="sidebar__empty">No pages yet</div>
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
            )}
          </section>
        </nav>

        <div className="sidebar__bottom">
          <button className="sidebar__new-page" onClick={handleNewPage}>
            <Plus size={14} /> New page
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
