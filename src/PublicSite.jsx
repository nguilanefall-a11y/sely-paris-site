import React, { useEffect } from 'react';
import { Routes, Route, useLocation, useParams, Navigate } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingActions from './components/FloatingActions';
import SmoothScroll from './components/SmoothScroll';
import AmbientGleam from './components/AmbientGleam';

import HomePage from './pages/HomePage';
import ExcellencePage from './pages/ExcellencePage';
import ContactPage from './pages/ContactPage';
import VehiclesPage from './pages/VehiclesPage';
import ReservationPage from './pages/ReservationPage';
import SpecialRequestPage from './pages/SpecialRequestPage';
import ReservationSuccessPage from './pages/ReservationSuccessPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import LegalPage from './pages/LegalPage';
import JournalHubPage from './pages/JournalHubPage';
import JournalArticlePage from './pages/JournalArticlePage';
import VoyagesPage from './pages/VoyagesPage';
import SecurityPage from './pages/SecurityPage';
import DedicatedChauffeurPage from './pages/DedicatedChauffeurPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);
  return null;
}

function PublicSite() {
  const { city } = useParams();
  const location = useLocation();
  const validCities = ['paris', 'bordeaux', 'french-riviera', 'london', 'suisse', 'usa', 'italie', 'uae'];

  if (!validCities.includes(city)) {
    return <Navigate to="/paris" replace />;
  }

  const isHome = location.pathname === `/${city}` || location.pathname === `/${city}/` || location.pathname.includes('/voyages');
  const isTunnel = location.pathname.includes('/reserver');
  const isVoyages = location.pathname.includes('/voyages') || location.pathname.includes('/compte');

  useEffect(() => {
    const cityTitles = {
      paris: 'SELY | Chauffeur Privé Paris & Île-de-France',
      uae: 'SELY Dubaï | Chauffeur Privé de Prestige à Dubaï & Émirats',
      'french-riviera': 'SELY Riviera | Chauffeur Privé Côte d’Azur, Cannes & Monaco',
      london: 'SELY London | Private Chauffeur Service in London',
      suisse: 'SELY Suisse | Chauffeur Privé Genève, Zurich & Courchevel',
      italie: 'SELY Italia | Chauffeur Privé Milan, Côme & Rome',
      bordeaux: 'SELY Bordeaux | Chauffeur Privé & Wine Tours',
      usa: 'SELY USA | Private Chauffeur Service New York, Miami & LA',
    };
    if (!location.pathname.includes('/chauffeur-dedie') && !location.pathname.includes('/journal/')) {
      document.title = cityTitles[city] || cityTitles.paris;
    }
  }, [city, location.pathname]);

  return (
    <SmoothScroll>
      <div className="app-container">
        <AmbientGleam />
        <ScrollToTop />
        {!isTunnel && !isVoyages && <Navbar isHome={isHome} />}
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/excellence" element={<ExcellencePage />} />
            <Route path="/vehicules" element={<VehiclesPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/reserver" element={<ReservationPage />} />
            <Route path="/voyages" element={<HomePage initialTab="voyages" />} />
            <Route path="/compte" element={<VoyagesPage defaultView="account" />} />
            <Route path="/demande-specifique" element={<SpecialRequestPage />} />
            <Route path="/securite-privee" element={<SecurityPage />} />
            <Route path="/chauffeur-dedie" element={<DedicatedChauffeurPage />} />
            <Route path="/reservation-succes" element={<ReservationSuccessPage />} />
            <Route path="/confirmation-devis" element={<ReservationSuccessPage />} />
            <Route path="/devis-confirme" element={<ReservationSuccessPage />} />
            <Route path="/politique-de-confidentialite" element={<PrivacyPolicyPage />} />
            <Route path="/mentions-legales" element={<LegalPage />} />
            <Route path="/journal" element={<JournalHubPage />} />
            <Route path="/journal/:slug" element={<JournalArticlePage />} />
          </Routes>
        </main>
        {!isTunnel && <Footer />}
        {!isTunnel && !isVoyages && <FloatingActions />}
      </div>
    </SmoothScroll>
  );
}

export default PublicSite;
