import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePagesStore } from '@/lib/pages-store';
import { EmptyPageDraft } from '@/components/page-editor/EmptyPageDraft';

export default function PagesIndex() {
  const navigate = useNavigate();
  const { tree, loading } = usePagesStore();

  useEffect(() => {
    if (loading) return;
    if (tree.length > 0) {
      navigate(`/pages/${tree[0].id}`, { replace: true });
    }
  }, [tree, loading, navigate]);

  if (loading) return <div className="page-editor__loading">Caricamento…</div>;

  return <EmptyPageDraft />;
}
