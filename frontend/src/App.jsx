import React from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ArrowLeft, Compass } from 'lucide-react';
import Layout from './components/layout/Layout';
import { ToastProvider } from './components/ui/Toast';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import UploadPage from './pages/UploadPage';
import ContractsPage from './pages/ContractsPage';
import ContractDetailPage from './pages/ContractDetailPage';
import AnalysesPage from './pages/AnalysesPage';
import AnalysisDetailPage from './pages/AnalysisDetailPage';
import SolutionsPage from './pages/SolutionsPage';
import ApiStatusPage from './pages/ApiStatusPage';
import ContactPage from './pages/ContactPage';

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <div className="card-executive p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brass-50 text-brass-600">
          <Compass className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-serif text-4xl font-semibold text-navy-950">404</h1>
        <p className="mt-2 text-sm text-slate-600">
          The requested page does not exist in VakeelAI.
        </p>
        <Link to="/" className="btn-brass mt-7">
          <ArrowLeft className="h-4 w-4" /> Return Home
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  const location = useLocation();

  return (
    <ToastProvider>
      <Layout>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/contracts" element={<ContractsPage />} />
            <Route path="/contracts/:id" element={<ContractDetailPage />} />
            <Route path="/analyses" element={<AnalysesPage />} />
            <Route path="/analyses/:id" element={<AnalysisDetailPage />} />
            <Route path="/solutions" element={<SolutionsPage />} />
            <Route path="/api-status" element={<ApiStatusPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AnimatePresence>
      </Layout>
    </ToastProvider>
  );
}
