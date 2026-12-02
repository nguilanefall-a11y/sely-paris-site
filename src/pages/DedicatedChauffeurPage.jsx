import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Phone,
  MessageSquare,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { useCity } from '../hooks/useCity';
import { getFormAccessKey } from '../lib/formRouting';
import { notificationEmailService } from '../services/notificationEmailService';
import { DUBAI_VEHICLE_IMAGES, DUBAI_PAGE_MEDIA } from '../lib/cityMedia';
import {
  trackPhoneCall,
  trackWhatsAppClick,
  trackQuoteConversion
} from '../lib/googleAds';
import styles from './DedicatedChauffeurPage.module.css';

const MONTHLY_PLANS = [
  {
    id: 'semaine-affaires',
    roman: 'Formule I',
    name: 'Semaine Affaires',
    rhythm: 'Du lundi au vendredi · 5 jours / semaine · Amplitude 10h / jour',
    priceLabel: 'Forfait mensuel fixe HT',
    priceValue: 'Sur étude d’amplitude',
    featured: false,
    items: [
      'Un chauffeur titulaire dédié, formé à vos habitudes et itinéraires',
      'Véhicule de prestige au choix, carburant, assurance et entretien inclus',
      'Lavage, préparation quotidienne de l’habitacle et presse du jour',
      'Remplacement garanti sous 1 heure (chauffeur binôme et véhicule identique)',
      'Facturation mensuelle unique société, 100 % déductible'
    ]
  },
  {
    id: 'direction-integrale',
    roman: 'Formule II · Recommandée',
    name: 'Direction Intégrale',
    rhythm: '6 ou 7 jours / semaine · Soirées, dîners et week-ends inclus',
    priceLabel: 'Forfait mensuel fixe HT',
    priceValue: 'Sur étude d’amplitude',
    featured: true,
    items: [
      'Chauffeur titulaire + binôme attitré pour couvrir toutes les amplitudes',
      'Véhicule principal au choix + accès ponctuel à un van Classe V ou SUV',
      'Coordination directe avec votre assistante de direction et suivi d’agenda',
      'Accueil aéroports, gares et terminaux aviation privée (Le Bourget)',
      'Accompagnement possible du conjoint, de la famille et des invités VIP',
      'Clause de confidentialité (NDA) et option sécurité CNAPS intégrable'
    ]
  },
  {
    id: 'sur-mesure-direction',
    roman: 'Formule III',
    name: 'Sur-Mesure & Family Office',
    rhythm: 'Contrat annuel ou pluriannuel · Multi-véhicules ou multi-sites',
    priceLabel: 'Tarification dédiée',
    priceValue: 'Cahier des charges privé',
    featured: false,
    items: [
      'Mise à disposition d’un ou plusieurs véhicules (direction, COMEX, famille)',
      'Couverture Paris, Île-de-France, Côte d’Azur, Genève et Londres',
      'Chauffeur de sécurité et dispositif CNAPS sur demande permanente ou ponctuelle',
      'Interlocuteur unique à la Direction SELY joignable 24h/24 et 7j/7',
      'Reporting mensuel détaillé adapté aux exigences de la direction financière'
    ]
  }
];

const FLEET_CHOICES = [
  {
    num: '01',
    id: 'Mercedes-Benz Classe S',
    category: 'Berline de Présidence',
    name: 'Mercedes-Benz Classe S',
    desc: 'La référence des conseils d’administration. Silence d’habitacle remarquable, suspension pneumatique et espace arrière pensé pour travailler ou préparer un rendez-vous.',
    image: '/sclass-main-new.jpg',
    specs: ['3 passagers', 'Wi-Fi privé', 'Vitrage surteinté']
  },
  {
    num: '02',
    id: 'Mercedes-Maybach Classe S',
    category: 'Haute Direction',
    name: 'Mercedes-Maybach Classe S',
    desc: 'Empattement allongé, sièges inclinables First Class, tablettes aviation et insonorisation acoustique poussée pour les agendas les plus exigeants.',
    image: '/maybach-paris-luxury.jpg',
    specs: ['3 passagers', 'Salon First Class', 'Tablettes bureau']
  },
  {
    num: '03',
    id: 'Mercedes-Benz Classe E',
    category: 'Discrétion Urbaine',
    name: 'Mercedes-Benz Classe E',
    desc: 'Sobriété, agilité dans la circulation parisienne et grand confort quotidien pour les dirigeants privilégiant une présence discrète.',
    image: '/eclass-paris-luxury.jpg',
    specs: ['3 passagers', 'Format urbain', 'Hybride rechargeable']
  },
  {
    num: '04',
    id: 'Range Rover Autobiography',
    category: 'SUV de Prestige',
    name: 'Range Rover Autobiography',
    desc: 'Assise haute, aisance en ville comme sur les longs trajets vers vos résidences de week-end ou propriétés en région.',
    image: '/range-rover-main.jpg',
    specs: ['3 à 4 passagers', 'Confort longue distance', 'Grand coffre']
  },
  {
    num: '05',
    id: 'Mercedes-Benz Classe V Salon VIP',
    category: 'Bureau Mobile & Délégation',
    name: 'Mercedes-Benz Classe V VIP',
    desc: 'Configuration face-à-face idéale pour tenir une réunion en déplacement avec vos collaborateurs ou voyager en famille avec bagages.',
    image: '/vclass-paris-luxury.jpg',
    specs: ['Jusqu’à 7 passagers', 'Salon face-à-face', '7 valises']
  },
  {
    num: '06',
    id: 'BMW i5 100% Électrique',
    category: 'Mobilité RSE / ESG',
    name: 'BMW i5 100% Électrique',
    desc: 'Silence absolu et zéro émission locale, en parfaite cohérence avec les engagements RSE et la politique carbone de votre entreprise.',
    image: '/bmw-i5-main.jpg',
    specs: ['3 passagers', '100 % Électrique', 'Conforme charte ESG']
  },
  {
    num: '07',
    id: 'Autres voitures au choix du dirigeant',
    category: 'Sourcing & Commande Sur-Mesure',
    name: 'Autres voitures au choix',
    desc: 'Berline de marque française, motorisation hybride ou électrique imposée par la politique flotte de votre groupe, ou modèle spécifique souhaité par le dirigeant : nous sourçons et mettons à votre disposition le véhicule exact de votre choix dans le cadre de votre contrat mensuel.',
    image: '/experience_chauffeur_no_watch.png',
    specs: ['Marques françaises & européennes', 'Politique flotte groupe / RSE', 'Sourcing dédié sur contrat']
  }
];

const EXECUTIVE_SERVICES = [
  {
    num: '01',
    title: 'Coordination directe avec l’Assistante de Direction',
    desc: 'Votre assistante échange directement avec le chauffeur ou notre interlocuteur dédié : partage d’agenda, ajustements d’horaires de dernière minute et gestion des imprévus sans jamais vous solliciter.'
  },
  {
    num: '02',
    title: 'Aéroports, Gares & Aviation Privée',
    desc: 'Suivi de vol en temps réel, coordination avec les FBO du Bourget, accueil personnalisé à Roissy CDG, Orly ou en gare TGV/Eurostar, et prise en charge intégrale des bagages.'
  },
  {
    num: '03',
    title: 'Habitacle configuré selon vos préférences',
    desc: 'Température exacte, presse quotidienne ou financière, eau minérale choisie, câbles multi-formats, Wi-Fi privé sécurisé et calme absolu pour vos appels confidentiels.'
  },
  {
    num: '04',
    title: 'Courses confidentielles & Intendance',
    desc: 'Remise en main propre de documents sensibles, dépôt de plis, récupération de tenues ou cadeaux d’affaires pendant vos réunions : votre chauffeur prolonge l’efficacité de votre cabinet.'
  },
  {
    num: '05',
    title: 'Famille, COMEX & Invités de marque',
    desc: 'Lorsque vous n’utilisez pas le véhicule, votre chauffeur reste disponible pour accompagner vos proches, assurer un transfert familial ou accueillir vos partenaires en visite à Paris.'
  },
  {
    num: '06',
    title: 'Continuité garantie 365 jours par an',
    desc: 'Un chauffeur titulaire connaît vos trajets par cœur. En cas de congé, d’imprévu ou de journée prolongée, un chauffeur binôme déjà briefé assure la relève sans rupture de niveau.'
  }
];

export default function DedicatedChauffeurPage() {
  const { city, getCityPath, currentCity } = useCity();
  const isDubai = city === 'uae';

  const cityFleetChoices = React.useMemo(() => {
    if (!isDubai) return FLEET_CHOICES;
    const idMap = {
      'Mercedes-Benz Classe S': DUBAI_VEHICLE_IMAGES['classe-s'],
      'Mercedes-Maybach Classe S': DUBAI_VEHICLE_IMAGES['maybach'],
      'Mercedes-Benz Classe E': DUBAI_VEHICLE_IMAGES['classe-e'],
      'Range Rover Autobiography': DUBAI_VEHICLE_IMAGES['range-rover'],
      'Mercedes-Benz Classe V Salon VIP': DUBAI_VEHICLE_IMAGES['classe-v'],
      'BMW i5 100% Électrique': DUBAI_VEHICLE_IMAGES['bmw-i5'],
      'Autres voitures au choix du dirigeant': DUBAI_PAGE_MEDIA.aboutImage,
    };
    return FLEET_CHOICES.map((v) => ({
      ...v,
      image: idMap[v.id] || v.image,
    }));
  }, [isDubai]);

  const [selectedPlan, setSelectedPlan] = useState('Direction Intégrale (6j/7 ou 7j/7)');
  const [activeVehicleIdx, setActiveVehicleIdx] = useState(0);
  const [selectedVehicle, setSelectedVehicle] = useState(FLEET_CHOICES[0].id);

  const [formData, setFormData] = useState({
    role: 'Assistante de Direction',
    name: '',
    company: '',
    phone: '',
    email: '',
    customVehicle: '',
    securityOption: 'À étudier selon les déplacements',
    notes: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const activeVehicle = cityFleetChoices[activeVehicleIdx] || cityFleetChoices[0];

  useEffect(() => {
    document.title = isDubai
      ? 'Chauffeur Dédié Dirigeant à Dubaï · Forfait Mensuel | SELY Privé'
      : 'Chauffeur Dédié Dirigeant · Forfait Mensuel | SELY Privé Paris';
  }, [isDubai]);

  const scrollToForm = () => {
    const el = document.getElementById('demande-chauffeur-dedie');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectPlan = (planName) => {
    setSelectedPlan(planName);
    scrollToForm();
  };

  const handleChooseActiveVehicle = () => {
    setSelectedVehicle(activeVehicle.id);
    scrollToForm();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const vehicleSummary =
        selectedVehicle === 'Autres voitures au choix du dirigeant' && formData.customVehicle.trim()
          ? `${selectedVehicle} — ${formData.customVehicle.trim()}`
          : selectedVehicle;

      const payload = {
        access_key: getFormAccessKey(),
        subject: `Chauffeur Dédié Dirigeant [${currentCity || 'Paris'}] — ${formData.company || formData.name}`,
        from_name: `${formData.name || 'Demande Chauffeur Dédié'} (SELY Privé)`,
        replyto: formData.email,
        'Fonction': formData.role,
        'Nom & Prénom': formData.name,
        'Entreprise / Cabinet': formData.company || 'Non précisée',
        'Téléphone': formData.phone,
        'Email professionnel': formData.email,
        'Formule mensuelle': selectedPlan,
        'Véhicule souhaité': vehicleSummary,
        'Option Sécurité Privée (CNAPS)': formData.securityOption,
        'Précisions': formData.notes || '—',
        'Date de la demande': new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' }),
        'Destinataire': 'direction@sely.pro',
        'Source': 'Page Chauffeur Dédié Dirigeants'
      };

      await notificationEmailService.send(payload);

      trackQuoteConversion({ ref: `DEDIE-${Date.now().toString().slice(-6)}` });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = encodeURIComponent(
    `Bonjour SELY Privé,\n\nJe souhaite obtenir une proposition mensuelle pour un chauffeur dédié (${selectedVehicle} · ${selectedPlan}).`
  );

  return (
    <div className={styles.page}>
      {/* ── 1. HERO ÉDITORIAL (OBSIDIENNE) ── */}
      <section className={styles.heroSection}>
        <div className={styles.container}>
          <div className={styles.heroGrid}>
            <div className={styles.heroLeft}>
              <div className={styles.eyebrowRow}>
                <span className={styles.hairlineGold} />
                <span>Direction Générale · Présidence · Family Office</span>
              </div>

              <h1 className={styles.heroTitle}>
                Votre Chauffeur Dédié
                <span className={styles.heroTitleItalic}>
                  au forfait mensuel.
                </span>
              </h1>

              <p className={styles.heroLead}>
                Un chauffeur attitré qui connaît votre agenda, votre véhicule de prestige au choix,
                une coordination fluide avec votre assistante de direction et une confidentialité
                absolue — sans aucune gestion RH ni immobilisation.
              </p>

              <div className={styles.heroActions}>
                <a href="#demande-chauffeur-dedie" className={styles.btnLight}>
                  Recevoir une proposition
                  <ArrowRight size={14} />
                </a>
                <a
                  href="tel:+33184805676"
                  onClick={trackPhoneCall}
                  className={styles.btnGhostLine}
                >
                  <Phone size={14} />
                  01 84 80 56 76
                </a>
              </div>
            </div>

            <div className={styles.heroRight}>
              <div className={styles.editorialFrame}>
                <div className={styles.editorialFrameInner}>
                  <img
                    src={isDubai ? DUBAI_PAGE_MEDIA.dedicatedHero : '/sclass-main-new.jpg'}
                    alt={isDubai ? 'Mercedes Classe S avec chauffeur dédié à Dubaï' : 'Mercedes Classe S avec chauffeur dédié à Paris'}
                  />
                </div>
                <div className={styles.editorialCaption}>
                  <span>{isDubai ? 'Dubaï · Abu Dhabi · Émirats' : 'Paris · Île-de-France'}</span>
                  <span>Mise à disposition mensuelle</span>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.heroMetrics}>
            <div className={styles.metricItem}>
              <span className={styles.metricLabel}>Facturation</span>
              <span className={styles.metricValue}>Forfait mensuel HT</span>
            </div>
            <div className={styles.metricItem}>
              <span className={styles.metricLabel}>Continuité</span>
              <span className={styles.metricValue}>Garantie 365 j / an</span>
            </div>
            <div className={styles.metricItem}>
              <span className={styles.metricLabel}>Flotte</span>
              <span className={styles.metricValue}>Véhicule au choix</span>
            </div>
            <div className={styles.metricItem}>
              <span className={styles.metricLabel}>Protection</span>
              <span className={styles.metricValue}>NDA & agrément CNAPS</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. TARIF MENSUEL (IVOIRE CHAUD) ── */}
      <section className={styles.sectionIvory} id="tarif-mensuel">
        <div className={styles.container}>
          <div className={styles.sectionHeaderRow}>
            <div>
              <span className={styles.tagIvory}>
                <span className={styles.hairlineGold} />
                01 · Tarif mensuel
              </span>
              <h2 className={styles.titleIvory}>
                Des formules mensuelles claires, adaptées à votre rythme.
              </h2>
            </div>
            <p className={styles.descIvory}>
              Un contrat lisible, une facture société unique chaque mois et zéro charge
              administrative. Le forfait mensuel est ajusté avec précision selon le véhicule retenu,
              l’amplitude horaire et le nombre de jours par semaine.
            </p>
          </div>

          <div className={styles.ledgerGrid}>
            {MONTHLY_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`${styles.ledgerCol} ${plan.featured ? styles.ledgerColFeatured : ''}`}
              >
                <span className={styles.ledgerRoman}>{plan.roman}</span>
                <h3 className={styles.ledgerName}>{plan.name}</h3>
                <p className={styles.ledgerRhythm}>{plan.rhythm}</p>

                <div className={styles.ledgerPriceWrap}>
                  <span className={styles.ledgerPriceLabel}>{plan.priceLabel}</span>
                  <span className={styles.ledgerPriceVal}>{plan.priceValue}</span>
                </div>

                <ul className={styles.ledgerList}>
                  {plan.items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>

                <button
                  type="button"
                  className={styles.ledgerBtn}
                  onClick={() => {
                    const map = {
                      'semaine-affaires': 'Semaine Affaires (5j/7)',
                      'direction-integrale': 'Direction Intégrale (6j/7 ou 7j/7)',
                      'sur-mesure-direction': 'Sur-Mesure & Family Office'
                    };
                    handleSelectPlan(map[plan.id] || 'Direction Intégrale (6j/7 ou 7j/7)');
                  }}
                >
                  Étudier cette formule
                </button>
              </div>
            ))}
          </div>

          <div className={styles.comparisonRule}>
            <div>
              <h3 className={styles.comparisonHeading}>
                Externaliser plutôt que salarier un chauffeur
              </h3>
              <p className={styles.comparisonLead}>
                Pour une direction générale, l’abonnement mensuel SELY supprime l’ensemble des aléas
                opérationnels et sociaux d’un poste interne, tout en maîtrisant le budget annuel.
              </p>
            </div>
            <div className={styles.comparisonTable}>
              <div className={styles.comparisonRow}>
                <strong>Zéro gestion RH & sociale</strong>
                <span>
                  Aucun recrutement, paie, congés payés ou remplacement d’arrêt maladie à organiser.
                </span>
              </div>
              <div className={styles.comparisonRow}>
                <strong>Aucune immobilisation</strong>
                <span>
                  Entretien, pneumatiques, assurance transport de personnes et véhicule relais inclus.
                </span>
              </div>
              <div className={styles.comparisonRow}>
                <strong>Souplesse contractuelle</strong>
                <span>
                  Ajustement du véhicule ou de l’amplitude selon vos périodes d’activité et voyages.
                </span>
              </div>
              <div className={styles.comparisonRow}>
                <strong>Budget mensuel prévisible</strong>
                <span>
                  Une seule facture HT en fin de mois, directement intégrable en frais de direction.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. VÉHICULE AU CHOIX (OBSIDIENNE · SHOWCASE INTERACTIF) ── */}
      <section className={styles.sectionDark} id="vehicule-au-choix">
        <div className={styles.container}>
          <div className={styles.sectionHeaderRowDark}>
            <div>
              <span className={styles.tagDark}>
                <span className={styles.hairlineGold} />
                02 · Véhicule au choix
              </span>
              <h2 className={styles.titleDark}>
                Choisissez le véhicule qui vous ressemble.
              </h2>
            </div>
            <p className={styles.descDark}>
              Berline de présidence, salon mobile pour travailler en équipe, SUV statutaire ou
              berline 100 % électrique conforme à votre charte RSE. Tous nos véhicules sont récents
              et sans aucun marquage extérieur.
            </p>
          </div>

          <div className={styles.showcaseLayout}>
            {/* Featured Stage */}
            <div className={styles.showcaseStage}>
              <div className={styles.stageFrame}>
                <div className={styles.stageImgWrap}>
                  <img src={activeVehicle.image} alt={activeVehicle.name} />
                </div>
              </div>

              <div className={styles.stageDetails}>
                <div>
                  <span className={styles.stageCat}>{activeVehicle.category}</span>
                  <h3 className={styles.stageTitle}>{activeVehicle.name}</h3>
                  <p className={styles.stageDesc}>{activeVehicle.desc}</p>
                </div>
              </div>

              <div className={styles.stageSpecsRow}>
                <div className={styles.stageSpecsList}>
                  {activeVehicle.specs.map((spec, idx) => (
                    <span key={idx}>— {spec}</span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleChooseActiveVehicle}
                  className={styles.btnLight}
                >
                  {selectedVehicle === activeVehicle.id
                    ? 'Sélectionné · Demander le tarif'
                    : 'Choisir ce véhicule'}
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>

            {/* Clean Architectural Index */}
            <div className={styles.vehicleIndex}>
              {FLEET_CHOICES.map((veh, idx) => {
                const isActive = idx === activeVehicleIdx;
                return (
                  <button
                    key={veh.id}
                    type="button"
                    className={`${styles.vehicleIndexBtn} ${isActive ? styles.vehicleIndexBtnActive : ''}`}
                    onClick={() => {
                      setActiveVehicleIdx(idx);
                      setSelectedVehicle(veh.id);
                    }}
                  >
                    <div className={styles.indexLeft}>
                      <span className={styles.indexNum}>{veh.num}</span>
                      <div>
                        <span className={styles.indexName}>{veh.name}</span>
                        <span className={styles.indexCat}>{veh.category}</span>
                      </div>
                    </div>
                    <ArrowRight size={15} opacity={isActive ? 1 : 0.35} />
                  </button>
                );
              })}
            </div>
          </div>

          <p className={styles.fleetNote}>
            <strong>Flexibilité de flotte incluse :</strong> besoin d’un Mercedes Classe V pour un
            déplacement avec votre comité de direction ou d’un Range Rover pour un départ en
            week-end ? Nous basculons ponctuellement votre chauffeur sur le véhicule adapté sur simple
            demande de votre assistante. Tout autre modèle spécifique peut être sourcé sur contrat
            annuel.
          </p>
        </div>
      </section>

      {/* ── 4. PRESTATIONS SUPPLÉMENTAIRES (IVOIRE · INDEX ÉDITORIAL) ── */}
      <section className={styles.sectionIvory} id="prestations-dirigeants">
        <div className={styles.container}>
          <div className={styles.editorialSplit}>
            <div className={styles.editorialSticky}>
              <span className={styles.tagIvory}>
                <span className={styles.hairlineGold} />
                03 · Prestations supplémentaires
              </span>
              <h2 className={styles.titleIvory}>
                Pensé pour le dirigeant, facilité pour son assistante.
              </h2>
              <p className={styles.descIvory} style={{ marginTop: '1.25rem' }}>
                Un chauffeur dédié n’est pas seulement un conducteur : c’est un prolongement fiable
                de votre organisation quotidienne, capable d’absorber les imprévus d’un agenda
                exigeant.
              </p>
              <blockquote className={styles.editorialQuote}>
                « Ne plus jamais vérifier si la voiture est en bas, si l’horaire a bougé ou si
                l’itinéraire a été anticipé. »
              </blockquote>
            </div>

            <div className={styles.servicesList}>
              {EXECUTIVE_SERVICES.map((srv) => (
                <div key={srv.num} className={styles.serviceRow}>
                  <span className={styles.serviceNum}>{srv.num}</span>
                  <div>
                    <h3 className={styles.serviceTitle}>{srv.title}</h3>
                    <p className={styles.serviceDesc}>{srv.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. SÉCURITÉ & CONFIDENTIALITÉ (OBSIDIENNE) ── */}
      <section className={styles.sectionDark} id="securite-confidentialite">
        <div className={styles.container}>
          <div className={styles.securityGrid}>
            <div>
              <span className={styles.tagDark}>
                <span className={styles.hairlineGold} />
                04 · Sécurité & Confidentialité
              </span>
              <h2 className={styles.titleDark}>
                Discrétion absolue et protection rapprochée à la demande.
              </h2>

              <div className={styles.securityList}>
                <div className={styles.securityItem}>
                  <h3>Accord de confidentialité (NDA) systématique</h3>
                  <p>
                    La Maison SELY ainsi que votre chauffeur titulaire et son binôme signent un
                    engagement strict de confidentialité avant toute première prise en charge.
                  </p>
                </div>
                <div className={styles.securityItem}>
                  <h3>Sous-traitance déclarée, chauffeur préalablement autorisé</h3>
                  <p>
                    Transparence totale : chaque chauffeur affecté à votre direction est déclaré et
                    préalablement autorisé par vos soins. En cas de relève ou de recours ponctuel à
                    un partenaire, la sous-traitance est systématiquement déclarée et le chauffeur
                    validé en amont.
                  </p>
                </div>
                <div className={styles.securityItem}>
                  <h3>Conduite défensive & vigilance discrète</h3>
                  <p>
                    Chauffeurs sélectionnés pour leur sang-froid, leur maîtrise des itinéraires de
                    dégagement parisiens et leur attention constante aux abords des résidences et
                    sièges sociaux.
                  </p>
                </div>
                <div className={styles.securityItem}>
                  <h3>Intégration transparente d’un dispositif de sécurité</h3>
                  <p>
                    Lors d’assemblées générales, de déplacements sensibles ou de séjours en famille,
                    votre contrat peut intégrer un chauffeur de sécurité ou une escorte rapprochée
                    sans multiplier les prestataires.
                  </p>
                </div>
              </div>
            </div>

            <div className={styles.cnapsOuterFrame}>
              <div className={styles.cnapsInnerFrame}>
                <div className={styles.cnapsBadgeLine}>
                  <Shield size={15} />
                  <span>Sécurité Privée · Agrément CNAPS</span>
                </div>
                <h3 className={styles.cnapsTitle}>
                  Dirigeant agréé CNAPS & Agents de Protection Rapprochée
                </h3>
                <p className={styles.cnapsBody}>
                  Le dirigeant de SELY Privé est titulaire de l’agrément CNAPS (Conseil National des
                  Activités Privées de Sécurité). Nous vous accompagnons directement, en toute
                  légalité et discrétion, pour vos besoins de protection rapprochée (APR), de
                  chauffeurs de sécurité, de repérage d’itinéraires ou de sécurisation de vos
                  déplacements sensibles.
                </p>
                <Link to={getCityPath('/securite-privee')} className={styles.btnGhostLine}>
                  Consulter le département Sécurité Privée
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. CONTACT & PROPOSITION CONFIDENTIELLE (IVOIRE) ── */}
      <section className={styles.sectionIvory} id="demande-chauffeur-dedie">
        <div className={styles.container}>
          <div className={styles.contactGrid}>
            <div>
              <span className={styles.tagIvory}>
                <span className={styles.hairlineGold} />
                Étude personnalisée
              </span>
              <h2 className={styles.titleIvory}>
                Recevoir une proposition mensuelle sous 24 heures.
              </h2>
              <p className={styles.descIvory} style={{ marginTop: '1.25rem' }}>
                Dirigeant ou assistante de direction : échangez directement avec notre direction
                pour définir l’amplitude, le véhicule et les modalités de démarrage. Un entretien de
                présentation avec le chauffeur titulaire peut être organisé avant le début du
                contrat.
              </p>

              <div className={styles.directLines}>
                <a
                  href="tel:+33184805676"
                  onClick={trackPhoneCall}
                  className={styles.directLineItem}
                >
                  <div>
                    <span className={styles.directLabel}>Ligne Direction · 7j/7</span>
                    <span className={styles.directNumber}>01 84 80 56 76</span>
                  </div>
                  <Phone size={18} color="#937336" />
                </a>

                <a
                  href={`https://wa.me/33605827497?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={trackWhatsAppClick}
                  className={styles.directLineItem}
                >
                  <div>
                    <span className={styles.directLabel}>WhatsApp Direct · Réponse rapide</span>
                    <span className={styles.directNumber}>06 05 82 74 97</span>
                  </div>
                  <MessageSquare size={18} color="#937336" />
                </a>
              </div>
            </div>

            <div className={styles.formSheet}>
              {submitted ? (
                <div className={styles.successSheet}>
                  <h3>Votre demande est bien transmise.</h3>
                  <p>
                    Notre direction étudie vos critères ({selectedVehicle} · {selectedPlan}) et
                    revient vers vous très rapidement avec une proposition mensuelle détaillée et
                    confidentielle.
                  </p>
                  <a
                    href={`https://wa.me/33605827497?text=${whatsappText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={trackWhatsAppClick}
                    className={styles.submitBtnDark}
                    style={{ textDecoration: 'none' }}
                  >
                    Échanger directement sur WhatsApp
                  </a>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className={styles.formRow}>
                    <div className={styles.field}>
                      <label htmlFor="dedie-role">Vous êtes</label>
                      <select
                        id="dedie-role"
                        name="role"
                        value={formData.role}
                        onChange={handleChange}
                      >
                        <option value="Assistante de Direction">Assistante de Direction</option>
                        <option value="Dirigeant / Président">Dirigeant / Président</option>
                        <option value="Office Manager / Direction Générale">
                          Office Manager / Direction Générale
                        </option>
                        <option value="Family Office">Family Office</option>
                      </select>
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="dedie-company">Entreprise / Cabinet</label>
                      <input
                        id="dedie-company"
                        type="text"
                        name="company"
                        placeholder="Nom de la société"
                        value={formData.company}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className={styles.formRow}>
                    <div className={styles.field}>
                      <label htmlFor="dedie-name">Nom & Prénom *</label>
                      <input
                        id="dedie-name"
                        type="text"
                        name="name"
                        required
                        placeholder="Votre nom complet"
                        value={formData.name}
                        onChange={handleChange}
                      />
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="dedie-phone">Téléphone *</label>
                      <input
                        id="dedie-phone"
                        type="tel"
                        name="phone"
                        required
                        placeholder="+33 6 ..."
                        value={formData.phone}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="dedie-email">Email professionnel *</label>
                    <input
                      id="dedie-email"
                      type="email"
                      name="email"
                      required
                      placeholder="prenom.nom@entreprise.com"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>

                  <div className={styles.formRow}>
                    <div className={styles.field}>
                      <label htmlFor="dedie-plan">Formule mensuelle</label>
                      <select
                        id="dedie-plan"
                        value={selectedPlan}
                        onChange={(e) => setSelectedPlan(e.target.value)}
                      >
                        <option value="Semaine Affaires (5j/7)">
                          Semaine Affaires (5j/7)
                        </option>
                        <option value="Direction Intégrale (6j/7 ou 7j/7)">
                          Direction Intégrale (6j–7j/7)
                        </option>
                        <option value="Sur-Mesure & Family Office">
                          Sur-Mesure & Family Office
                        </option>
                      </select>
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="dedie-vehicle">Véhicule souhaité</label>
                      <select
                        id="dedie-vehicle"
                        value={selectedVehicle}
                        onChange={(e) => {
                          setSelectedVehicle(e.target.value);
                          const foundIdx = FLEET_CHOICES.findIndex((f) => f.id === e.target.value);
                          if (foundIdx >= 0) setActiveVehicleIdx(foundIdx);
                        }}
                      >
                        {FLEET_CHOICES.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {selectedVehicle === 'Autres voitures au choix du dirigeant' && (
                    <div className={styles.field}>
                      <label htmlFor="dedie-custom-vehicle">
                        Marque ou modèle souhaité par le dirigeant
                      </label>
                      <input
                        id="dedie-custom-vehicle"
                        type="text"
                        name="customVehicle"
                        placeholder="Ex. Berline de marque française, motorisation hybride ou électrique..."
                        value={formData.customVehicle}
                        onChange={handleChange}
                      />
                    </div>
                  )}

                  <div className={styles.field}>
                    <label htmlFor="dedie-security">Option Sécurité Privée (CNAPS)</label>
                    <select
                      id="dedie-security"
                      name="securityOption"
                      value={formData.securityOption}
                      onChange={handleChange}
                    >
                      <option value="Chauffeur dédié seul (avec NDA)">
                        Chauffeur dédié seul (avec accord de confidentialité)
                      </option>
                      <option value="À étudier selon les déplacements">
                        À étudier ponctuellement selon les déplacements
                      </option>
                      <option value="Chauffeur de sécurité / Protection rapprochée CNAPS">
                        Chauffeur de sécurité / Protection rapprochée CNAPS
                      </option>
                    </select>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="dedie-notes">
                      Précisions (horaires habituels, date de démarrage, besoins particuliers)
                    </label>
                    <textarea
                      id="dedie-notes"
                      name="notes"
                      placeholder={
                        isDubai
                          ? 'Ex. Prise en charge quotidienne Palm Jumeirah / Downtown vers DIFC, transferts réguliers DXB Al Majlis & DWC...'
                          : 'Ex. Prise en charge quotidienne Paris 8e / Neuilly vers La Défense, transferts réguliers Le Bourget...'
                      }
                      value={formData.notes}
                      onChange={handleChange}
                    />
                  </div>

                  <button type="submit" className={styles.submitBtnDark} disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 size={16} />
                        Transmission en cours...
                      </>
                    ) : (
                      <>
                        Recevoir notre proposition confidentielle
                        <ArrowRight size={14} />
                      </>
                    )}
                  </button>
                  <p className={styles.formFootnote}>
                    Réponse confidentielle et sans engagement par la Direction SELY Privé.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
