import { useState, useEffect, useCallback } from 'react';
import * as api from '@/api';
import type { Page } from '@/types';

export function usePageAncestors(pageId: string) {
  const [ancestors, setAncestors] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    api.fetchAncestors(pageId)
      .then(setAncestors)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [pageId]);

  useEffect(() => { void load(); }, [load]);

  return { ancestors, loading };
}
