import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCity } from '../hooks/useCity';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Phone } from 'lucide-react';
import CitySelector from './CitySelector';
import LanguageSelector from './LanguageSelector';
import styles from './Navbar.module.css';

export default function Navbar({ isHome }) {
  const { city, getCityPath, t, i18n } = useCity();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  const navClass = `${styles.header} ${scrolled || !isHome || mobileMenuOpen ? styles.solid : styles.transparent}`;

  const links = [
    { to: getCityPath('/vehicules'), label: t('nav.vehicules', 'Flotte') },
    { to: getCityPath('/excellence'), label: t('nav.excellence', 'Services') },
    { to: getCityPath('/voyages'), label: t('nav.voyages', 'Voyages') },
    { to: getCityPath('/contact'), label: t('nav.contact', 'Contact') },
  ];

  const getCityLogoLabel = (c) => {
    if (c === 'french-riviera') return 'RIVIERA';
    if (c === 'uae') return 'DUBAÏ';
    return c.toUpperCase();
  };

  const isHomeTop = isHome && !scrolled && !mobileMenuOpen;

  return (
    <>
      <header className={`${navClass} ${isHomeTop ? styles.homeTop : ''}`}>
        {isHomeTop ? (
          <div className={styles.homeTopBar}>
            <span className={styles.homeWelcomeText}>
              {t('common.welcome', 'Bienvenue')}
            </span>
            <div className={styles.homeTopActions}>
              <LanguageSelector variant="homeHero" />
              <button
                type="button"
                aria-label="Ouvrir le menu"
                className={styles.mobileMenuToggleHome}
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu size={26} strokeWidth={1.8} color="#ffffff" />
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.headerInner}>
            <div className={styles.logoContainer}>
              <Link to={getCityPath('/')} className={styles.logoLink}>
                <span className={styles.logoMark}>S</span>
                <div className={styles.logoText}>
                  SELY<br/><span>{getCityLogoLabel(city)}</span>
                </div>
              </Link>
            </div>

            <nav className={styles.nav} aria-label="Navigation principale">
              {links.map((link) => (
                <Link key={link.to} to={link.to} className={location.pathname === link.to ? styles.active : ''}>
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className={styles.headerActions}>
              <a
                href={t('footer.phone_link', t('contact.phone_link', 'tel:+33184805676'))}
                className={styles.phoneBadge}
                dir="ltr"
              >
                <Phone size={13} />
                <span>{t('footer.phone', t('contact.phone', '+33 1 84 80 56 76'))}</span>
              </a>

              <div className={styles.desktopUtilityGroup}>
                <span className={styles.verticalDivider} aria-hidden="true" />
                <CitySelector />
                <LanguageSelector />
                <Link to={getCityPath('/reserver')} className={styles.ctaButtonSolid}>
                  {t('nav.book_service', 'Réservez votre service')}
                </Link>
              </div>

              <button
                type="button"
                aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
                aria-expanded={mobileMenuOpen}
                className={styles.mobileMenuToggle}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
              </button>
            </div>
          </div>
        )}
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={styles.mobileNav}
          >
            {links.map((link) => (
              <Link key={link.to} to={link.to} className={location.pathname === link.to ? styles.active : ''}>
                {link.label}
              </Link>
            ))}
            <Link to={getCityPath('/reserver')} className={styles.mobileCta}>{t('nav.book_service', 'Réservez votre service')}</Link>
            <div className={styles.mobileActions}>
              <CitySelector />
              <LanguageSelector variant="mobileFull" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
