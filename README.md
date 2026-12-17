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
- `src/lib/` — contesti e store di navigazione e pagine.
- `src/pages/` — route della SPA.
- `src/styles/styles.css` — unico foglio di stile globale.

## Configurazione

Copiare `.env.example` in `.env` e impostare:

| Variabile | Descrizione | Default |
|---|---|---|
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
- `/trash` — cestino

## Regole del progetto

- Regole del frontend: `.github/copilot-instructions.md`
- Principi SOLID e qualita del codice: `.github/instructions/solid.instructions.md`
