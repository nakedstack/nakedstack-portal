import { Link } from "react-router-dom";

/** Testata del workspace: solo il nome dell'applicazione, senza logo. */
export function WorkspaceHeader() {
  return (
    <Link to="/" className="workspace-header" aria-label="Torna alla home">
      <span className="workspace-header__name">nakedstack</span>
    </Link>
  );
}