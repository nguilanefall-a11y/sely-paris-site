import React from 'react';
import { Link } from 'react-router-dom';
import { useCity } from '../hooks/useCity';
import { Phone, Mail, MapPin, Shield } from 'lucide-react';
import styles from './Footer.module.css';

export default function Footer() {
  const { getCityPath, t } = useCity();
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.grid}>
          <div className={styles.brandCol}>
            <div className={styles.logoContainer}>
              <span className={styles.logoMark}>S</span>
              <h3 className={styles.brandName}>SELY</h3>
            </div>
            <p className={styles.brandSlogan}>{t('footer.slogan')}</p>
          </div>
          
          <div className={styles.linksCol}>
            <h4>{t('footer.col1')}</h4>
            <ul>
              <li><Link to={getCityPath('/vehicules')}>{t('nav.fleet')}</Link></li>
              <li><Link to={getCityPath('/excellence')}>{t('nav.excellence')}</Link></li>
              <li><Link to={getCityPath('/securite-privee')}>{t('nav.security', 'Sécurité Privée')}</Link></li>
              <li><Link to={getCityPath('/chauffeur-dedie')}>{t('nav.dedicated_chauffeur', 'Chauffeur dédié')}</Link></li>
              <li><Link to={getCityPath('/contact')}>{t('nav.contact')}</Link></li>
            </ul>
          </div>
          
          <div className={styles.contactCol}>
            <h4>{t('footer.col2_contact', 'Contact')}</h4>
            <div className={styles.contactItem}>
              <Phone size={16} className={styles.contactIcon} />
              <a href={t('footer.phone_link', t('contact.phone_link', 'tel:+33184805676'))}>{t('footer.phone', t('contact.phone', '+33 1 84 80 56 76'))}</a>
            </div>
            <div className={styles.contactItem}>
              <Mail size={16} className={styles.contactIcon} />
              <a href={t('contact.email_link', 'mailto:direction@sely.pro')}>{t('contact.email', 'direction@sely.pro')}</a>
            </div>
            <div className={styles.contactItem}>
              <MapPin size={16} className={styles.contactIcon} />
              <span>{t('contact.location', 'Paris & Île-de-France')}</span>
            </div>
          </div>
        </div>
        
        <div className={styles.cnapsMentionRow}>
          <div className={styles.cnapsBadge}>
            <Shield size={13} />
            <span>CNAPS</span>
          </div>
          <p className={styles.cnapsMentionText}>
            {t(
              'footer.cnaps_mention',
              'Protection rapprochée & sécurité privée : Dirigeant agréé CNAPS (Conseil National des Activités Privées de Sécurité) conformément au Code de la sécurité intérieure.'
            )}
          </p>
          <Link to={getCityPath('/securite-privee')} className={styles.cnapsLink}>
            {t('footer.cnaps_link', 'Consulter le département sécurité →')}
          </Link>
        </div>

        <div className={styles.bottomBar}>
          <div className={styles.copyright}>
            &copy; {currentYear} {t('footer.rights')}
            <span className={styles.separator}>|</span>
            <Link to="/journal" className={styles.privacyLink}>{t('footer.journal', 'Le Journal')}</Link>
            <span className={styles.separator}>|</span>
            <Link to={getCityPath('/mentions-legales')} className={styles.privacyLink}>{t('footer.legal_notices', 'Mentions Légales & Licence VTC')}</Link>
            <span className={styles.separator}>|</span>
            <Link to={getCityPath('/politique-de-confidentialite')} className={styles.privacyLink}>{t('footer.privacy_policy')}</Link>
          </div>

        </div>
      </div>
    </footer>
  );
}
