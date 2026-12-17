import { Link } from "react-router-dom";
import { StackSimple } from "@phosphor-icons/react";

/** Testata del workspace: il logo riporta alla landing page. */
export function WorkspaceHeader() {
  return (
    <Link to="/" className="workspace-header" aria-label="Torna alla home">
      <div className="workspace-header__avatar" aria-hidden>
        <StackSimple size={16} weight="bold" />
      </div>
      <span className="workspace-header__name">nakedstack</span>
    </Link>
  );
}
