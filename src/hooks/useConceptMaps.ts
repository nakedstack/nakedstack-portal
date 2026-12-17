// Stato condiviso dei grafici (mappe concettuali): caricamento, rinomina, preferiti ed eliminazione.
// Nessuna logica di dominio: ogni mutazione invia la richiesta e applica la risposta del server.

import { useState, useEffect, useCallback } from 'react';
import * as api from '@/api';
import type { ConceptMapSummary } from '@/types';

export function useConceptMaps() {
  const [maps, setMaps] = useState<ConceptMapSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.fetchConceptMaps('it');
      setMaps(res.items);
    } catch {
      setMaps([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  useEffect(() => {
    function handleChanged() { void reload(); }
    window.addEventListener('concept-maps-changed', handleChanged);
    return () => window.removeEventListener('concept-maps-changed', handleChanged);
  }, [reload]);

  const rename = useCallback(async (map: ConceptMapSummary, topic: string) => {
    const trimmed = topic.trim();
    if (!trimmed || trimmed === map.topic) return;
    await api.updateConceptMapTopic(map.conceptMapId, trimmed);
    setMaps(prev => prev.map(m => m.conceptMapId === map.conceptMapId ? { ...m, topic: trimmed } : m));
  }, []);

  const toggleFavorite = useCallback(async (map: ConceptMapSummary) => {
    const res = await api.toggleConceptMapFavorite(map.conceptMapId);
    setMaps(prev => prev.map(m => m.conceptMapId === map.conceptMapId ? { ...m, is_favorite: res.is_favorite } : m));
  }, []);

  const remove = useCallback(async (map: ConceptMapSummary) => {
    await api.deleteConceptMap(map.conceptMapId);
    setMaps(prev => prev.filter(m => m.conceptMapId !== map.conceptMapId));
  }, []);

  return { maps, loading, reload, rename, toggleFavorite, remove };
}
