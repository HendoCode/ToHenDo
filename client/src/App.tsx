import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth.ts";
import { AppShell } from "./components/layout/AppShell.tsx";
import { LoginPage } from "./pages/LoginPage.tsx";
import { DashboardPage } from "./pages/DashboardPage.tsx";
import { CalendarPage } from "./pages/CalendarPage.tsx";
import { KanbanPage } from "./pages/KanbanPage.tsx";
import { EnvelopesPage } from "./pages/EnvelopesPage.tsx";
import { AccountsPage } from "./pages/AccountsPage.tsx";
import { ImportPage } from "./pages/ImportPage.tsx";

export default function App() {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-950">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (!user) return <LoginPage />;

  return (
    <AppShell user={user} onLogout={logout}>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/kanban" element={<KanbanPage />} />
        <Route path="/envelopes" element={<EnvelopesPage />} />
        <Route path="/accounts" element={<AccountsPage />} />
        <Route path="/import" element={<ImportPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
