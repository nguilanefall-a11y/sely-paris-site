import React, { useState } from 'react';
import { useCity } from '../hooks/useCity';
import { Link, useNavigate } from 'react-router-dom';
import { Users, Briefcase, ArrowRight, ShieldCheck } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { getVehicleUI, getLocalizedVehicleData } from '../lib/vehicleTranslations';
import { localizeVehicleImagesForCity, DUBAI_PAGE_MEDIA } from '../lib/cityMedia';
import styles from './VehiclesPage.module.css';

const VEHICLES_CATALOG = [
  {
    id: 'classe-v',
    title: 'Mercedes Classe V Business',
    titleEn: 'Mercedes V-Class Business',
    category: 'VAN BUSINESS & ÉLÉGANCE',
    categoryEn: 'EXECUTIVE BUSINESS VAN',
    desc: 'L\'excellence incontournable pour les délégations d\'affaires, familles et transferts aéroport en groupe. Salon VIP spacieux face-à-face grand confort.',
    descEn: 'The benchmark for executive delegations, families, and group airport transfers. Spacious face-to-face VIP salon.',
    passengers: '7',
    luggage: '7',
    image: '/vclass-paris-luxury.jpg',
    rearImage: '/vclass-rear-luxury.jpg',
    interiorImage: '/vclass_interior_vip_lounge.jpg',
    badge: 'LE PLUS DEMANDÉ',
    badgeEn: 'MOST REQUESTED'
  },
  {
    id: 'classe-s',
    title: 'Mercedes Classe S',
    titleEn: 'Mercedes S-Class',
    category: 'BERLINE DE PRESTIGE',
    categoryEn: 'PRESTIGE FLAGSHIP SALOON',
    desc: 'Le summum mondial du voyage automobile de luxe. Confort feutré, insonorisation absolue et raffinement intemporel avec chauffeur dédié.',
    descEn: 'The world benchmark for luxury chauffeur travel. Acoustic serenity, sublime suspension, and peerless executive elegance.',
    passengers: '3',
    luggage: '3',
    image: '/sclass-main-new.jpg',
    rearImage: '/sclass-rear-paris-composite.jpg',
    interiorImage: '/sclass-interior-white.jpg',
    badge: 'FLEURON BUSINESS',
    badgeEn: 'BUSINESS FLAGSHIP'
  },
  {
    id: 'classe-e',
    title: 'Mercedes Classe E',
    titleEn: 'Mercedes E-Class',
    category: 'BERLINE EXECUTIVE',
    categoryEn: 'EXECUTIVE SALOON',
    desc: 'L\'alliance parfaite entre discrétion, élégance sobre et confort pour tous vos rendez-vous d\'affaires et transferts parisiens.',
    descEn: 'Discreet elegance, quiet poise, and modern technology tailored for corporate itineraries across the capital.',
    passengers: '3',
    luggage: '2',
    image: '/eclass-paris-luxury.jpg',
    rearImage: '/eclass-rear-paris-eiffel.jpg',
    interiorImage: '/eclass-interior-paris-eiffel.jpg',
    badge: 'CORPORATE VIP',
    badgeEn: 'CORPORATE VIP'
  },
  {
    id: 'bmw-i5',
    title: 'BMW i5 Berline',
    titleEn: 'BMW i5 Saloon',
    category: 'BERLINE EXECUTIVE',
    categoryEn: 'EXECUTIVE SALOON',
    desc: 'L\'incarnation de la berline d\'affaires d\'exception. Calandre rétroéclairée Iconic Glow, écran panoramique incurvé BMW et silence feutré pour vos transferts parisiens.',
    descEn: 'The modern benchmark for executive travel. Illuminated Iconic Glow kidney grille, BMW Curved Display, and whisper-quiet poise across Paris.',
    passengers: '3',
    luggage: '3',
    image: '/bmw-i5-main.jpg',
    rearImage: '/bmw-i5-rear.jpg',
    interiorImage: '/bmw-i5-interior.jpg',
    badge: 'EXECUTIVE VIP',
    badgeEn: 'EXECUTIVE VIP'
  },
  {
    id: 'maybach',
    title: 'Mercedes-Maybach',
    titleEn: 'Mercedes-Maybach',
    category: 'HAUTE AUTOMOBILE',
    categoryEn: 'HAUTE AUTOMOBILE',
    desc: 'L\'ultime expression du luxe automobile. Sièges Première Classe inclinables, acoustique de cathédrale et finitions joaillières.',
    descEn: 'The ultimate expression of automotive haute couture. Reclining first-class suite, cathedral acoustics, and bespoke craftsmanship.',
    passengers: '3',
    luggage: '3',
    image: '/maybach-paris-luxury.jpg',
    rearImage: '/maybach-rear-luxury.jpg',
    interiorImage: '/maybach-interior-first-class.jpg',
    badge: 'ULTRA-EXCLUSIVE',
    badgeEn: 'ULTRA-EXCLUSIVE'
  },
  {
    id: 'rolls-phantom',
    title: 'Rolls-Royce Phantom',
    titleEn: 'Rolls-Royce Phantom',
    category: 'ARISTOCRATIE BRITANNIQUE',
    categoryEn: 'BRITISH ARISTOCRACY',
    desc: 'L\'incarnation suprême du prestige mondial. Portes antagonistes motorisées, plafond étoilé Starlight et présence magistrale.',
    descEn: 'The supreme icon of world aristocracy. Power coach doors, constellation starlight headliner, and incomparable presence.',
    passengers: '3',
    luggage: '3',
    image: '/rolls-phantom-main.jpg',
    rearImage: '/rolls-phantom-rear.jpg',
    interiorImage: '/rolls-phantom-interior.jpg',
    badge: 'PRESTIGE MAJEUR',
    badgeEn: 'SUMMIT OF LUXURY'
  },
  {
    id: 'rolls-cullinan',
    title: 'Rolls-Royce Cullinan',
    titleEn: 'Rolls-Royce Cullinan',
    category: 'SUV HAUTE COUTURE',
    categoryEn: 'HAUTE COUTURE SUV',
    desc: 'Le SUV le plus prestigieux au monde. Position dominante, silence souverain et confort d\'un palace roulant sur tous les parcours.',
    descEn: 'The most opulent luxury SUV ever built. Elevated posture, sovereign serenity, and palace refinement over any terrain.',
    passengers: '3',
    luggage: '4',
    image: '/rolls-cullinan-main.jpg',
    rearImage: '/rolls-cullinan-rear.jpg',
    interiorImage: '/rolls-cullinan-interior.jpg',
    badge: 'PALACE TOUT-TERRAIN',
    badgeEn: 'ROLLING PALACE'
  },
  {
    id: 'range-rover',
    title: 'Range Rover Autobiography',
    titleEn: 'Range Rover Autobiography',
    category: 'SUV D\'EXCEPTION',
    categoryEn: 'AUTOBIOGRAPHY SUV',
    desc: 'Le grand luxe britannique par excellence. Puissance sereine, cuir étendu et suspension pneumatique isolant parfaitement des aléas de la route.',
    descEn: 'British bespoke grandeur. Effortless power, extended leather appointments, and whisper-quiet ride isolation.',
    passengers: '3',
    luggage: '4',
    image: '/range-rover-main.jpg',
    rearImage: '/range-rover-rear.jpg',
    interiorImage: '/range-rover-interior.jpg',
    badge: 'SÉRÉNITÉ ROYALE',
    badgeEn: 'ROYAL SERENITY'
  },
  {
    id: 'classe-g',
    title: 'Mercedes Classe G',
    titleEn: 'Mercedes G-Class',
    category: 'ICÔNE INTEMPORELLE',
    categoryEn: 'TIMELESS ICON',
    desc: 'L\'icône tout-terrain légendaire de Stuttgart au design mythique, associant tempérament audacieux et finitions ultra-luxueuses.',
    descEn: 'The mythic off-road icon from Stuttgart, combining commanding character, bold presence, and opulent craftsmanship.',
    passengers: '3',
    luggage: '3',
    image: '/g-class-main.jpg',
    rearImage: '/g-class-rear.jpg',
    interiorImage: '/g-class-interior.jpg',
    badge: 'CHARISME MYTHIQUE',
    badgeEn: 'MYTHIC CHARISMA'
  },
  {
    id: 'brabus-g',
    title: 'G-Class Brabus 800',
    titleEn: 'G-Class Brabus 800',
    category: 'SUPER-SUV 800 CH',
    categoryEn: 'SUPER-SUV 800 HP',
    desc: 'Déclinaison super-sportive et ultra-exclusive par le préparateur Brabus. Carbone apparent, puissance démesurée et habitacle sur-mesure.',
    descEn: 'Ultra-exclusive supercar performance by Brabus. Visible carbon fibre, extraordinary power, and bespoke tailored cockpit.',
    passengers: '3',
    luggage: '3',
    image: '/brabus-g-class-main.jpg',
    rearImage: '/brabus-g-class-rear.jpg',
    interiorImage: '/g-class-interior.jpg',
    badge: 'HYPER-EXCLUSIF',
    badgeEn: 'HYPER-EXCLUSIVE'
  },
  {
    id: 'cadillac-escalade',
    title: 'Cadillac Escalade ESV',
    titleEn: 'Cadillac Escalade ESV',
    category: 'GRAND SUV VIP AMÉRICAIN',
    categoryEn: 'FLAGSHIP AMERICAN SUV',
    desc: 'Le SUV américain par excellence en format extra-long. Espace colossal, présence cinématographique et salon VIP grand confort.',
    descEn: 'The definitive American VIP SUV in extended wheelbase. Cinematic road stance, vast luggage space, and grand comfort.',
    passengers: '6',
    luggage: '6',
    image: '/cadillac-escalade-main.jpg',
    rearImage: '/cadillac-escalade-rear.jpg',
    interiorImage: '/cadillac-escalade-interior.jpg',
    badge: 'FORMAT LONG ESV',
    badgeEn: 'EXTENDED ESV'
  },
  {
    id: 'tesla-y',
    title: 'Tesla Model Y',
    titleEn: 'Tesla Model Y',
    category: 'ÉCO-PRESTIGE ÉLECTRIQUE',
    categoryEn: 'PREMIUM ELECTRIC',
    desc: 'Mobilité 100% électrique moderne. Toit panoramique en verre, silence de roulement exceptionnel et empreinte carbone minimale.',
    descEn: 'Modern zero-emission mobility. Full-length panoramic glass roof, serene electric silence, and seamless city navigation.',
    passengers: '4',
    luggage: '3',
    image: '/tesla-y-paris-luxury.jpg',
    rearImage: '/teslay-rear-paris-eiffel.jpg',
    interiorImage: '/teslay-interior-paris-eiffel.jpg',
    badge: '100% ÉLECTRIQUE',
    badgeEn: '100% ELECTRIC'
  },
  {
    id: 'sprinter-7-vip',
    title: 'Mercedes Sprinter VIP (7 Places)',
    titleEn: 'Mercedes Sprinter VIP (7 Seats)',
    category: 'MINIBUS SALON FIRST CLASS',
    categoryEn: 'FIRST CLASS VIP MINIBUS',
    desc: 'Salon privé mobile 7 places d\'exception avec sellerie white nappa brodée, ciel étoilé étincelant en fibres optiques, grand écran cinéma 4K et bar privé.',
    descEn: '7-seat First Class mobile suite with embroidered white nappa leather, sparkling starlight roof, 4K cinema display and integrated private bar.',
    passengers: '7',
    luggage: '10',
    image: '/sprinter-7-ext.png',
    rearImage: '/minibus-7-standard-interior.jpg',
    interiorImage: '/minibus-7-vip-interior.jpg',
    badge: '7 PLACES VIP',
    badgeEn: '7 SEATS VIP'
  },
  {
    id: 'sprinter-14-vip',
    title: 'Mercedes Sprinter VIP (14 Places)',
    titleEn: 'Mercedes Sprinter VIP (14 Seats)',
    category: 'MINIBUS SALON CONFÉRENCE',
    categoryEn: 'BOARDROOM SALOON MINIBUS',
    desc: 'Salon d\'affaires et de conférence mobile 14 places avec tables de travail laquées, cuir beige diamant, éclairage d\'ambiance et ciel étoilé bleu cristal.',
    descEn: '14-seat executive boardroom coach with lacquered conference tables, diamond-quilted beige leather, and crystal blue starlight ceiling.',
    passengers: '14',
    luggage: '14',
    image: '/sprinter-12-ext.png',
    rearImage: '/minibus-14-standard-interior.jpg',
    interiorImage: '/minibus-14-vip-interior.jpg',
    badge: '14 PLACES VIP',
    badgeEn: '14 SEATS VIP'
  },
  {
    id: 'sprinter-19-standard',
    title: 'Mercedes Sprinter Standard (19 Places)',
    titleEn: 'Mercedes Sprinter Standard (19 Seats)',
    category: 'MINIBUS GRAND TOURISME',
    categoryEn: 'GRAND TOURING MINIBUS',
    desc: 'Minibus grand tourisme 19 places avec plancher aspect parquet bois noble, sellerie cuir ergonomique grand confort et rampes lumineuses LED néon.',
    descEn: '19-seat grand touring coach with hardwood-style flooring, ergonomic leather armchairs, and ambient dual-line LED roof lighting.',
    passengers: '19',
    luggage: '19',
    image: '/sprinter-19-ext.png',
    rearImage: '/minibus-19-vip-interior.jpg',
    interiorImage: '/minibus-19-standard-interior.jpg',
    badge: '19 PLACES STANDARD',
    badgeEn: '19 SEATS STANDARD'
  }
];

export default function VehiclesPage() {
  const { city, t, getCityPath, i18n } = useCity();
  const navigate = useNavigate();
  const currentLang = i18n?.language?.split('-')[0] || 'fr';
  const vUi = React.useMemo(() => getVehicleUI(currentLang), [currentLang]);
  const isFrench = currentLang === 'fr';
  const isDubai = city === 'uae';

  const [activeCategory, setActiveCategory] = useState('all');
  const [minibusFilter, setMinibusFilter] = useState('all'); // 'all' | 'vip' | 'standard'
  const [activeAngles, setActiveAngles] = useState({});

  const filteredVehicles = VEHICLES_CATALOG.filter((v) => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'berlines') return v.id === 'classe-s' || v.id === 'classe-e' || v.id === 'tesla-y' || v.id === 'bmw-i5';
    if (activeCategory === 'prestige') return v.id === 'maybach' || v.id === 'rolls-phantom' || v.id === 'rolls-cullinan';
    if (activeCategory === 'suv') return v.id === 'range-rover' || v.id === 'classe-g' || v.id === 'brabus-g' || v.id === 'cadillac-escalade';
    if (activeCategory === 'vans') return v.id === 'classe-v';
    if (activeCategory === 'minibus') {
      if (!v.id.startsWith('sprinter')) return false;
      if (minibusFilter === 'vip') return v.id.includes('vip');
      if (minibusFilter === 'standard') return v.id.includes('standard');
      return true;
    }
    return true;
  }).map((v) => localizeVehicleImagesForCity(v, city));

  return (
    <div className={styles.page}>
      <PageHeader
        title={
          isDubai
            ? (isFrench ? 'Notre Flotte à Dubaï' : 'Our Dubai Fleet')
            : (isFrench ? 'Notre Flotte d\'Exception' : (vUi.suite || 'The Private Fleet'))
        }
        subtitle={
          isDubai
            ? (isFrench ? 'Dubaï, Abu Dhabi & Émirats Arabes Unis' : 'Dubai, Abu Dhabi & United Arab Emirates')
            : (isFrench ? 'L\'Excellence automobile à votre service' : 'Excellence, craftsmanship and absolute security')
        }
        image={isDubai ? DUBAI_PAGE_MEDIA.fleetHeader : '/sclass-main-new.jpg'}
      />

      <section className={styles.introSection}>
        <div className={styles.introContainer}>
          <span className={styles.introBadge}>
            {isDubai
              ? (isFrench ? 'COLLECTION PRIVÉE — DUBAÏ & ÉMIRATS' : 'CURATED COLLECTION — DUBAI & UAE')
              : (isFrench ? 'COLLECTION PRIVÉE — PARIS & ÎLE-DE-FRANCE' : 'CURATED COLLECTION — PARIS & ÎLE-DE-FRANCE')}
          </span>
          <p className={styles.introText}>
            {isFrench
              ? 'Découvrez notre flotte d\'une trentaine de véhicules haut de gamme, entretenus selon les standards les plus exigeants de la grande hôtellerie pour vous garantir confort, sécurité et discrétion absolue.'
              : 'Discover our private collection of thirty flagship vehicles, meticulously maintained according to five-star palace hospitality standards.'}
          </p>

          {/* Category Tabs */}
          <div className={styles.filterBar}>
            {[
              { id: 'all', label: vUi.cat_all },
              { id: 'berlines', label: vUi.cat_berlines },
              { id: 'prestige', label: vUi.cat_prestige },
              { id: 'suv', label: vUi.cat_suv },
              { id: 'vans', label: vUi.cat_vans },
              { id: 'minibus', label: vUi.cat_minibus }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`${styles.filterBtn} ${activeCategory === tab.id ? styles.filterBtnActive : ''}`}
                onClick={() => {
                  setActiveCategory(tab.id);
                  if (tab.id !== 'minibus') setMinibusFilter('all');
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Subfilter when Minibus category is selected */}
          {activeCategory === 'minibus' && (
            <div className={styles.minibusSubFilterBar}>
              {[
                { id: 'all', label: isFrench ? 'Les 3 Minibus (7, 14, 19)' : 'All 3 Minibuses' },
                { id: 'vip', label: isFrench ? '★ Salons VIP (7 & 14 Places)' : `★ VIP Saloons (7 & 14 ${vUi.guests})` },
                { id: 'standard', label: isFrench ? 'Édition Standard (19 Places)' : `Standard Edition (19 ${vUi.guests})` },
              ].map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  className={`${styles.subFilterBtn} ${minibusFilter === sub.id ? styles.subFilterBtnActive : ''}`}
                  onClick={() => setMinibusFilter(sub.id)}
                >
                  {sub.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Architectural Vehicles Grid ── */}
      <section className={styles.fleetSection}>
        <div className={styles.fleetGrid}>
          {filteredVehicles.map((veh, idx) => {
            const loc = getLocalizedVehicleData(veh, currentLang);
            const currentAngle = activeAngles[veh.id] || 'front';
            const displayImage =
              currentAngle === 'rear' && veh.rearImage
                ? veh.rearImage
                : currentAngle === 'interior' && veh.interiorImage
                ? veh.interiorImage
                : veh.image;
            const hasMultipleAngles = Boolean(veh.rearImage || veh.interiorImage);

            return (
              <article key={veh.id} className={styles.vehicleCard}>
                <div className={styles.cardVisualWrapper}>
                  <img
                    src={displayImage}
                    alt={loc.title}
                    className={styles.cardImage}
                    loading={idx < 4 ? 'eager' : 'lazy'}
                  />
                  <div className={styles.cardBadge}>
                    <span>{loc.badge}</span>
                  </div>

                  {hasMultipleAngles && (
                    <div className={styles.angleDial}>
                      <button
                        type="button"
                        className={`${styles.angleBtn} ${currentAngle === 'front' ? styles.angleBtnActive : ''}`}
                        onClick={() => setActiveAngles((prev) => ({ ...prev, [veh.id]: 'front' }))}
                      >
                        {vUi.dial_ext}
                      </button>
                      {veh.rearImage && (
                        <button
                          type="button"
                          className={`${styles.angleBtn} ${currentAngle === 'rear' ? styles.angleBtnActive : ''}`}
                          onClick={() => setActiveAngles((prev) => ({ ...prev, [veh.id]: 'rear' }))}
                        >
                          {vUi.dial_rear}
                        </button>
                      )}
                      {veh.interiorImage && (
                        <button
                          type="button"
                          className={`${styles.angleBtn} ${currentAngle === 'interior' ? styles.angleBtnActive : ''}`}
                          onClick={() => setActiveAngles((prev) => ({ ...prev, [veh.id]: 'interior' }))}
                        >
                          {vUi.dial_cabin}
                        </button>
                      )}
                    </div>
                  )}
                </div>

              <div className={styles.cardBody}>
                <div className={styles.cardTop}>
                  <span className={styles.cardCategory}>{loc.category}</span>
                  <h2 className={styles.cardTitle}>{loc.title}</h2>
                  <p className={styles.cardDesc}>{loc.desc}</p>
                </div>

                <div className={styles.specsRow}>
                  <div className={styles.specItem}>
                    <Users size={15} strokeWidth={1.5} className={styles.specIcon} />
                    <span>{veh.passengers} {vUi.guests}</span>
                  </div>
                  <div className={styles.specItem}>
                    <Briefcase size={15} strokeWidth={1.5} className={styles.specIcon} />
                    <span>{veh.luggage} {vUi.bags}</span>
                  </div>
                  <div className={styles.specItem}>
                    <ShieldCheck size={15} strokeWidth={1.5} className={styles.specIcon} />
                    <span>VIP Chauffeur</span>
                  </div>
                </div>

                <div className={styles.cardAction}>
                  <button
                    type="button"
                    onClick={() => navigate(getCityPath(`/reserver?service=transfer&vehicle=${veh.id}`))}
                    className={styles.reserveBtn}
                  >
                    <span>{vUi.reserve_cta}</span>
                    <ArrowRight size={14} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className={styles.bottomBanner}>
        <div className={styles.bottomContainer}>
          <h3 className={styles.bottomTitle}>
            {isFrench ? 'Besoin d\'un convoi ou d\'une configuration spécifique ?' : 'Need a tailored fleet or specific arrangement?'}
          </h3>
          <p className={styles.bottomDesc}>
            {isFrench
              ? 'Notre équipe dédiée organise vos convois multi-véhicules, mises à disposition longue durée et déplacements officiels.'
              : 'Our dedicated team coordinates multi-vehicle motorcades, events, and bespoke security transfers.'}
          </p>
          <div className={styles.bottomActions}>
            <Link to={getCityPath('/reserver?service=transfer')} className={styles.bottomPrimary}>
              {isFrench ? 'RÉSERVER UN TRANSFERT' : 'BOOK A TRANSFER'}
            </Link>
            <Link to={getCityPath('/demande-specifique')} className={styles.bottomSecondary}>
              {isFrench ? 'DEMANDE SUR-MESURE' : 'BESPOKE INQUIRY'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
