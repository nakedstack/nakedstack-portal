import { Suspense, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { Sidebar } from "@/components/sidebar/Sidebar";
import HeaderBar from "@/components/HeaderBar";
import { AIChatPanel } from "@/components/chat/AIChatPanel";
import { NavProvider, useNav } from "@/lib/nav-context";
import { PagesStoreProvider } from "@/lib/pages-store";
import { AssistantProvider } from "@/lib/assistant-context";

function AppShellInner({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { sidebarWidth } = useNav();
  const isHome = pathname === "/";
  const isPages = pathname.startsWith("/pages") || pathname.startsWith("/maps");
  const isFullEditor =
    isPages ||
    pathname === "/trash" ||
    pathname === "/memory" ||
    pathname === "/new";
  const showAiPanel = pathname !== "/trash" && pathname !== "/memory";

  if (isHome) {
    return <>{children}</>;
  }

  return (
    <>
      <Suspense fallback={null}>
        <Sidebar />
      </Suspense>
      <main className="main-content" style={{ marginLeft: sidebarWidth }}>
        {!isFullEditor && (
          <HeaderBar title={pathname === "/trash" ? "Cestino" : "nakedstack"} />
        )}
        {isFullEditor ? children : <div className="content">{children}</div>}
      </main>
      {showAiPanel && <AIChatPanel />}
    </>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <NavProvider>
      <PagesStoreProvider>
        <AssistantProvider>
          <AppShellInner>{children}</AppShellInner>
        </AssistantProvider>
      </PagesStoreProvider>
    </NavProvider>
  );
}
