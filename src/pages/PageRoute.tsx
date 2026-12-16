import { useParams } from 'react-router-dom';
import { PageEditor } from '@/components/page-editor/PageEditor';

export default function PageRoute() {
  const { id } = useParams<{ id: string }>();
  if (!id) return null;
  return <PageEditor key={id} pageId={id} />;
}
