import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePagesStore } from '@/lib/pages-store';

export default function PagesIndex() {
  const navigate = useNavigate();
  const { tree, loading, createPage } = usePagesStore();

  useEffect(() => {
    if (loading) return;
    if (tree.length > 0) {
      navigate(`/pages/${tree[0].id}`, { replace: true });
    }
  }, [tree, loading, navigate]);

  async function handleCreate() {
    const { page } = await createPage({ title: 'Getting Started' });
    navigate(`/pages/${page.id}`);
  }

  if (loading) return <div className="pages-index__loading">Loading…</div>;

  return (
    <div className="pages-index">
      <h1>Welcome to Nakedstack</h1>
      <p>You have no pages yet.</p>
      <button className="pages-index__cta" onClick={handleCreate}>
        Create your first page
      </button>
    </div>
  );
}
