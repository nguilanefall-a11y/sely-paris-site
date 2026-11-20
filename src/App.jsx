import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import i18n from './i18n';
import { initGeoLanguageDetection } from './lib/geoDetector';
import PortalPage from './pages/PortalPage';
import PublicSite from './PublicSite';
import ReservationSuccessPage from './pages/ReservationSuccessPage';
import PageLoader from './components/PageLoader';
import JournalLayout from './JournalLayout';
import JournalHubPage from './pages/JournalHubPage';
import JournalArticlePage from './pages/JournalArticlePage';

import GoogleAuthPage from './pages/GoogleAuthPage';
import GoogleCallbackPage from './pages/GoogleCallbackPage';

const AdminRouter = lazy(() => import('./admin/AdminRouter'));

function App() {
  useEffect(() => {
    initGeoLanguageDetection(i18n);
  }, []);

  return (
    <BrowserRouter>
      <PageLoader />
      <Routes>
        <Route path="/" element={<Navigate to="/paris" replace />} />
        <Route path="/portal" element={<PortalPage />} />
        <Route path="/auth/google" element={<GoogleAuthPage />} />
        <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />
        <Route path="/reservation-succes" element={<ReservationSuccessPage />} />
        <Route path="/confirmation-devis" element={<ReservationSuccessPage />} />
        <Route path="/devis-confirme" element={<ReservationSuccessPage />} />
        <Route path="/voyages" element={<Navigate to="/paris/voyages" replace />} />
        <Route path="/compte" element={<Navigate to="/paris/compte" replace />} />
        <Route path="/vehicules" element={<Navigate to="/paris/vehicules" replace />} />
        <Route path="/excellence" element={<Navigate to="/paris/excellence" replace />} />
        <Route path="/contact" element={<Navigate to="/paris/contact" replace />} />
        <Route path="/reserver" element={<Navigate to="/paris/reserver" replace />} />
        <Route path="/securite-privee" element={<Navigate to="/paris/securite-privee" replace />} />
        <Route path="/protection-rapprochee" element={<Navigate to="/paris/securite-privee" replace />} />
        <Route path="/chauffeur-dedie" element={<Navigate to="/paris/chauffeur-dedie" replace />} />

        {/* Le Journal SEO Hub & Article Routes */}
        <Route path="/journal" element={<JournalLayout><JournalHubPage /></JournalLayout>} />
        <Route path="/journal/:slug" element={<JournalLayout><JournalArticlePage /></JournalLayout>} />
        <Route path="/fr/journal" element={<JournalLayout><JournalHubPage /></JournalLayout>} />
        <Route path="/fr/journal/:slug" element={<JournalLayout><JournalArticlePage /></JournalLayout>} />
        <Route path="/en/journal" element={<JournalLayout><JournalHubPage /></JournalLayout>} />
        <Route path="/en/journal/:slug" element={<JournalLayout><JournalArticlePage /></JournalLayout>} />
        <Route path="/es/journal" element={<JournalLayout><JournalHubPage /></JournalLayout>} />
        <Route path="/es/journal/:slug" element={<JournalLayout><JournalArticlePage /></JournalLayout>} />
        <Route path="/ar/journal" element={<JournalLayout><JournalHubPage /></JournalLayout>} />
        <Route path="/ar/journal/:slug" element={<JournalLayout><JournalArticlePage /></JournalLayout>} />

        {/* Admin Backoffice Routes */}
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={<div style={{ minHeight: '100vh', background: '#0a0a0a' }} />}>
              <AdminRouter />
            </Suspense>
          }
        />
        <Route
          path="/sely-office/*"
          element={
            <Suspense fallback={<div style={{ minHeight: '100vh', background: '#0a0a0a' }} />}>
              <AdminRouter />
            </Suspense>
          }
        />

        <Route path="/:city/*" element={<PublicSite />} />
        {/* Fallback to /paris if invalid path */}
        <Route path="*" element={<Navigate to="/paris" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
