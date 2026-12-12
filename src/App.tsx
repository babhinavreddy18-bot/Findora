import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ToastProvider } from './context/ToastContext';
import { AppShell } from './components/layout/AppShell';
import { RequireAuth } from './components/auth/RequireAuth';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { ReportItemPage } from './pages/ReportItemPage';
import { BrowseItemsPage } from './pages/BrowseItemsPage';
import { ItemDetailPage } from './pages/ItemDetailPage';
import { AIMatchesPage } from './pages/AIMatchesPage';
import { VerificationPage } from './pages/VerificationPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { SettingsPage } from './pages/SettingsPage';
import { HelpPage } from './pages/HelpPage';

function ProtectedPage({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <AppShell>{children}</AppShell>
    </RequireAuth>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppProvider>
          <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/login" element={<Navigate to="/auth" replace />} />
          <Route path="/signup" element={<Navigate to="/auth?mode=signup" replace />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedPage>
                <DashboardPage />
              </ProtectedPage>
            }
          />
          <Route
            path="/report"
            element={
              <ProtectedPage>
                <ReportItemPage />
              </ProtectedPage>
            }
          />
          <Route
            path="/browse"
            element={
              <ProtectedPage>
                <BrowseItemsPage />
              </ProtectedPage>
            }
          />
          <Route
            path="/browse/:id"
            element={
              <ProtectedPage>
                <ItemDetailPage />
              </ProtectedPage>
            }
          />
          <Route
            path="/matches"
            element={
              <ProtectedPage>
                <AIMatchesPage />
              </ProtectedPage>
            }
          />
          <Route
            path="/verify"
            element={
              <ProtectedPage>
                <VerificationPage />
              </ProtectedPage>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedPage>
                <AdminDashboardPage />
              </ProtectedPage>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedPage>
                <SettingsPage />
              </ProtectedPage>
            }
          />
          <Route
            path="/help"
            element={
              <ProtectedPage>
                <HelpPage />
              </ProtectedPage>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </AppProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
