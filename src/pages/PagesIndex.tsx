import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePagesStore } from '@/lib/pages-store';
import { EmptyPageDraft } from '@/components/page-editor/EmptyPageDraft';
import { PageLayout } from '@/components/ui';

export default function PagesIndex() {
  const navigate = useNavigate();
  const { tree, loading } = usePagesStore();

  useEffect(() => {
    if (loading) return;
    if (tree.length > 0) {
      navigate(`/pages/${tree[0].id}`, { replace: true });
    }
  }, [tree, loading, navigate]);

  if (loading) {
    return (
      <PageLayout>
        <div className="py-16 text-center text-[0.9rem] text-faint">Caricamento…</div>
      </PageLayout>
    );
  }

  return <EmptyPageDraft />;
}
