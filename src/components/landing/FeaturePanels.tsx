import { useState } from "react";
import { MagnifyingGlass, Pause, Play } from "@phosphor-icons/react";

/** Frammento chat con un ciclo di risposta e il pulsante di pausa. */
export function ChatPanel() {
  const [paused, setPaused] = useState(false);

  return (
    <div
      className={`lp-panel panel lp-panel--chat${paused ? " is-paused" : ""}`}
      aria-hidden="true"
    >
      <div className="lp-panel__msg lp-panel__msg--user">
        Come funziona il consenso in Raft?
      </div>
      <div className="lp-panel__msg lp-panel__msg--bot">
        <span className="lp-typing">
          <i />
          <i />
          <i />
        </span>
        <span className="lp-panel__answer">
          Un leader raccoglie i voti, replica il log e coordina i nodi.
        </span>
      </div>
      <button
        className="lp-pause"
        type="button"
        aria-label={
          paused ? "Riprendi animazione" : "Metti in pausa animazione"
        }
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? (
          <Play size={12} weight="fill" />
        ) : (
          <Pause size={12} weight="fill" />
        )}
      </button>
    </div>
  );
}

/** Frammento mappa: nodi e relazioni con impulsi sulle linee al passaggio del puntatore. */
export function MapPanel() {
  return (
    <div className="lp-panel panel" aria-hidden="true">
      <div className="lp-map">
        <svg viewBox="0 0 320 160" preserveAspectRatio="xMidYMid meet">
          <path className="lp-map__edge" d="M120 64 L80 36" />
          <path className="lp-map__edge" d="M200 64 L240 36" />
          <path className="lp-map__edge" d="M120 96 L80 124" />
          <path className="lp-map__edge" d="M200 96 L240 124" />
          <path className="lp-map__pulse" d="M120 64 L80 36" />
          <path className="lp-map__pulse" d="M200 64 L240 36" />
          <path className="lp-map__pulse" d="M120 96 L80 124" />
          <path className="lp-map__pulse" d="M200 96 L240 124" />

          <rect
            className="lp-map__node lp-map__node--core"
            x="100"
            y="64"
            width="120"
            height="32"
            rx="8"
          />
          <text
            className="lp-map__label lp-map__label--core"
            x="160"
            y="84"
            textAnchor="middle"
          >
            Sistemi distribuiti
          </text>

          <rect
            className="lp-map__node"
            x="16"
            y="8"
            width="88"
            height="28"
            rx="8"
          />
          <text className="lp-map__label" x="60" y="26" textAnchor="middle">
            Consenso
          </text>

          <rect
            className="lp-map__node"
            x="216"
            y="8"
            width="88"
            height="28"
            rx="8"
          />
          <text className="lp-map__label" x="260" y="26" textAnchor="middle">
            Replica
          </text>

          <rect
            className="lp-map__node"
            x="16"
            y="124"
            width="88"
            height="28"
            rx="8"
          />
          <text className="lp-map__label" x="60" y="142" textAnchor="middle">
            Raft
          </text>

          <rect
            className="lp-map__node"
            x="216"
            y="124"
            width="88"
            height="28"
            rx="8"
          />
          <text className="lp-map__label" x="260" y="142" textAnchor="middle">
            Log
          </text>
        </svg>
      </div>
    </div>
  );
}

const MEMORY_ROWS = [
  { title: "Consenso in Raft", tag: "pagina" },
  { title: "Sistemi distribuiti", tag: "mappa" },
];

/** Frammento memoria: ricerca e pagine indicizzate. */
export function MemoryPanel() {
  return (
    <div className="lp-panel panel" aria-hidden="true">
      <div className="lp-memory">
        <div className="lp-memory__search">
          <MagnifyingGlass size={13} />
          Cerca nelle pagine indicizzate
        </div>
        {MEMORY_ROWS.map((row) => (
          <div key={row.title} className="lp-memory__row">
            <span>{row.title}</span>
            <span className="lp-memory__tag">{row.tag}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Frammento editor: blocchi di testo, codice e callout. */
export function EditorPanel() {
  return (
    <div className="lp-panel panel" aria-hidden="true">
      <div className="lp-blocks">
        <p className="lp-blocks__h">Come funziona</p>
        <div className="lp-blocks__callout">
          Termine corrente e indice del log decidono chi vince l&apos;elezione.
        </div>
        <div className="lp-blocks__code">
          if term &gt; currentTerm {"{"} state = follower {"}"}
        </div>
      </div>
    </div>
  );
}
