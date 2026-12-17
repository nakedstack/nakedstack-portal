import {
  CaretRight,
  FileText,
  PaperPlaneRight,
  Plus,
  Sparkle,
  Star,
  Trash,
  TreeStructure,
} from "@phosphor-icons/react";

/** Finestra ridotta dell'editor con la chat AI, usata nell'hero. */
export function HeroWindow() {
  return (
    <div
      className="lp-window frame"
      role="img"
      aria-label="Editor di nakedstack con la pagina Consenso in Raft e la chat AI aperta"
    >
      <div className="lp-window__bar">
        <span className="lp-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="lp-window__title">nakedstack</span>
        <span className="lp-window__crumb">
          Sistemi distribuiti / Consenso in Raft
        </span>
      </div>
      <div className="lp-window__body">
        <div className="lp-win-editor">
          <p className="lp-win-crumb">Sistemi distribuiti / Consenso in Raft</p>
          <p className="lp-win-title">Consenso in Raft</p>
          <p className="lp-win-p">
            Raft separa l&apos;elezione del leader dalla replica del log: ogni
            nodo parte come follower e vota un candidato che abbia il log più
            aggiornato.
          </p>
          <p className="lp-win-h">Come funziona</p>
          <div className="lp-win-callout">
            Il leader coordina il log; i follower lo replicano e rispondono al
            heartbeat.
          </div>
          <div className="lp-win-code">
            <span className="c">// elezione del leader</span>
            <br />
            <span className="k">if</span> term &gt; currentTerm {"{"}
            <br />
            &nbsp;&nbsp;state = follower
            <br />
            {"}"}
          </div>
          <ul className="lp-win-list">
            <li>Termine corrente e indice del log</li>
            <li>Quorum: la maggioranza dei nodi</li>
            <li>Heartbeat: il leader conferma il ruolo</li>
          </ul>
        </div>
        <div className="lp-win-chat">
          <div className="lp-win-chat__head">
            <Sparkle size={14} weight="fill" />
            Assistente AI
          </div>
          <div className="lp-win-chat__body">
            <div className="lp-win-msg lp-win-msg--user">
              Come funziona il consenso in Raft?
            </div>
            <div className="lp-win-msg lp-win-msg--bot">
              Un leader raccoglie i voti, replica il log e coordina i nodi. Se
              non risponde, i follower eleggono un nuovo termine.
              <div className="lp-win-srcs">
                <span className="lp-win-src">Pagina: Consenso in Raft</span>
                <span className="lp-win-src">Mappa: Sistemi distribuiti</span>
              </div>
            </div>
          </div>
          <div className="lp-win-chat__input">
            <span>Scrivi una domanda…</span>
            <span className="lp-win-chat__send" aria-hidden="true">
              <PaperPlaneRight size={12} weight="fill" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Finestra completa del prodotto: sidebar, editor e chat nella stessa schermata. */
export function AppFrame() {
  return (
    <div
      className="lp-window frame"
      role="img"
      aria-label="La finestra di nakedstack: sidebar con le pagine, editor a blocchi e chat AI"
    >
      <div className="lp-window__bar">
        <span className="lp-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="lp-window__title">nakedstack</span>
        <span className="lp-window__crumb">
          Sistemi distribuiti / Consenso in Raft
        </span>
      </div>
      <div className="lp-window__body">
        <aside className="lp-win-sidebar">
          <div className="lp-win-sidebar__head">
            <span className="lp-mark" aria-hidden="true" />
            nakedstack
          </div>
          <p className="lp-win-sidebar__label">Preferiti</p>
          <div className="lp-win-tree">
            <div className="lp-win-tree__item">
              <Star size={12} weight="fill" />
              Consenso in Raft
            </div>
          </div>
          <p className="lp-win-sidebar__label">Pagine</p>
          <div className="lp-win-tree">
            <div className="lp-win-tree__item">
              <CaretRight size={12} weight="bold" />
              <TreeStructure size={12} />
              Sistemi distribuiti
            </div>
            <div className="lp-win-tree__item lp-win-tree__item--child lp-win-tree__item--active">
              <FileText size={12} />
              Consenso in Raft
            </div>
            <div className="lp-win-tree__item lp-win-tree__item--child">
              <FileText size={12} />
              Consistent hashing
            </div>
            <div className="lp-win-tree__item">
              <FileText size={12} />
              Code review
            </div>
          </div>
          <div className="lp-win-sidebar__bottom">
            <div className="lp-win-sidebar__btn lp-win-sidebar__btn--primary">
              <Plus size={13} weight="bold" />
              Nuova pagina
            </div>
            <div className="lp-win-sidebar__btn">
              <Trash size={13} />
              Cestino
            </div>
          </div>
        </aside>

        <div className="lp-win-editor">
          <p className="lp-win-crumb">Sistemi distribuiti / Consenso in Raft</p>
          <p className="lp-win-title">Consenso in Raft</p>
          <p className="lp-win-p">
            Raft separa l&apos;elezione del leader dalla replica del log: ogni
            nodo parte come follower e vota un candidato che abbia il log più
            aggiornato. Il termine corrente impedisce a un leader vecchio di
            sovrascrivere quello nuovo.
          </p>
          <p className="lp-win-h">Come funziona</p>
          <div className="lp-win-callout">
            Il leader coordina il log; i follower lo replicano e rispondono al
            heartbeat.
          </div>
          <div className="lp-win-code">
            <span className="c">// elezione del leader</span>
            <br />
            <span className="k">if</span> term &gt; currentTerm {"{"}
            <br />
            &nbsp;&nbsp;state = follower
            <br />
            &nbsp;&nbsp;votedFor = null
            <br />
            {"}"}
          </div>
          <ul className="lp-win-list">
            <li>Termine corrente e indice del log</li>
            <li>Quorum: la maggioranza dei nodi</li>
            <li>Heartbeat: il leader conferma il ruolo</li>
          </ul>
        </div>

        <div className="lp-win-chat">
          <div className="lp-win-chat__head">
            <Sparkle size={14} weight="fill" />
            Assistente AI
          </div>
          <div className="lp-win-chat__body">
            <div className="lp-win-msg lp-win-msg--user">
              Come funziona il consenso in Raft?
            </div>
            <div className="lp-win-msg lp-win-msg--bot">
              Un leader raccoglie i voti, replica il log e coordina i nodi. Se
              non risponde, i follower eleggono un nuovo termine.
              <div className="lp-win-srcs">
                <span className="lp-win-src">Pagina: Consenso in Raft</span>
                <span className="lp-win-src">Mappa: Sistemi distribuiti</span>
              </div>
            </div>
            <div className="lp-win-msg lp-win-msg--user">
              Aggiungi un esempio di elezione.
            </div>
            <div className="lp-win-msg lp-win-msg--bot">
              Tre nodi, termine 4: il candidato chiede il voto, due rispondono
              sì e diventa leader.
            </div>
          </div>
          <div className="lp-win-chat__input">
            <span>Scrivi una domanda…</span>
            <span className="lp-win-chat__send" aria-hidden="true">
              <PaperPlaneRight size={12} weight="fill" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
