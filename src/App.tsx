import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { ToastStack } from './components/ToastStack';
import { LarderProvider } from './context/LarderContext';
import { DashboardPage } from './pages/DashboardPage';
import { DonatePage } from './pages/DonatePage';
import { ImpactPage } from './pages/ImpactPage';
import { LandingPage } from './pages/LandingPage';
import { MatchesPage } from './pages/MatchesPage';
import { SafetyPage } from './pages/SafetyPage';

export function App() {
  return (
    <LarderProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/app"
            element={
              <AppShell>
                <DashboardPage />
              </AppShell>
            }
          />
          <Route
            path="/app/donate"
            element={
              <AppShell>
                <DonatePage />
              </AppShell>
            }
          />
          <Route
            path="/app/safety"
            element={
              <AppShell>
                <SafetyPage />
              </AppShell>
            }
          />
          <Route
            path="/app/matches"
            element={
              <AppShell>
                <MatchesPage />
              </AppShell>
            }
          />
          <Route
            path="/app/impact"
            element={
              <AppShell>
                <ImpactPage />
              </AppShell>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastStack />
      </BrowserRouter>
    </LarderProvider>
  );
}

export default App;
