import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Shield,
  Phone,
  MessageSquare,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { useCity } from '../hooks/useCity';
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
    roman: 'Formule II',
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
    id: 'Mercedes-Benz Classe S',
    category: 'Berline de Présidence',
    name: 'Mercedes-Benz Classe S',
    desc: 'La référence des conseils d’administration. Silence d’habitacle remarquable, suspension pneumatique et espace arrière conçu pour travailler ou préparer un rendez-vous.',
    image: '/sclass-main-new.jpg',
    specs: ['3 passagers', 'Wi-Fi privé', 'Vitrage surteinté']
  },
  {
    id: 'Mercedes-Maybach Classe S',
    category: 'Haute Direction',
    name: 'Mercedes-Maybach Classe S',
    desc: 'Empattement allongé, sièges inclinables First Class, tablettes aviation et insonorisation acoustique poussée pour les agendas les plus exigeants.',
    image: '/maybach-paris-luxury.jpg',
    specs: ['3 passagers', 'Salon First Class', 'Tablettes bureau']
  },
  {
    id: 'Mercedes-Benz Classe E',
    category: 'Discrétion Urbaine',
    name: 'Mercedes-Benz Classe E',
    desc: 'Sobriété, agilité dans la circulation parisienne et grand confort quotidien pour les dirigeants privilégiant une présence discrète.',
    image: '/eclass-paris-luxury.jpg',
    specs: ['3 passagers', 'Format urbain', 'Hybride rechargeable']
  },
  {
    id: 'Range Rover Autobiography',
    category: 'SUV de Prestige',
    name: 'Range Rover Autobiography',
    desc: 'Assise haute, aisance en ville comme sur les longs trajets vers vos résidences de week-end ou propriétés en région.',
    image: '/range-rover-main.jpg',
    specs: ['3 à 4 passagers', 'Confort longue distance', 'Grand coffre']
  },
  {
    id: 'Mercedes-Benz Classe V Salon VIP',
    category: 'Bureau Mobile & Délégation',
    name: 'Mercedes-Benz Classe V VIP',
    desc: 'Configuration face-à-face idéale pour tenir une réunion en déplacement avec vos collaborateurs ou voyager en famille avec bagages.',
    image: '/vclass-paris-luxury.jpg',
    specs: ['Jusqu’à 7 passagers', 'Salon face-à-face', '7 valises']
  },
  {
    id: 'BMW i5 100% Électrique',
    category: 'Mobilité RSE / ESG',
    name: 'BMW i5 100% Électrique',
    desc: 'Silence absolu et zéro émission locale, en parfaite cohérence avec les engagements RSE et la politique carbone de votre entreprise.',
    image: '/bmw-i5-main.jpg',
    specs: ['3 passagers', '100% Électrique', 'Conforme charte ESG']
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
  const { getCityPath, currentCity } = useCity();

  const [selectedPlan, setSelectedPlan] = useState('Direction Intégrale (6j/7 ou 7j/7)');
  const [selectedVehicle, setSelectedVehicle] = useState('Mercedes-Benz Classe S');

  const [formData, setFormData] = useState({
    role: 'Assistante de Direction',
    name: '',
    company: '',
    phone: '',
    email: '',
    securityOption: 'À étudier selon les déplacements',
    notes: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    document.title = 'Chauffeur Dédié Dirigeant · Forfait Mensuel | SELY Privé Paris';
  }, []);

  const handleSelectPlan = (planName) => {
    setSelectedPlan(planName);
    const el = document.getElementById('demande-chauffeur-dedie');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectVehicle = (vehicleName) => {
    setSelectedVehicle(vehicleName);
    const el = document.getElementById('demande-chauffeur-dedie');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        access_key: '62ebf81d-e490-449e-b2d4-bb3583ca86e0',
        subject: `Chauffeur Dédié Dirigeant [${currentCity || 'Paris'}] — ${formData.company || formData.name}`,
        from_name: formData.name || 'Demande Chauffeur Dédié',
        Fonction: formData.role,
        Nom: formData.name,
        Entreprise: formData.company || 'Non précisée',
        Telephone: formData.phone,
        Email: formData.email,
        Formule_Mensuelle: selectedPlan,
        Vehicule_Souhaite: selectedVehicle,
        Option_Securite_CNAPS: formData.securityOption,
        Precisions: formData.notes || '—',
        Source: 'Page Chauffeur Dédié Dirigeants'
      };

      await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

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
      {/* ── 1. HERO ── */}
      <section className={styles.heroSection}>
        <div className={styles.heroBackdrop}>
          <img
            src="/sclass_paris_hero.jpg"
            alt="Berline de direction Mercedes Classe S avec chauffeur dédié à Paris"
          />
        </div>
        <div className={styles.heroOverlay} />

        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>
            Direction Générale · Présidence · Family Office
          </span>
          <h1 className={styles.heroTitle}>
            Votre Chauffeur Dédié
            <span className={styles.heroTitleItalic}>
              au forfait mensuel, sans contrainte.
            </span>
          </h1>
          <p className={styles.heroSubtitle}>
            Un chauffeur attitré qui connaît votre agenda, votre véhicule de prestige au choix,
            une coordination fluide avec votre assistante de direction et une confidentialité absolue.
            Toute la sérénité d’un chauffeur de maître, sans aucune gestion RH ni immobilisation.
          </p>

          <div className={styles.heroActions}>
            <a href="#demande-chauffeur-dedie" className={styles.primaryCta}>
              Demander une proposition mensuelle
              <ArrowRight size={15} />
            </a>
            <a
              href="tel:+33184805676"
              onClick={trackPhoneCall}
              className={styles.secondaryCta}
            >
              <Phone size={15} />
              01 84 80 56 76
            </a>
          </div>

          <div className={styles.heroKeyFacts}>
            <div className={styles.keyFactItem}>
              <span className={styles.keyFactLabel}>Facturation</span>
              <span className={styles.keyFactValue}>Forfait mensuel HT</span>
            </div>
            <div className={styles.keyFactItem}>
              <span className={styles.keyFactLabel}>Continuité</span>
              <span className={styles.keyFactValue}>Garantie 365 j / an</span>
            </div>
            <div className={styles.keyFactItem}>
              <span className={styles.keyFactLabel}>Flotte</span>
              <span className={styles.keyFactValue}>Véhicule au choix</span>
            </div>
            <div className={styles.keyFactItem}>
              <span className={styles.keyFactLabel}>Protection</span>
              <span className={styles.keyFactValue}>NDA & option CNAPS</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. TARIF MENSUEL & FORMULES ── */}
      <section className={styles.section} id="tarif-mensuel">
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>01 · Tarif mensuel</span>
            <h2 className={styles.sectionTitle}>
              Des formules mensuelles claires, adaptées à votre rythme.
            </h2>
            <p className={styles.sectionDesc}>
              Un contrat lisible, une facture société unique chaque mois et zéro charge administrative.
              Le tarif mensuel est défini avec précision selon le véhicule retenu, l’amplitude horaire
              et le nombre de jours par semaine.
            </p>
          </div>

          <div className={styles.plansGrid}>
            {MONTHLY_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`${styles.planCard} ${plan.featured ? styles.planCardFeatured : ''}`}
              >
                <span className={styles.planIndex}>{plan.roman}</span>
                <h3 className={styles.planName}>{plan.name}</h3>
                <p className={styles.planRhythm}>{plan.rhythm}</p>

                <div className={styles.planPriceBlock}>
                  <span className={styles.planPriceLabel}>{plan.priceLabel}</span>
                  <span className={styles.planPriceValue}>{plan.priceValue}</span>
                </div>

                <ul className={styles.planList}>
                  {plan.items.map((item, idx) => (
                    <li key={idx}>
                      <Check size={15} className={styles.planCheck} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  className={styles.planBtn}
                  onClick={() => handleSelectPlan(`${plan.name} (${plan.rhythm.split('·')[0].trim()})`)}
                >
                  Étudier cette formule
                </button>
              </div>
            ))}
          </div>

          <div className={styles.comparisonBox}>
            <div>
              <h3 className={styles.comparisonTitle}>
                Pourquoi externaliser plutôt que salarier un chauffeur ?
              </h3>
              <p className={styles.comparisonSub}>
                Pour une direction générale, l’abonnement mensuel SELY élimine l’ensemble des aléas
                opérationnels et sociaux liés à un poste interne, tout en maîtrisant le budget annuel.
              </p>
            </div>
            <div className={styles.comparisonPoints}>
              <div className={styles.comparisonItem}>
                <strong>Zéro gestion RH & sociale</strong>
                <span>Aucun recrutement, fiches de paie, congés payés ou remplacements d’arrêt maladie à organiser.</span>
              </div>
              <div className={styles.comparisonItem}>
                <strong>Aucune immobilisation</strong>
                <span>Entretien, pneumatiques, assurance transport de personnes et véhicule relais pris en charge.</span>
              </div>
              <div className={styles.comparisonItem}>
                <strong>Souplesse contractuelle</strong>
                <span>Ajustement possible du véhicule ou de l’amplitude selon vos périodes d’activité et voyages.</span>
              </div>
              <div className={styles.comparisonItem}>
                <strong>Budget mensuel prévisible</strong>
                <span>Une seule facture HT en fin de mois, directement intégrable en frais de direction.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. VÉHICULE AU CHOIX ── */}
      <section className={styles.sectionAlt} id="vehicule-au-choix">
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>02 · Véhicule au choix</span>
            <h2 className={styles.sectionTitle}>
              Choisissez le véhicule qui vous ressemble.
            </h2>
            <p className={styles.sectionDesc}>
              Berline de présidence, salon mobile pour travailler en équipe, SUV statutaire ou
              berline 100 % électrique conforme à votre charte RSE. Tous nos véhicules sont récents,
              impeccablement entretenus et sans aucun marquage extérieur.
            </p>
          </div>

          <div className={styles.fleetGrid}>
            {FLEET_CHOICES.map((veh) => {
              const isSelected = selectedVehicle === veh.id;
              return (
                <article
                  key={veh.id}
                  className={`${styles.vehicleCard} ${isSelected ? styles.vehicleCardSelected : ''}`}
                >
                  <div className={styles.vehicleMedia}>
                    <img src={veh.image} alt={veh.name} loading="lazy" />
                  </div>
                  <div className={styles.vehicleBody}>
                    <span className={styles.vehicleCat}>{veh.category}</span>
                    <h3 className={styles.vehicleName}>{veh.name}</h3>
                    <p className={styles.vehicleDesc}>{veh.desc}</p>
                    <div className={styles.vehicleSpecs}>
                      {veh.specs.map((spec, i) => (
                        <span key={i}>· {spec}</span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className={styles.vehicleSelectBtn}
                      onClick={() => handleSelectVehicle(veh.id)}
                    >
                      {isSelected ? 'Sélectionné pour le devis' : 'Choisir ce véhicule'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <p className={styles.fleetFootnote}>
            <strong>Flexibilité de flotte incluse :</strong> vous avez besoin d’un Mercedes Classe V
            pour un déplacement avec votre comité de direction ou d’un Range Rover pour un départ en
            week-end ? Nous basculons ponctuellement votre chauffeur sur le véhicule adapté sur simple
            demande de votre assistante. Un autre modèle spécifique peut également être sourcé sur
            contrat annuel.
          </p>
        </div>
      </section>

      {/* ── 4. PRESTATIONS SUPPLÉMENTAIRES ── */}
      <section className={styles.section} id="prestations-dirigeants">
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>03 · Prestations supplémentaires</span>
            <h2 className={styles.sectionTitle}>
              Pensé pour le dirigeant, facilité pour son assistante.
            </h2>
            <p className={styles.sectionDesc}>
              Un chauffeur dédié n’est pas seulement un conducteur : c’est un prolongement fiable de
              votre organisation quotidienne, capable d’absorber les imprévus d’un emploi du temps
              mouvementé.
            </p>
          </div>

          <div className={styles.servicesGrid}>
            {EXECUTIVE_SERVICES.map((srv) => (
              <div key={srv.num} className={styles.serviceCell}>
                <span className={styles.serviceNum}>{srv.num}</span>
                <h3 className={styles.serviceTitle}>{srv.title}</h3>
                <p className={styles.serviceDesc}>{srv.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. SÉCURITÉ & CONFIDENTIALITÉ ── */}
      <section className={styles.sectionAlt} id="securite-confidentialite">
        <div className={styles.container}>
          <div className={styles.securityLayout}>
            <div>
              <span className={styles.sectionTag}>04 · Sécurité & Confidentialité</span>
              <h2 className={styles.sectionTitle}>
                Discrétion absolue et protection rapprochée à la demande.
              </h2>
              <p className={styles.sectionDesc}>
                Vos conversations téléphoniques, vos adresses personnelles et vos déplacements
                stratégiques exigent une confidentialité sans faille.
              </p>

              <div className={styles.securityPoints}>
                <div className={styles.securityPoint}>
                  <h3>Accord de confidentialité (NDA) systématique</h3>
                  <p>
                    La Maison SELY ainsi que votre chauffeur titulaire et son binôme signent un
                    engagement strict de confidentialité avant toute première prise en charge.
                  </p>
                </div>
                <div className={styles.securityPoint}>
                  <h3>Conduite défensive & vigilance discrète</h3>
                  <p>
                    Chauffeurs sélectionnés pour leur sang-froid, leur maîtrise des itinéraires de
                    dégagement parisiens et leur attention constante aux abords des résidences et
                    sièges sociaux.
                  </p>
                </div>
                <div className={styles.securityPoint}>
                  <h3>Intégration transparente d’un dispositif de sécurité</h3>
                  <p>
                    Lors d’assemblées générales, de déplacements sensibles ou de séjours en famille,
                    votre contrat peut intégrer un chauffeur de sécurité ou une escorte rapprochée
                    sans multiplier les prestataires.
                  </p>
                </div>
              </div>
            </div>

            <div className={styles.securityCard}>
              <div className={styles.cnapsHeader}>
                <Shield size={16} />
                <span>Département Sécurité Privée · Agrément CNAPS</span>
              </div>
              <h3 className={styles.securityCardTitle}>
                Dirigeant agréé CNAPS & Agents de Protection Rapprochée
              </h3>
              <p className={styles.securityCardText}>
                Le dirigeant de SELY Privé est titulaire de l’agrément CNAPS (Conseil National des
                Activités Privées de Sécurité). Nous pouvons ainsi vous accompagner directement, en
                toute légalité et confidentialité, dans vos besoins de protection rapprochée (APR),
                de chauffeurs de sécurité, de repérage d’itinéraires ou de sécurisation de vos
                événements et déplacements sensibles.
              </p>
              <Link to={getCityPath('/securite-privee')} className={styles.securityLink}>
                Découvrir notre département Sécurité Privée
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. CONTACT & DEMANDE DE PROPOSITION ── */}
      <section className={styles.section} id="demande-chauffeur-dedie">
        <div className={styles.container}>
          <div className={styles.contactGrid}>
            <div>
              <span className={styles.sectionTag}>Étude personnalisée</span>
              <h2 className={styles.sectionTitle}>
                Recevoir une proposition mensuelle sous 24 heures.
              </h2>
              <p className={styles.sectionDesc}>
                Que vous soyez dirigeant ou assistante de direction, échangez directement avec notre
                direction pour définir l’amplitude, le véhicule et les modalités d’essai. Un
                entretien de présentation avec le chauffeur titulaire peut être organisé avant le
                démarrage.
              </p>

              <div className={styles.directChannels}>
                <a
                  href="tel:+33184805676"
                  onClick={trackPhoneCall}
                  className={styles.channelLink}
                >
                  <div className={styles.channelMeta}>
                    <span className={styles.channelLabel}>Ligne Direction · 7j/7</span>
                    <span className={styles.channelValue}>01 84 80 56 76</span>
                  </div>
                  <Phone size={18} color="#c5a059" />
                </a>

                <a
                  href={`https://wa.me/33605827497?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={trackWhatsAppClick}
                  className={styles.channelLink}
                >
                  <div className={styles.channelMeta}>
                    <span className={styles.channelLabel}>WhatsApp Direct · Réponse rapide</span>
                    <span className={styles.channelValue}>06 05 82 74 97</span>
                  </div>
                  <MessageSquare size={18} color="#c5a059" />
                </a>
              </div>
            </div>

            <div className={styles.formBox}>
              {submitted ? (
                <div className={styles.successBox}>
                  <h3>Votre demande est bien transmise.</h3>
                  <p>
                    Notre direction prend connaissance de vos critères ({selectedVehicle} ·{' '}
                    {selectedPlan}) et revient vers vous dans les plus brefs délais avec une
                    proposition mensuelle détaillée et confidentielle.
                  </p>
                  <a
                    href={`https://wa.me/33605827497?text=${whatsappText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={trackWhatsAppClick}
                    className={styles.primaryCta}
                  >
                    Échanger directement sur WhatsApp
                  </a>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className={styles.formRow}>
                    <div className={styles.fieldGroup}>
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

                    <div className={styles.fieldGroup}>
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
                    <div className={styles.fieldGroup}>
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

                    <div className={styles.fieldGroup}>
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

                  <div className={styles.fieldGroup}>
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
                    <div className={styles.fieldGroup}>
                      <label htmlFor="dedie-plan">Formule mensuelle</label>
                      <select
                        id="dedie-plan"
                        value={selectedPlan}
                        onChange={(e) => setSelectedPlan(e.target.value)}
                      >
                        <option value="Semaine Affaires (5j/7 · Lun–Ven)">
                          Semaine Affaires (5j/7 · Lun–Ven)
                        </option>
                        <option value="Direction Intégrale (6j/7 ou 7j/7)">
                          Direction Intégrale (6j/7 ou 7j/7)
                        </option>
                        <option value="Sur-Mesure & Family Office">
                          Sur-Mesure & Family Office
                        </option>
                      </select>
                    </div>

                    <div className={styles.fieldGroup}>
                      <label htmlFor="dedie-vehicle">Véhicule souhaité</label>
                      <select
                        id="dedie-vehicle"
                        value={selectedVehicle}
                        onChange={(e) => setSelectedVehicle(e.target.value)}
                      >
                        {FLEET_CHOICES.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name}
                          </option>
                        ))}
                        <option value="Autre modèle sur demande">Autre modèle sur demande</option>
                      </select>
                    </div>
                  </div>

                  <div className={styles.fieldGroup}>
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

                  <div className={styles.fieldGroup}>
                    <label htmlFor="dedie-notes">
                      Précisions (horaires habituels, date de démarrage, besoins particuliers)
                    </label>
                    <textarea
                      id="dedie-notes"
                      name="notes"
                      placeholder="Ex. Prise en charge quotidienne Paris 8e / Neuilly vers La Défense, transferts réguliers Le Bourget..."
                      value={formData.notes}
                      onChange={handleChange}
                    />
                  </div>

                  <button type="submit" className={styles.submitBtn} disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 size={16} />
                        Transmission en cours...
                      </>
                    ) : (
                      <>
                        Recevoir notre proposition confidentielle
                        <ArrowRight size={15} />
                      </>
                    )}
                  </button>
                  <p className={styles.formNote}>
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
