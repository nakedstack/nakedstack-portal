# nakedstack-web — Project Rules

## No Emoji
Non usare mai emoji nel codice, nei commenti, nei commit message, nei testi UI, nei nomi di file o in qualsiasi altro contenuto del progetto. Usa testo semplice.

## Naming
- Il nome dell'applicazione e **nakedstack** (tutto minuscolo).
- Package name: `nakedstack`

## Architettura
- `nakedstack-web` e solo presentazione: React 19 + Vite + React Router (SPA).
- Il backend e `nakedstack-api` (ASP.NET Core, C#): tutte le API, il database, l'AI, il layout delle mappe e l'interpretazione del markdown stanno li.
- I tipi condivisi stanno nella libreria `nakedstack-contracts` (repository dedicato).

## Regola fondamentale: nessuna logica nel web
- Nel web NON devono esistere logiche di dominio ne conversioni di dati.
- I componenti ricevono dal backend dati gia pronti al rendering (es. `RenderNode`, `FlowNode`, `FlowEdge`, `AiPreview`) e si limitano a mapparli su elementi HTML.
- Le uniche logiche ammesse sono di interazione UI: stato locale di apertura/chiusura, selezione, hover, focus, drag.
- Le chiamate HTTP stanno solo in `src/api.ts`; nessun componente chiama `fetch` direttamente.

## Stile
- Tema ispirato a DigitalOcean.
- Font: Space Grotesk (testo), JetBrains Mono (codice).
- Usa CSS puro (niente SCSS, niente preprocessori): un unico foglio globale `src/styles/styles.css`, importato da `src/main.tsx`.
- Non creare un file di stile per pagina o per componente: gli stili si aggiungono al foglio unico.
- I colori di riferimento sono documentati in `src/pages/DesignSystemPage.tsx` (palette DigitalOcean).

## Regole generali
- Non aggiungere package npm senza prima chiedere conferma.
- Mantieni il codice pulito e ben organizzato.
- TypeScript strict.

## Principi SOLID (obbligatori)
- **Sostituisci** funzioni e metodi che richiedono riscrittura, non lasciarli parzialmente adattati.
- **Rimuovi** il codice inutilizzato (variabili, import, funzioni, tipi).
- **Correggi** le funzioni non-SOLID che incontri durante il lavoro.
- Vedi `.github/instructions/solid.instructions.md`.

## Commenti
- Scrivi tutti i commenti sempre in italiano.

## Convenzioni del progetto
- Se emergono nuovi pattern architetturali, aggiorna questo file.
