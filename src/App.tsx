import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AppShell from "./components/AppShell";
import HomePage from "./pages/HomePage";
import PagesIndex from "./pages/PagesIndex";
import PageRoute from "./pages/PageRoute";
import TrashPage from "./pages/TrashPage";
import MemoryPage from "./pages/MemoryPage";
import NewPageRoute from "./pages/NewPageRoute";
const ConceptMapPage = lazy(() => import("./pages/ConceptMapPage"));

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/pages" element={<PagesIndex />} />
        <Route path="/pages/:id" element={<PageRoute />} />
        <Route path="/new" element={<NewPageRoute />} />
        <Route
          path="/maps/:topicId"
          element={
            <Suspense fallback={null}>
              <ConceptMapPage />
            </Suspense>
          }
        />
        <Route path="/trash" element={<TrashPage />} />
        <Route path="/memory" element={<MemoryPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
