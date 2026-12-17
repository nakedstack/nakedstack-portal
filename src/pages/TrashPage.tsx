import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as api from '@/api';
import type { Page } from '@/types';
import { ArrowCounterClockwise, ArrowLeft, TrashSimple, FileText } from '@phosphor-icons/react';
import { ConfirmModal } from '@/components/ConfirmModal';
import { usePagesStore } from '@/lib/pages-store';

export default function TrashPage() {
  const navigate = useNavigate();
  const { applyTree } = usePagesStore();
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setPages(await api.fetchDeletedPages());
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function handleRestore(id: string) {
    setBusy(id);
    const restored = await api.restorePage(id);
    applyTree(restored.tree, restored.favorites);
    await load();
    setBusy(null);
    navigate(`/pages/${restored.page.id}`);
  }

  async function handlePermanentDelete() {
    if (!confirmDeleteId) return;
    setBusy(confirmDeleteId);
    setConfirmDeleteId(null);
    const deleted = await api.permanentDeletePage(confirmDeleteId);
    applyTree(deleted.tree, deleted.favorites);
    await load();
    setBusy(null);
  }

  return (
    <div className="trash-page">
      <ConfirmModal
        open={confirmDeleteId !== null}
        title="Eliminare definitivamente?"
        message="Questa azione è irreversibile. La pagina e tutti i suoi blocchi verranno rimossi dal database."
        confirmLabel="Elimina definitivamente"
        cancelLabel="Annulla"
        variant="danger"
        onConfirm={handlePermanentDelete}
        onCancel={() => setConfirmDeleteId(null)}
      />
      <div className="trash-page__header">
        <div>
          <h1 className="trash-page__title">Cestino</h1>
          <p className="trash-page__subtitle">Le pagine eliminate restano qui finché non le elimini definitivamente.</p>
        </div>
        <Link to="/pages" className="trash-page__back">
          <ArrowLeft size={14} /> Torna alle pagine
        </Link>
      </div>

      {loading ? (
        <div className="trash-page__loading">Caricamento…</div>
      ) : pages.length === 0 ? (
        <div className="trash-page__empty">
          <div className="trash-page__empty-icon"><TrashSimple size={22} weight="duotone" /></div>
          <h2 className="trash-page__empty-title">Il cestino è vuoto</h2>
          <p className="trash-page__empty-text">Quando elimini una pagina, la trovi qui per ripristinarla o rimuoverla definitivamente.</p>
          <Link to="/pages" className="trash-page__empty-link">Apri le pagine</Link>
        </div>
      ) : (
        <>
          <div className="trash-page__count">{pages.length} {pages.length === 1 ? 'pagina' : 'pagine'}</div>
          <ul className="trash-page__list">
            {pages.map(page => (
              <li key={page.id} className="trash-page__item">
                <span className="trash-page__item-icon">{page.icon ?? <FileText size={16} />}</span>
                <div className="trash-page__item-info">
                  <span className="trash-page__item-title">{page.title || 'Senza titolo'}</span>
                  <span className="trash-page__item-date">Eliminata il {page.deletedAtLabel}</span>
                </div>
                <div className="trash-page__item-actions">
                  <button
                    className="trash-page__btn trash-page__btn--restore"
                    onClick={() => handleRestore(page.id)}
                    disabled={busy === page.id}
                    title="Ripristina"
                  >
                    <ArrowCounterClockwise size={14} /> Ripristina
                  </button>
                  <button
                    className="trash-page__btn trash-page__btn--delete"
                    onClick={() => setConfirmDeleteId(page.id)}
                    disabled={busy === page.id}
                    title="Elimina definitivamente"
                  >
                    <TrashSimple size={14} /> Elimina
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
