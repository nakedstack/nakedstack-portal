# nakedstack-web

Frontend SPA di nakedstack (React 19 + Vite + React Router). Solo presentazione: nessuna logica di dominio, i dati arrivano gia pronti dal backend `nakedstack-api`.

## Stack

- React 19, Vite 7, React Router 7
- TypeScript strict
- `@xyflow/react` per le mappe concettuali, `@dnd-kit` per il riordino dei blocchi, `@phosphor-icons/react` per le icone
- Tailwind CSS per lo stile; il CSS legacy resta nel layer `base`

## Obiettivi e direzione

nakedstack e una biblioteca di conoscenza che cresce nel tempo. Il frontend deve:

- mostrare pagine, cartelle e grafici nello stesso albero;
- offrire un assistente AI globale che conosce la pagina aperta;
- mostrare in tempo reale chi sta lavorando (JEV, agenti, skill);
- mostrare domande di chiarimento con opzioni cliccabili;
- rendere le risposte con markdown, codice e tabelle;
- permettere di vedere, filtrare, eliminare e riprendere i contenuti della memoria;
- supportare blocchi tabella modificabili.

## Struttura

- `src/api.ts` — unico punto di chiamata HTTP verso `nakedstack-api`, inclusa la lettura dello streaming SSE.
- `src/components/` — shell, sidebar, editor di pagina, blocchi, chat AI, mappe concettuali, rendering.
- `src/hooks/` — hook di interazione (editor, selezione testo, AI inline, antenati, grafici).
- `src/lib/` — contesti e store di navigazione, pagine e assistente AI globale (`assistant-context.tsx`).
- `src/pages/` — route della SPA.
- `src/styles/` — Tailwind e CSS legacy.

### Componenti principali

- `components/AppShell.tsx` — shell dell'app con sidebar, header, `AssistantProvider` e `AIChatPanel` globale.
- `components/chat/AIChatPanel.tsx` — pannello AI globale: contesto pagina, cronologia, opzioni, collegamento pagina, traccia attivita.
- `components/chat/ActivityTrace.tsx` — traccia compatta delle fasi JEV, agente, sotto agente e skill.
- `components/chat/AiTriggerButton.tsx` — pulsante flottante per aprire l'assistente.
- `components/page-editor/PageEditor.tsx` — editor di pagina con anteprima AI e applicazione modifiche.
- `components/page-editor/blocks/TableBlock.tsx` — blocco tabella con celle modificabili.
- `components/page-editor/registry.ts` — registro dei componenti blocco e delle etichette.
- `components/page-editor/blockIcons.tsx` — icone dei blocchi.
- `components/page-editor/CommandMenu.tsx` — menu comandi `/` per inserire o trasformare blocchi.
- `components/sidebar/Sidebar.tsx` — albero pagine/cartelle, grafici, preferiti, memoria e cestino.
- `components/sidebar/PageTreeItem.tsx` — voce pagina/cartella con figli e grafici contenuti.
- `components/sidebar/GraphTreeItem.tsx` — voce grafico con rinomina, preferiti ed eliminazione.
- `components/rendering/RenderTree.tsx` — rendering dei nodi markdown in tema chiaro o scuro.
- `components/concept-map/` — mappa concettuale, nodi, archi, legenda, pannello nodo.
- `components/ui/` — design system condiviso (`Button`, `IconButton`, `Input`, `Chip`, `Drawer`, `Modal`, `PageLayout`, menu).

### Hook e contesti

- `lib/assistant-context.tsx` — stato globale dell'assistente: contesto pagina, `memoryId`, cronologia, streaming attivita, domande, anteprima, applicazione.
- `lib/pages-store.tsx` — albero pagine, preferiti, creazione, modifica, eliminazione.
- `lib/nav-context.tsx` — sidebar, larghezza, espansione albero.
- `hooks/usePageEditor.ts` — caricamento e mutazioni della pagina.
- `hooks/usePageAncestors.ts` — breadcrumb.
- `hooks/useInlineAI.ts` — rielaborazione inline del testo selezionato.
- `hooks/useTextSelection.ts` — selezione testo nell'editor.
- `hooks/useConceptMaps.ts` — caricamento, rinomina, preferiti ed eliminazione dei grafici.

## Configurazione

Copiare `.env.example` in `.env` e impostare:

| Variabile      | Descrizione          | Default                 |
| -------------- | -------------------- | ----------------------- |
| `VITE_API_URL` | URL base del backend | `http://localhost:5080` |

## Avvio

```powershell
npm install
npm run dev
```

La SPA e servita su `http://localhost:3000`.

Altri comandi:

```powershell
npm run build      # typecheck + build di produzione
npm run preview    # anteprima della build
npm run typecheck  # solo controllo TypeScript
```

## Route

- `/` — home
- `/pages` — pagina bianca senza pagina di dettaglio (indice pagine)
- `/pages/:id` — pagina o cartella con blocchi
- `/new` — pagina totalmente bianca per iniziare un nuovo argomento senza creare prima una pagina
- `/maps/:topicId` — mappa concettuale
- `/trash` — cestino
- `/memory` — memoria vettoriale

## Assistente AI

Il pannello AI e globale (`AIChatPanel` in `AppShell`):

- conosce la pagina aperta dalla rotta e invia `pageId` a `POST /api/ai/ask/stream`;
- se il messaggio e fuori tema rispetto alla pagina aperta, il backend dimentica la pagina e puo creare una pagina dedicata; quando viene creata, il pannello si chiude e naviga alla nuova pagina;
- cambiando pagina si conserva la conversazione della pagina precedente e si carica quella della nuova pagina; le risposte ancora in volo vengono salvate nella conversazione di origine;
- le conversazioni avviate sono mostrate come schede nella parte alta del pannello; le schede compaiono solo per le conversazioni con almeno un messaggio e cliccandole si torna alla pagina di quella conversazione;
- fuori da una pagina esistente non invia `pageId` e il Bibliotecario chiede di cosa vuole parlare;
- riceve in streaming gli eventi `step` (JEV, agenti, skill) e l'evento finale `result`;
- mostra la traccia live durante l'elaborazione e la conserva sotto ogni risposta;
- mostra domande di chiarimento con opzioni in un unico componente con checkbox (`QuestionOptions`), selezione multipla e opzione "Altro" con campo aperto;
- renderizza le risposte con `RenderTree` in tema scuro (paragrafi, grassetto, codice inline, blocchi di codice con copia, liste, tabelle);
- mostra il collegamento "Apri la pagina" quando la risposta riguarda una pagina esistente;
- conserva `memoryId` per tutta la conversazione quando si riprende un contenuto dalla memoria.

## Memoria

La pagina `/memory` mostra i contenuti indicizzati usati dall'AI:

- filtri per tipo: Tutti, Pagine, Chat, Memoria, Nodi;
- per ogni voce: tipo, titolo, anteprima espandibile/richiudibile per leggere il contenuto completo, pagina collegata, data e avviso "pagina eliminata";
- il contenuto espanso viene renderizzato con `RenderTree` (testo, grassetto, codice inline, blocchi di codice, liste e tabelle);
- eliminazione singola con conferma;
- "Pulisci orfani" per rimuovere chunk di pagine o mappe eliminate/mancanti e versioni vecchie;
- "Riprendi" per continuare l'argomento con l'assistente: non crea pagine automaticamente, propone opzioni e crea una pagina solo se richiesto; gli approfondimenti vengono integrati nel contenuto selezionato per tutte le tipologie di memoria, senza creare nuove memorie chat.

## Editor e blocchi

Nella pagina di ogni pagina e cartella viene mostrato il profilo aggiornato (`ContentProfilePanel`): sintesi, tag, temi, argomenti, parole chiave, tipi di contenuto, concetti chiave, strumenti, tecnologie, pubblico, difficolta, lingua, stato, buone pratiche, errori comuni, quando usarla, cosa non appartiene, domande aperte e prossimi passi.

Il blocco `subpage` risolve il titolo della pagina collegata dal pages store (con fallback su `block.text`) e mostra "pagina eliminata" se la destinazione non esiste piu.

Blocchi supportati: paragrafo, titolo 1/2/3, elenco puntato/numerato, sezione richiudibile, codice, separatore, citazione, sottopagina, avviso, immagine, tabella.

- I blocchi sono registrati in `registry.ts` e `blockIcons.tsx`.
- Il menu `/` (`CommandMenu`) permette di inserire o trasformare blocchi.
- `TableBlock` mostra intestazione e corpo con celle modificabili.
- L'anteprima AI (`AiPreviewOverlay`) usa gli stessi componenti in sola lettura.

## Sidebar

- Voce **Home** in cima alla sidebar, sopra la sezione Pagine: porta a `/pages` senza aprire una pagina di dettaglio.
- Sezione Preferiti.
- Sezione Pagine: albero di pagine e cartelle (`kind = folder`), con icona cartella, creazione pagina/cartella, rinomina, preferiti, eliminazione.
- "Nuova pagina" apre la pagina bianca `/new`: la pagina viene creata solo quando l'utente inizia a scrivere.
- Ogni pagina o cartella mostra i grafici contenuti (`parentPageId`).
- Sezione Grafici: elenco dei grafici con rinomina, preferiti ed eliminazione.
- L'assistente puo creare cartelle, spostare pagine/cartelle/grafici e riorganizzare la biblioteca; la sidebar si aggiorna con l'albero restituito dal backend.
- Voci Memoria e Cestino in fondo.

## Regole del progetto

- Regole del frontend: `.github/copilot-instructions.md`
- Principi SOLID e qualita del codice: `.github/instructions/solid.instructions.md`
- Regole di design: `.github/instructions/design.instructions.md`
