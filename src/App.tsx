import { Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './components/AppShell';
import HomePage from './pages/HomePage';
import PagesIndex from './pages/PagesIndex';
import PageRoute from './pages/PageRoute';
import TrashPage from './pages/TrashPage';

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/pages" element={<PagesIndex />} />
        <Route path="/pages/:id" element={<PageRoute />} />
        <Route path="/trash" element={<TrashPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
