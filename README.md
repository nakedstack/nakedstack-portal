# nakedstack-web

Frontend SPA di nakedstack (React 19 + Vite + React Router). Solo presentazione: nessuna logica di dominio, i dati arrivano gia pronti dal backend `nakedstack-api`.

## Stack

- React 19, Vite 7, React Router 7
- TypeScript strict
- `@xyflow/react` per le mappe concettuali, `@dnd-kit` per il riordino dei blocchi, `@phosphor-icons/react` per le icone
- CSS puro in un unico foglio globale `src/styles/styles.css`

## Struttura

- `src/api.ts` — unico punto di chiamata HTTP verso `nakedstack-api`.
- `src/components/` — shell, sidebar, editor di pagina, blocchi, chat AI, mappe concettuali, rendering.
- `src/hooks/` — hook di interazione (editor, selezione testo, AI inline, antenati).
- `src/lib/` — contesti e store di navigazione, pagine e assistente AI globale (`assistant-context.tsx`).
- `src/pages/` — route della SPA.
- `src/styles/styles.css` — unico foglio di stile globale.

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
- `/pages` — indice pagine
- `/pages/:id` — pagina con blocchi
- `/maps/:topicId` — mappa concettuale
- `/trash` — cestino
- `/memory` — memoria vettoriale: contenuti indicizzati con filtro per tipo, eliminazione singola, pulizia degli orfani e azione "Riprendi" per ritrovare la pagina esistente o crearla dal contenuto gia presente

## Assistente AI

Il pannello AI e globale (`AIChatPanel` in `AppShell`): conosce la pagina aperta dalla rotta e invia le richieste a `POST /api/ai/ask/stream`. Il backend sceglie l'agente e il livello di dettaglio con JEV; fuori da una pagina esistente il Bibliotecario chiede di cosa vuole parlare. Quando servono chiarimenti l'assistente mostra opzioni di risposta cliccabili (`AgentQuestion`). Le skill degli agenti possono creare pagine, cartelle e grafici e aggiornare i contenuti esistenti.

Durante l'elaborazione il pannello mostra in tempo reale la traccia delle attivita (`ActivityTrace`): fasi JEV, agente scelto e skill usate. La traccia resta visibile sotto ogni risposta dell'assistente.

Le risposte dell'assistente vengono renderizzate con `RenderTree` in tema scuro (paragrafi, grassetto, codice inline, blocchi di codice con copia, liste e tabelle). Se la risposta riguarda una pagina esistente viene mostrato il collegamento "Apri la pagina".

## Regole del progetto

- Regole del frontend: `.github/copilot-instructions.md`
- Principi SOLID e qualita del codice: `.github/instructions/solid.instructions.md`
