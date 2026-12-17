import { Suspense, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { Sidebar } from "@/components/sidebar/Sidebar";
import HeaderBar from "@/components/HeaderBar";
import { NavProvider, useNav } from "@/lib/nav-context";
import { PagesStoreProvider } from "@/lib/pages-store";

function AppShellInner({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { sidebarWidth } = useNav();
  const isHome = pathname === "/";
  const isPages = pathname.startsWith("/pages") || pathname.startsWith("/maps");
  const isFullEditor = isPages || pathname === "/trash";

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
    </>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <NavProvider>
      <PagesStoreProvider>
        <AppShellInner>{children}</AppShellInner>
      </PagesStoreProvider>
    </NavProvider>
  );
}
