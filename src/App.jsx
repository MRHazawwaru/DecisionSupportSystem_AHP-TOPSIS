import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { useAuth } from './hooks/useAuth';

// Components
import Layout from './components/Layout';

// Pages (Kita import dulu, nanti kita buat filenya satu per satu)
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SimulationPage from './pages/SimulationPage';
import AhpPage from './pages/AhpPage';
import AlternativesPage from './pages/AlternativesPage';
import CriteriaPage from './pages/CriteriaPage';
import ParameterPage from './pages/ParameterPage';
import MasterRiPage from './pages/MasterRiPage';
import PeriodPage from './pages/PeriodPage';
import HistoryPage from './pages/HistoryPage';
import DashboardPage from './pages/DashboardPage';
// Placeholder untuk halaman yang belum dibuat isinya
// const DashboardPage = () => <div className="p-4"><h1>Dashboard Infografis (Coming Soon)</h1></div>;
// const AlternativesPage = () => <div className="p-4"><h1>CRUD Data SaaS (Coming Soon)</h1></div>;
// const AhpPage = () => <div className="p-4"><h1>Matriks AHP (Coming Soon)</h1></div>;
// const MasterRiPage = () => <div className="p-4"><h1>Master Indeks Random (Coming Soon)</h1></div>;
// const CriteriaPage = () => <div className="p-4"><h1>Master Kriteria (Coming Soon)</h1></div>;

// Komponen Pelindung Rute (Auth Guard)
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }
  
  if (!user) return <Navigate to="/login" replace />;
  
  return children;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes (Harus Login & Pakai Layout) */}
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            {/* Redirect root ke dashboard */}
            <Route index element={<Navigate to="/dashboard" replace />} />
            
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="simulation" element={<SimulationPage />} />
            <Route path="alternatives" element={<AlternativesPage />} />
            <Route path="ahp" element={<AhpPage />} />
            <Route path="master-ri" element={<MasterRiPage />} />
            <Route path="criteria" element={<CriteriaPage />} />
            <Route path="parameter" element={<ParameterPage />} />
            <Route path="period" element={<PeriodPage />} />
            <Route path="history" element={<HistoryPage />} />
          </Route>

          {/* Fallback 404 */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}