// Stato condiviso dell'albero pagine: contiene solo cio che il server ha restituito.
// Nessuna logica: ogni mutazione sostituisce lo stato con la risposta del backend.

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import * as api from "@/api";
import type { Page, PageKind, PageTreeNode } from "@/types";

interface PagesStore {
  tree: PageTreeNode[];
  favorites: PageTreeNode[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  applyTree: (tree: PageTreeNode[], favorites: PageTreeNode[]) => void;
  createPage: (data: {
    title?: string;
    parent_id?: string | null;
    icon?: string | null;
    kind?: PageKind;
  }) => Promise<{ page: Page; blockId: string }>;
  updatePage: (
    id: string,
    data: Partial<
      Pick<Page, "title" | "parent_id" | "icon" | "cover" | "is_favorite">
    >,
  ) => Promise<Page>;
  deletePage: (id: string) => Promise<string>;
  toggleFavorite: (id: string) => Promise<Page>;
}

const PagesStoreContext = createContext<PagesStore | null>(null);

export function PagesStoreProvider({ children }: { children: ReactNode }) {
  const [tree, setTree] = useState<PageTreeNode[]>([]);
  const [favorites, setFavorites] = useState<PageTreeNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const applyTree = useCallback(
    (nextTree: PageTreeNode[], nextFavorites: PageTreeNode[]) => {
      setTree(nextTree);
      setFavorites(nextFavorites);
    },
    [],
  );

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.fetchPageTree();
      setTree(data.tree);
      setFavorites(data.favorites);
      setError(null);
    } catch {
      setError("Impossibile caricare le pagine");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const createPage = useCallback(
    async (data: {
      title?: string;
      parent_id?: string | null;
      icon?: string | null;
      kind?: PageKind;
    }) => {
      const created = await api.createPage(data);
      await reload();
      return { page: created.page, blockId: created.block.id };
    },
    [reload],
  );

  const updatePage = useCallback(
    async (
      id: string,
      data: Partial<
        Pick<Page, "title" | "parent_id" | "icon" | "cover" | "is_favorite">
      >,
    ) => {
      const updated = await api.updatePage(id, data);
      setTree(updated.tree);
      setFavorites(updated.favorites);
      return updated.page;
    },
    [],
  );

  const deletePage = useCallback(async (id: string) => {
    const deleted = await api.deletePage(id);
    setTree(deleted.tree);
    setFavorites(deleted.favorites);
    return deleted.next_page_id;
  }, []);

  const toggleFavorite = useCallback(async (id: string) => {
    const toggled = await api.toggleFavorite(id);
    setTree(toggled.tree);
    setFavorites(toggled.favorites);
    return toggled.page;
  }, []);

  return (
    <PagesStoreContext.Provider
      value={{
        tree,
        favorites,
        loading,
        error,
        reload,
        applyTree,
        createPage,
        updatePage,
        deletePage,
        toggleFavorite,
      }}
    >
      {children}
    </PagesStoreContext.Provider>
  );
}

export function usePagesStore(): PagesStore {
  const ctx = useContext(PagesStoreContext);
  if (!ctx)
    throw new Error("usePagesStore must be used within PagesStoreProvider");
  return ctx;
}
