import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useCity } from '../hooks/useCity';
import { getCityVehicleImage } from '../lib/cityMedia';
import { motion, AnimatePresence } from 'framer-motion';
import { useAddressAutocomplete } from '../hooks/useAddressAutocomplete';
import { formatDateISO, formatTimeHHMM, getEarliestBookingDateTime, validateBookingDateTime } from '../lib/bookingTime';
import {
  MapPin,
  Calendar,
  Clock,
  Users,
  Check,
  ChevronDown,
  Baby,
  PlaneTakeoff,
  Briefcase,
  Search,
  ShieldCheck,
  MessageSquare,
  Loader2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ArrowUpDown,
  X,
  User,
  Mail,
  Phone,
  Building2,
  Luggage,
  CreditCard,
  SlidersHorizontal,
  Award,
  UserCheck,
  Shield,
  Navigation,
  Mic,
  MicOff,
  CheckCircle2,
  ChevronRight,
  Layers,
  Plus,
  Trash2,
  Route,
  CalendarRange,
  Sparkles,
  Menu,
  Home,
  Compass,
  ArrowDown,
  Repeat,
} from 'lucide-react';
import { getFormAccessKey } from '../lib/formRouting';
import LanguageSelector from '../components/LanguageSelector';
import { MessageCircle } from 'lucide-react';
import { calculateTripPrice, getDrivingDistanceKm } from '../lib/pricingEngine';
import { useBookingsStore } from '../admin/store/useBookingsStore';
import LuxuryDateTimePicker from '../components/LuxuryDateTimePicker';
import { useVoiceDictation } from '../hooks/useVoiceDictation';
import { getPopularDestinations } from '../lib/popularDestinations';
import { trackQuoteConversion } from '../lib/googleAds';
import styles from './ReservationPage.module.css';

/* ─── Vehicle Catalogue & Quote Classes (Simplified & Blacklane UX Logic) ─── */

export const QUOTE_CLASSES = [
  {
    id: 'business-class',
    classCategory: 'standard',
    name: 'Business Class',
    subtitle: 'Classe E, BMW i5, Tesla Model Y ou similaire',
    vehicleTag: 'Business Class',
    passengers: 'Jusqu’à 3 passagers',
    maxPassengers: 3,
    maxLuggage: 2,
    luggage: '2 valises max',
    desc: 'Berlines exécutives haut de gamme pour vos transferts aéroports, gares et rendez-vous professionnels.',
    image: '/eclass-paris-luxury.jpg',
    models: ['Mercedes Classe E', 'BMW i5', 'Mercedes EQE', 'Tesla Model Y'],
  },
  {
    id: 'business-van',
    classCategory: 'standard',
    name: 'Business Van',
    subtitle: 'Classe V ou similaire',
    vehicleTag: 'Business Van',
    passengers: 'Jusqu’à 7 passagers',
    maxPassengers: 7,
    maxLuggage: 7,
    luggage: '7 valises max',
    desc: 'Salon face-à-face grand confort pour délégations professionnelles, familles et bagages volumineux.',
    image: '/vclass-paris-luxury.jpg',
    rearImage: '/vclass-rear-luxury.jpg',
    interiorImage: '/vclass_interior_vip_lounge.jpg',
    models: ['Mercedes Classe V'],
  },
  {
    id: 'first-class',
    classCategory: 'standard',
    name: 'First Class',
    subtitle: 'Classe S ou similaire',
    vehicleTag: 'First Class',
    passengers: 'Jusqu’à 3 passagers',
    maxPassengers: 3,
    maxLuggage: 3,
    luggage: '3 valises max',
    desc: 'La quintessence du prestige automobile mondial, insonorisation d’art et confort absolu de palace.',
    image: '/sclass-main-new.jpg',
    rearImage: '/sclass_paris_hero.jpg',
    interiorImage: '/sclass-interior-white.jpg',
    models: ['Mercedes Classe S'],
  },
];

export const LARGE_GROUPS_VEHICLES = [
  {
    id: 'sprinter-7-vip',
    classCategory: 'large-groups',
    capacityTag: '7 places',
    name: 'Mercedes Sprinter Lounge (7 places)',
    subtitle: 'Salon VIP Privé First Class',
    passengers: '7 passagers',
    maxPassengers: 7,
    maxLuggage: 10,
    luggage: '10 valises max',
    desc: 'Fauteuils club individuels en cuir nappa, espace de travail modulable et confort haut de gamme.',
    image: '/minibus-7-vip-interior.jpg',
  },
  {
    id: 'sprinter-14-vip',
    classCategory: 'large-groups',
    capacityTag: '14 places',
    name: 'Mercedes Sprinter (14 places)',
    subtitle: 'Minibus Affaires & Événements',
    passengers: '14 passagers',
    maxPassengers: 14,
    maxLuggage: 14,
    luggage: '14 valises max',
    desc: 'Minibus grand confort dédié aux délégations d’affaires, mariages et transferts de groupes.',
    image: '/minibus-14-vip-interior.jpg',
  },
  {
    id: 'sprinter-19-standard',
    classCategory: 'large-groups',
    capacityTag: '19 places',
    name: 'Mercedes Sprinter (19 places)',
    subtitle: 'Grand Tourisme & Congrès',
    passengers: '19 passagers',
    maxPassengers: 19,
    maxLuggage: 19,
    luggage: '19 valises max',
    desc: 'Minibus 19 places grand tourisme avec plancher bois, idéal pour grands groupes et événements.',
    image: '/minibus-19-standard-interior.jpg',
  },
];

export const PRESTIGE_VEHICLES = [
  {
    id: 'maybach',
    classCategory: 'prestige',
    name: 'Mercedes-Maybach',
    subtitle: 'Salon Première Classe & Flûtes',
    passengers: '3 passagers',
    maxPassengers: 3,
    maxLuggage: 3,
    luggage: '3 valises max',
    desc: 'Le summum du luxe automobile, empattement long, flûtes argentées et confort d’aviation privée.',
    image: '/maybach-paris-luxury.jpg',
    rearImage: '/maybach-rear-luxury.jpg',
    interiorImage: '/maybach-interior-first-class.jpg',
  },
  {
    id: 'rolls-phantom',
    classCategory: 'prestige',
    name: 'Rolls-Royce Phantom',
    subtitle: 'Prestance Majestueuse & Portes Antagonistes',
    passengers: '3 passagers',
    maxPassengers: 3,
    maxLuggage: 3,
    luggage: '3 valises max',
    desc: 'L’incarnation ultime de l’aristocratie automobile, silence feutré royal et finitions d’exception.',
    image: '/rolls-phantom-main.jpg',
    rearImage: '/rolls-phantom-rear.jpg',
    interiorImage: '/rolls-phantom-interior.jpg',
  },
  {
    id: 'rolls-cullinan',
    classCategory: 'prestige',
    name: 'Rolls-Royce Cullinan',
    subtitle: 'SUV de Prestige Suprême',
    passengers: '3 passagers',
    maxPassengers: 3,
    maxLuggage: 4,
    luggage: '4 valises max',
    desc: 'Le SUV le plus luxueux au monde, prestance souveraine et confort absolu sur toutes distances.',
    image: '/rolls-cullinan-main.jpg',
    rearImage: '/rolls-cullinan-rear.jpg',
    interiorImage: '/rolls-cullinan-interior.jpg',
  },
  {
    id: 'cadillac-escalade',
    classCategory: 'prestige',
    name: 'Cadillac Escalade ESV',
    subtitle: 'Grand SUV Américain Statutaire',
    passengers: '6 passagers',
    maxPassengers: 6,
    maxLuggage: 6,
    luggage: '6 valises max',
    desc: 'Le grand SUV américain d’exception, salon spacieux et présence statutaire incomparable.',
    image: '/cadillac-escalade-main.jpg',
    rearImage: '/cadillac-escalade-rear.jpg',
    interiorImage: '/cadillac-escalade-interior.jpg',
  },
  {
    id: 'range-rover',
    classCategory: 'prestige',
    name: 'Range Rover Autobiography',
    subtitle: 'SUV Britannique de Référence',
    passengers: '3 passagers',
    maxPassengers: 3,
    maxLuggage: 4,
    luggage: '4 valises max',
    desc: 'SUV britannique emblématique, assise dominante majestueuse et sérénité de conduite.',
    image: '/range-rover-main.jpg',
    rearImage: '/range-rover-rear.jpg',
    interiorImage: '/range-rover-interior.jpg',
  },
];

const VEHICLES = [
  ...QUOTE_CLASSES,
  ...LARGE_GROUPS_VEHICLES,
  ...PRESTIGE_VEHICLES,
  // Backward compatibility aliases
  {
    id: 'classe-e',
    name: 'Mercedes Classe E',
    aliasOf: 'business-class',
    passengers: '3 passagers',
    maxPassengers: 3,
    maxLuggage: 2,
    image: '/eclass-paris-luxury.jpg',
  },
  {
    id: 'bmw-i5',
    name: 'BMW i5 Berline',
    aliasOf: 'business-class',
    passengers: '3 passagers',
    maxPassengers: 3,
    maxLuggage: 3,
    image: '/bmw-i5-main.jpg',
  },
  {
    id: 'tesla-y',
    name: 'Tesla Model Y',
    aliasOf: 'business-class',
    passengers: '4 passagers',
    maxPassengers: 4,
    maxLuggage: 3,
    image: '/tesla-y-paris-luxury.jpg',
  },
  {
    id: 'classe-s',
    name: 'Mercedes Classe S',
    aliasOf: 'first-class',
    passengers: '3 passagers',
    maxPassengers: 3,
    maxLuggage: 3,
    image: '/sclass-main-new.jpg',
  },
  {
    id: 'classe-v',
    name: 'Mercedes Classe V',
    aliasOf: 'business-van',
    passengers: '7 passagers',
    maxPassengers: 7,
    maxLuggage: 7,
    image: '/vclass-paris-luxury.jpg',
  },
];

const AIRPORT_KEYWORDS = [
  'aéroport', 'aeroport', 'airport', 'cdg', 'orly', 'roissy', 'beauvais', 'bourget',
  'tremblay', 'charles de gaulle', 'heathrow', 'gatwick', 'jfk', 'lga', 'terminal'
];

function containsAirport(value) {
  if (!value) return false;
  const lower = value.toLowerCase();
  return AIRPORT_KEYWORDS.some((kw) => lower.includes(kw));
}

const TERRITORIES_DATA = {
  france: {
    id: 'france',
    name: 'France',
    hubs: 'Paris · Côte d\'Azur · Courchevel',
    suggestions: [
      { label: 'Aéroport Paris-Le Bourget (Terminal VIP)', category: 'Aviation d\'Affaires' },
      { label: 'Aéroport CDG (Charles de Gaulle)', category: 'Aéroport' },
      { label: 'Aéroport Paris-Orly', category: 'Aéroport' },
      { label: 'Hôtel Ritz Paris (Place Vendôme)', category: 'Palace' },
      { label: 'Four Seasons Hôtel George V (Paris)', category: 'Palace' },
      { label: 'Hôtel Plaza Athénée (Avenue Montaigne)', category: 'Palace' },
      { label: 'Aéroport Nice Côte d\'Azur (Terminal 2)', category: 'Riviera' },
    ]
  },
  angleterre: {
    id: 'angleterre',
    name: 'Angleterre',
    hubs: 'Londres · Heathrow · UK',
    suggestions: [
      { label: 'London Heathrow Airport (VIP Windsor Suite)', category: 'Aéroport VIP' },
      { label: 'Farnborough Airport (Aviation Privée)', category: 'Aviation d\'Affaires' },
      { label: 'The Ritz London (Piccadilly)', category: 'Palace' },
      { label: 'Claridge\'s (Mayfair, London)', category: 'Palace' },
      { label: 'London City Airport (Private Jet Centre)', category: 'Aéroport' },
    ]
  },
  suisse: {
    id: 'suisse',
    name: 'Suisse',
    hubs: 'Genève · Zurich · Gstaad',
    suggestions: [
      { label: 'Aéroport de Genève (Cointrin - Terminal VIP)', category: 'Aviation d\'Affaires' },
      { label: 'Aéroport de Zurich (Kloten)', category: 'Aéroport' },
      { label: 'Four Seasons Hotel des Bergues (Genève)', category: 'Palace' },
      { label: 'The Dolder Grand (Zurich)', category: 'Palace' },
      { label: 'The Alpina Gstaad', category: 'Palace' },
    ]
  },
  usa: {
    id: 'usa',
    name: 'USA',
    hubs: 'New York · Miami · Los Angeles',
    suggestions: [
      { label: 'Teterboro Private Airport (TEB - New York)', category: 'Aviation d\'Affaires' },
      { label: 'JFK International Airport (New York)', category: 'Aéroport' },
      { label: 'Miami International Airport (MIA)', category: 'Aéroport' },
      { label: 'The Plaza Hotel (Fifth Avenue, NY)', category: 'Palace' },
      { label: 'Faena Hotel (Miami Beach)', category: 'Palace' },
    ]
  },
  italie: {
    id: 'italie',
    name: 'Italie',
    hubs: 'Milan · Rome · Côte Amalfitaine',
    suggestions: [
      { label: 'Milano Malpensa Airport (Terminal VIP)', category: 'Aéroport' },
      { label: 'Roma Fiumicino Airport (Leonardo da Vinci)', category: 'Aéroport' },
      { label: 'Armani Hotel Milano', category: 'Palace' },
      { label: 'Hotel de Russie (Roma)', category: 'Palace' },
      { label: 'Belmond Hotel Caruso (Ravello / Amalfi)', category: 'Palace' },
    ]
  },
  uae: {
    id: 'uae',
    name: 'UAE',
    hubs: 'Dubaï · Abu Dhabi',
    suggestions: [
      { label: 'Dubai International Airport (DXB Al Majlis VIP)', category: 'Aéroport VIP' },
      { label: 'Al Maktoum International (DWC Private Jet)', category: 'Aviation d\'Affaires' },
      { label: 'Burj Al Arab Jumeirah (Dubaï)', category: 'Palace' },
      { label: 'Emirates Palace Mandarin Oriental (Abu Dhabi)', category: 'Palace' },
      { label: 'Atlantis The Royal (Palm Jumeirah)', category: 'Palace' },
    ]
  },
};

const localizedDriverInstructions = [
  {
    id: 'silence',
    title: 'Silence souhaité à bord',
    desc: 'Trajet calme et reposant, idéal pour travailler ou se détendre sans distraction.',
  },
  {
    id: 'call_on_arrival',
    title: 'Appel ou SMS à l’arrivée',
    desc: 'Votre chauffeur vous avertit discrètement dès qu’il est stationné au point de rendez-vous.',
  },
  {
    id: 'luggage_help',
    title: 'Aide au port des bagages',
    desc: 'Prise en charge et chargement attentionné de vos bagages dès votre accueil.',
  },
  {
    id: 'cabin_temp',
    title: 'Température cabine personnalisée',
    desc: 'Climatisation fraîche ou cabine tempérée ajustée selon vos préférences.',
  },
];

const WELCOME_TEXTS = {
  fr: {
    welcome: 'Bienvenue',
    heroTitle: 'Commencez votre voyage',
    destinationPlaceholder: 'Saisissez votre destination',
    exploreServices: '↓ Explorez les voyages et les services',
    navHome: 'Accueil',
    navJourneys: 'Voyages',
    navHelp: 'Aide',
    servicesTitle: 'Explorez nos formules de voyage',
    servicesSubtitle: 'Sélectionnez la prestation adaptée à vos exigences de mobilité.',
    helpTitle: 'Assistance & Conciergerie VIP',
    helpSubtitle: 'Notre régie opérationnelle est à votre disposition 24h/24 et 7j/7.',
    helpWhatsapp: 'Échanger directement sur WhatsApp',
    helpPhone: 'Appeler la permanence (+33 1 84 80 56 76)',
    close: 'Fermer',
  },
  en: {
    welcome: 'Welcome',
    heroTitle: 'Start your journey',
    destinationPlaceholder: 'Where to? Enter destination',
    exploreServices: '↓ Explore journeys & services',
    navHome: 'Home',
    navJourneys: 'Journeys',
    navHelp: 'Help',
    servicesTitle: 'Explore our mobility services',
    servicesSubtitle: 'Select the bespoke private chauffeur service tailored to your needs.',
    helpTitle: 'VIP Concierge & Assistance',
    helpSubtitle: 'Our dispatch team is available 24/7.',
    helpWhatsapp: 'Chat directly on WhatsApp',
    helpPhone: 'Call dispatch hotline (+33 1 84 80 56 76)',
    close: 'Close',
  },
  es: {
    welcome: 'Bienvenido',
    heroTitle: 'Comience su viaje',
    destinationPlaceholder: 'Ingrese su destino',
    exploreServices: '↓ Explorar viajes y servicios',
    navHome: 'Inicio',
    navJourneys: 'Viajes',
    navHelp: 'Ayuda',
    servicesTitle: 'Explore nuestros servicios',
    servicesSubtitle: 'Seleccione el servicio de chófer privado adaptado a sus desplazamientos.',
    helpTitle: 'Asistencia y Conserjería VIP',
    helpSubtitle: 'Nuestra oficina de operaciones está disponible 24/7.',
    helpWhatsapp: 'Contactar por WhatsApp',
    helpPhone: 'Llamar al servicio 24/7 (+33 1 84 80 56 76)',
    close: 'Cerrar',
  },
  ar: {
    welcome: 'مرحباً بكم',
    heroTitle: 'ابدأ رحلتك',
    destinationPlaceholder: 'أدخل وجهتك',
    exploreServices: '↓ استكشف الرحلات والخدمات',
    navHome: 'الرئيسية',
    navJourneys: 'الرحلات',
    navHelp: 'المساعدة',
    servicesTitle: 'استكشف خدمات التنقل الفاخرة',
    servicesSubtitle: 'اختر الخدمة المناسبة لاحتياجات تنقلكم.',
    helpTitle: 'المساعدة وخدمة كبار الشخصيات',
    helpSubtitle: 'فريق العمليات متاح لخدمتكم على مدار الساعة 24/7.',
    helpWhatsapp: 'تواصل مباشر عبر واتساب',
    helpPhone: 'الاتصال بالخط الساخن (+33 1 84 80 56 76)',
    close: 'إغلاق',
  },
  zh: {
    welcome: '欢迎',
    heroTitle: '开启您的尊享旅程',
    destinationPlaceholder: '输入您的目的地',
    exploreServices: '↓ 探索专属行程与服务',
    navHome: '首页',
    navJourneys: '行程',
    navHelp: '帮助',
    servicesTitle: '探索我们的尊享出行服务',
    servicesSubtitle: '选择符合您出行期望的专属私享司机方案。',
    helpTitle: '贵宾礼宾与即时协助',
    helpSubtitle: '我们的调度中心 24/7 全天候在线为您服务。',
    helpWhatsapp: '通过 WhatsApp 直联',
    helpPhone: '致电 24/7 热线 (+33 1 84 80 56 76)',
    close: '关闭',
  },
  de: {
    welcome: 'Willkommen',
    heroTitle: 'Beginnen Sie Ihre Reise',
    destinationPlaceholder: 'Zielort eingeben',
    exploreServices: '↓ Reisen & Services entdecken',
    navHome: 'Startseite',
    navJourneys: 'Reisen',
    navHelp: 'Hilfe',
    servicesTitle: 'Entdecken Sie unsere Mobilitätsservices',
    servicesSubtitle: 'Wählen Sie den exklusiven Chauffeurservice nach Ihren Anforderungen.',
    helpTitle: 'VIP-Concierge & Betreuung',
    helpSubtitle: 'Unsere Einsatzzentrale steht Ihnen rund um die Uhr zur Verfügung.',
    helpWhatsapp: 'Direkt per WhatsApp kontaktieren',
    helpPhone: 'Hotline anrufen (+33 1 84 80 56 76)',
    close: 'Schließen',
  },
  it: {
    welcome: 'Benvenuto',
    heroTitle: 'Inizia il tuo viaggio',
    destinationPlaceholder: 'Inserisci la tua destinazione',
    exploreServices: '↓ Esplora viaggi e servizi',
    navHome: 'Home',
    navJourneys: 'Viaggi',
    navHelp: 'Aiuto',
    servicesTitle: 'Esplora i nostri servizi di mobilità',
    servicesSubtitle: 'Seleziona il servizio con autista privato su misura per le tue esigenze.',
    helpTitle: 'Concierge VIP & Assistenza',
    helpSubtitle: 'La nostra centrale operativa è a tua disposizione 24 ore su 24, 7 giorni su 7.',
    helpWhatsapp: 'Contattaci su WhatsApp',
    helpPhone: 'Chiama l\'assistenza (+33 1 84 80 56 76)',
    close: 'Chiudi',
  },
  pt: {
    welcome: 'Bem-vindo',
    heroTitle: 'Comece sua jornada',
    destinationPlaceholder: 'Digite seu destino',
    exploreServices: '↓ Conheça nossas viagens e serviços',
    navHome: 'Início',
    navJourneys: 'Viagens',
    navHelp: 'Ajuda',
    servicesTitle: 'Conheça nossos serviços de transporte',
    servicesSubtitle: 'Selecione o serviço de motorista particular ideal para sua viagem.',
    helpTitle: 'Concierge VIP & Atendimento',
    helpSubtitle: 'Nossa central de operações está à sua disposição 24h por dia, 7 dias por semana.',
    helpWhatsapp: 'Falar diretamente no WhatsApp',
    helpPhone: 'Ligar para a central (+33 1 84 80 56 76)',
    close: 'Fechar',
  },
  ru: {
    welcome: 'Добро пожаловать',
    heroTitle: 'Начните ваше путешествие',
    destinationPlaceholder: 'Укажите пункт назначения',
    exploreServices: '↓ Ознакомиться с поездками и услугами',
    navHome: 'Главная',
    navJourneys: 'Поездки',
    navHelp: 'Помощь',
    servicesTitle: 'Премиальные транспортные услуги',
    servicesSubtitle: 'Выберите поездку с личным водителем по вашим требованиям.',
    helpTitle: 'VIP-консьерж и поддержка',
    helpSubtitle: 'Наша диспетчерская служба работает круглосуточно 24/7.',
    helpWhatsapp: 'Связаться через WhatsApp',
    helpPhone: 'Позвонить на горячую линию (+33 1 84 80 56 76)',
    close: 'Закрыть',
  },
  ja: {
    welcome: 'ようこそ',
    heroTitle: '贅沢な旅の始まり',
    destinationPlaceholder: '目的地をご入力ください',
    exploreServices: '↓ サービス・プランを見る',
    navHome: 'ホーム',
    navJourneys: 'プラン一覧',
    navHelp: 'サポート',
    servicesTitle: '最高峰のモビリティサービス',
    servicesSubtitle: 'お客様のご要望に寄り添う専属ハイヤーサービスをご案内します。',
    helpTitle: 'VIPコンシェルジュ＆サポート',
    helpSubtitle: '専属デスクが24時間365日体制でお待ちしております。',
    helpWhatsapp: 'WhatsAppで相談する',
    helpPhone: 'デスクへ電話 (+33 1 84 80 56 76)',
    close: '閉じる',
  },
};

export default function ReservationPage() {
  const { t, city: currentCity, getCityPath, i18n } = useCity();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const rawLang = (i18n?.language || 'fr').split('-')[0].toLowerCase();
  const langKey = WELCOME_TEXTS[rawLang] ? rawLang : 'fr';

  const welcomeT = WELCOME_TEXTS[langKey] || WELCOME_TEXTS.fr;
  const isRtl = langKey === 'ar';

  const [menuOpen, setMenuOpen] = useState(false);
  const [showServicesSheet, setShowServicesSheet] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const cityToTerritory = {
    paris: 'france',
    bordeaux: 'france',
    'french-riviera': 'france',
    london: 'angleterre',
    suisse: 'suisse',
    usa: 'usa',
    italie: 'italie',
    uae: 'uae',
  };
  const fallbackTerritory = cityToTerritory[currentCity] || 'france';
  const territoryKey = (searchParams.get('territory') || fallbackTerritory).toLowerCase();
  const activeTerritory = TERRITORIES_DATA[territoryKey] || TERRITORIES_DATA.france;
  const LUXURY_SUGGESTIONS = activeTerritory.suggestions;

  const earliestDateTime = useMemo(() => getEarliestBookingDateTime(), []);
  const todayISO = useMemo(() => formatDateISO(new Date()), []);
  const tomorrowISO = useMemo(() => {
    const tm = new Date();
    tm.setDate(tm.getDate() + 1);
    return formatDateISO(tm);
  }, []);

  const formatDayFull = useCallback((dateStr) => {
    if (!dateStr) return '';
    try {
      const [y, m, d] = dateStr.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d);
      const formatted = dateObj.toLocaleDateString(i18n?.language || 'fr', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
      return formatted.charAt(0).toUpperCase() + formatted.slice(1);
    } catch (e) {
      return dateStr;
    }
  }, []);

  const formatDayShort = useCallback((dateStr) => {
    if (!dateStr) return '';
    try {
      const [y, m, d] = dateStr.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d);
      const formatted = dateObj.toLocaleDateString(i18n?.language || 'fr', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      });
      return formatted.charAt(0).toUpperCase() + formatted.slice(1);
    } catch (e) {
      return dateStr;
    }
  }, []);

  // Service selection: 'transfer' (default: Aller simple), 'hourly' (Chauffeur à l'heure), 'bespoke'
  
  const getLocalizedQuoteClass = useCallback((qc) => {
    const subMap = {
      'business-class': t('tunnel.qc_business_sub', qc.subtitle),
      'business-van': t('tunnel.qc_van_sub', qc.subtitle),
      'first-class': t('tunnel.qc_first_sub', qc.subtitle),
    };
    const descMap = {
      'business-class': t('tunnel.qc_business_desc', qc.desc),
      'business-van': t('tunnel.qc_van_desc', qc.desc),
      'first-class': t('tunnel.qc_first_desc', qc.desc),
    };
    return {
      ...qc,
      subtitle: subMap[qc.id] || qc.subtitle,
      desc: descMap[qc.id] || qc.desc,
      passengers: t('tunnel.up_to_passengers', "Jusqu'à {{count}} passagers", { count: qc.maxPassengers }),
      luggage: t('tunnel.max_luggage', "{{count}} valises max", { count: qc.maxLuggage }),
    };
  }, [t]);

  const getLocalizedLargeGroup = useCallback((v) => {
    const subMap = {
      'sprinter-7-vip': t('tunnel.lg_7_sub', v.subtitle),
      'sprinter-14-vip': t('tunnel.lg_14_sub', v.subtitle),
      'sprinter-19-standard': t('tunnel.lg_19_sub', v.subtitle),
    };
    const descMap = {
      'sprinter-7-vip': t('tunnel.lg_7_desc', v.desc),
      'sprinter-14-vip': t('tunnel.lg_14_desc', v.desc),
      'sprinter-19-standard': t('tunnel.lg_19_desc', v.desc),
    };
    return {
      ...v,
      subtitle: subMap[v.id] || v.subtitle,
      desc: descMap[v.id] || v.desc,
      passengers: t('tunnel.up_to_passengers', "Jusqu'à {{count}} passagers", { count: v.maxPassengers }),
      luggage: t('tunnel.max_luggage', "{{count}} valises max", { count: v.maxLuggage }),
    };
  }, [t]);

  const getLocalizedPrestige = useCallback((v) => {
    const subMap = {
      'maybach': t('tunnel.pv_maybach_sub', v.subtitle),
      'rolls-phantom': t('tunnel.pv_phantom_sub', v.subtitle),
      'rolls-cullinan': t('tunnel.pv_cullinan_sub', v.subtitle),
      'cadillac-escalade': t('tunnel.pv_escalade_sub', v.subtitle),
      'range-rover': t('tunnel.pv_rangerover_sub', v.subtitle),
    };
    const descMap = {
      'maybach': t('tunnel.pv_maybach_desc', v.desc),
      'rolls-phantom': t('tunnel.pv_phantom_desc', v.desc),
      'rolls-cullinan': t('tunnel.pv_cullinan_desc', v.desc),
      'cadillac-escalade': t('tunnel.pv_escalade_desc', v.desc),
      'range-rover': t('tunnel.pv_rangerover_desc', v.desc),
    };
    return {
      ...v,
      subtitle: subMap[v.id] || v.subtitle,
      desc: descMap[v.id] || v.desc,
      passengers: t('tunnel.up_to_passengers', "Jusqu'à {{count}} passagers", { count: v.maxPassengers }),
      luggage: t('tunnel.max_luggage', "{{count}} valises max", { count: v.maxLuggage }),
    };
  }, [t]);

  const localizedDriverInstructions = useMemo(() => [
    {
      id: 'silence',
      title: t('tunnel.driver_silence_title', 'Silence souhaité à bord'),
      desc: t('tunnel.driver_silence_desc', 'Trajet calme et reposant, idéal pour travailler ou se détendre sans distraction.'),
    },
    {
      id: 'call_on_arrival',
      title: t('tunnel.driver_call_title', 'Appel ou SMS à l’arrivée'),
      desc: t('tunnel.driver_call_desc', 'Votre chauffeur vous avertit discrètement dès qu’il est stationné au point de rendez-vous.'),
    },
    {
      id: 'luggage_help',
      title: t('tunnel.driver_luggage_title', 'Aide au port des bagages'),
      desc: t('tunnel.driver_luggage_desc', 'Prise en charge et chargement attentionné de vos bagages dès votre accueil.'),
    },
    {
      id: 'cabin_temp',
      title: t('tunnel.driver_temp_title', 'Température cabine personnalisée'),
      desc: t('tunnel.driver_temp_desc', 'Climatisation fraîche ou cabine tempérée ajustée selon vos préférences.'),
    },
  ], [t]);

  const initialService = searchParams.get('service') || 'transfer';
  const [service, setService] = useState(initialService);

  // Step counter (starts at Step 1: Réservez un voyage)
  const [step, setStep] = useState(() => {
    const s = searchParams.get('step');
    if (s && !isNaN(parseInt(s, 10)) && parseInt(s, 10) > 0) return parseInt(s, 10);
    return 1;
  });

  const [serviceMenuOpen, setServiceMenuOpen] = useState(false);
  const [urgentModalOpen, setUrgentModalOpen] = useState(false);
  const [activeInputFocus, setActiveInputFocus] = useState(null); // 'pickup' | 'destination' | null

  // Direction for slide animation: 1 = forward, -1 = backward
  const [direction, setDirection] = useState(1);

  // Transfer & Hourly inputs
  const pickupAutocomplete = useAddressAutocomplete(searchParams.get('pickup') || '', currentCity || 'paris');
  const destAutocomplete = useAddressAutocomplete(searchParams.get('destination') || '', currentCity || 'paris');
  
  const pickup = pickupAutocomplete.query;
  const setPickup = pickupAutocomplete.setQuery;
  const destination = destAutocomplete.query;
  const setDestination = destAutocomplete.setQuery;
  const [destScreen0Open, setDestScreen0Open] = useState(false);

  const [pickupCoords, setPickupCoords] = useState(null);
  const [destCoords, setDestCoords] = useState(null);
  const [distanceKm, setDistanceKm] = useState(null);

  const [date, setDate] = useState(() => searchParams.get('date') || formatDateISO(earliestDateTime));
  const [time, setTime] = useState(() => searchParams.get('time') || formatTimeHHMM(earliestDateTime));
  const [duration, setDuration] = useState(searchParams.get('duration') || '3 heures');
  const [customHours, setCustomHours] = useState('5');

  // Multiple transfers support (Aller-Retour & trajets additionnels)
  const [extraTransfers, setExtraTransfers] = useState([]);

  const addReturnTransfer = () => {
    setExtraTransfers((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        pickup: destination || '',
        destination: pickup || '',
        date: tomorrowISO || date,
        time: time || '14:00',
        flightNumber: '',
        terminal: '',
      },
    ]);
  };

  const removeExtraTransfer = (id) => {
    setExtraTransfers((prev) => prev.filter((t) => t.id !== id));
  };

  const updateExtraTransfer = (id, field, value) => {
    setExtraTransfers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, [field]: value } : t))
    );
  };

  const swapExtraTransferAddresses = (id) => {
    setExtraTransfers((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, pickup: t.destination, destination: t.pickup } : t
      )
    );
  };

  // Multi-day custom schedule for hourly service
  const [scheduleDays, setScheduleDays] = useState(() => [
    {
      id: 1,
      date: searchParams.get('date') || formatDateISO(earliestDateTime),
      startTime: searchParams.get('time') || '09:00',
      endTime: '17:00',
      hours: 8,
      isFlexible: false,
    },
  ]);
  const [hasLongDistance, setHasLongDistance] = useState(false);
  const [longDistanceCities, setLongDistanceCities] = useState('');

  const computeSlotHours = (startTime, endTime) => {
    if (!startTime || !endTime) return 3;
    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    let diff = (eh * 60 + (em || 0)) - (sh * 60 + (sm || 0));
    if (diff <= 0) diff += 24 * 60;
    return Math.max(1, Math.round(diff / 60));
  };

  const totalScheduleHours = useMemo(() => {
    return scheduleDays.reduce((acc, d) => acc + (d.hours || 0), 0);
  }, [scheduleDays]);

  const toggleDayFlexible = (dayId) => {
    setScheduleDays((prev) =>
      prev.map((d) => (d.id === dayId ? { ...d, isFlexible: !d.isFlexible } : d))
    );
  };

  const setDayFlexible = (dayId, isFlexible) => {
    setScheduleDays((prev) =>
      prev.map((d) => (d.id === dayId ? { ...d, isFlexible } : d))
    );
  };

  const setDayHours = (dayId, rawHours) => {
    const hours = Math.max(1, Math.min(24, parseInt(rawHours, 10) || 8));
    setScheduleDays((prev) =>
      prev.map((d) => {
        if (d.id !== dayId) return d;
        const [sh, sm] = (d.startTime || '09:00').split(':').map(Number);
        const endH = (sh + hours) % 24;
        const endHStr = String(endH).padStart(2, '0');
        const endMStr = String(sm || 0).padStart(2, '0');
        return {
          ...d,
          hours,
          endTime: `${endHStr}:${endMStr}`,
        };
      })
    );
  };

  const setDayPresetHours = setDayHours;

  const updateDayStartTime = (dayId, newStart) => {
    setScheduleDays((prev) =>
      prev.map((d) => {
        if (d.id !== dayId) return d;
        const currentHours = d.hours || 8;
        const [sh, sm] = newStart.split(':').map(Number);
        const endH = (sh + currentHours) % 24;
        const endHStr = String(endH).padStart(2, '0');
        const endMStr = String(sm || 0).padStart(2, '0');
        return {
          ...d,
          startTime: newStart,
          endTime: `${endHStr}:${endMStr}`,
          isFlexible: false,
        };
      })
    );
  };

  const updateDayEndTime = (dayId, newEnd) => {
    setScheduleDays((prev) =>
      prev.map((d) => {
        if (d.id !== dayId) return d;
        const updated = { ...d, endTime: newEnd };
        updated.hours = computeSlotHours(updated.startTime, newEnd);
        return updated;
      })
    );
  };

  const updateDayTime = (dayId, field, value) => {
    setScheduleDays((prev) =>
      prev.map((d) => {
        if (d.id !== dayId) return d;
        const updated = { ...d, [field]: value };
        updated.hours = computeSlotHours(updated.startTime, updated.endTime);
        return updated;
      })
    );
  };

  const updateDayDate = (dayId, value) => {
    setScheduleDays((prev) =>
      prev.map((d) => (d.id === dayId ? { ...d, date: value } : d))
    );
  };

  const addScheduleDay = () => {
    setScheduleDays((prev) => {
      const lastDay = prev[prev.length - 1];
      let nextDateStr = todayISO;
      if (lastDay && lastDay.date) {
        try {
          const d = new Date(lastDay.date);
          d.setDate(d.getDate() + 1);
          nextDateStr = d.toISOString().split('T')[0];
        } catch (e) {
          nextDateStr = todayISO;
        }
      }
      const newId = prev.length > 0 ? Math.max(...prev.map((item) => item.id)) + 1 : 1;
      const defaultHours = lastDay ? lastDay.hours : 8;
      return [
        ...prev,
        {
          id: newId,
          date: nextDateStr,
          startTime: '09:00',
          endTime: '17:00',
          hours: defaultHours,
          isFlexible: true,
        },
      ];
    });
  };

  const addScheduleWeek = () => {
    setScheduleDays((prev) => {
      const lastDay = prev[prev.length - 1];
      let baseDate = new Date();
      if (lastDay && lastDay.date) {
        try {
          baseDate = new Date(lastDay.date);
        } catch (e) {
          baseDate = new Date();
        }
      }
      const maxId = prev.length > 0 ? Math.max(...prev.map((item) => item.id)) : 0;
      const defaultHours = lastDay ? lastDay.hours : 8;
      const newDays = [];
      for (let i = 1; i <= 7; i++) {
        const d = new Date(baseDate);
        d.setDate(d.getDate() + i);
        const nextDateStr = d.toISOString().split('T')[0];
        newDays.push({
          id: maxId + i,
          date: nextDateStr,
          startTime: '09:00',
          endTime: '17:00',
          hours: defaultHours,
          isFlexible: true,
        });
      }
      return [...prev, ...newDays];
    });
  };

  const removeScheduleDay = (dayId) => {
    if (scheduleDays.length <= 1) return;
    setScheduleDays((prev) => prev.filter((d) => d.id !== dayId));
  };

  const setNumberOfDays = (count) => {
    const targetCount = Math.max(1, Math.min(30, count));
    setScheduleDays((prev) => {
      if (prev.length === targetCount) return prev;
      if (prev.length < targetCount) {
        const newDays = [...prev];
        const lastDay = prev[prev.length - 1];
        const defaultHours = lastDay ? lastDay.hours : 8;
        const defaultStartTime = lastDay ? lastDay.startTime : '09:00';
        for (let i = prev.length; i < targetCount; i++) {
          let nextDate = todayISO;
          try {
            const lastDate = newDays[newDays.length - 1]?.date || todayISO;
            const d = new Date(lastDate);
            d.setDate(d.getDate() + 1);
            nextDate = d.toISOString().split('T')[0];
          } catch (e) {
            nextDate = todayISO;
          }
          newDays.push({
            id: Date.now() + i,
            date: nextDate,
            startTime: defaultStartTime,
            endTime: '17:00',
            hours: defaultHours,
            isFlexible: true,
          });
        }
        return newDays;
      } else {
        return prev.slice(0, targetCount);
      }
    });
  };

  const getFallbackSuggestions = (text) => {
    const query = (text || '').trim().toLowerCase();
    if (!query) return LUXURY_SUGGESTIONS.slice(0, 6);
    const popular = getPopularDestinations(currentCity, query).map((p) => ({
      label: p.label,
      category: p.subtitle || p.type || 'Lieu d’intérêt',
    }));
    const luxury = LUXURY_SUGGESTIONS.filter(
      (item) =>
        item.label.toLowerCase().includes(query) ||
        (item.category && item.category.toLowerCase().includes(query))
    );
    const combined = [...popular, ...luxury];
    const unique = [];
    const seen = new Set();
    for (const item of combined) {
      const key = item.label.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(item);
      }
    }
    return unique.slice(0, 6);
  };

  const [fleetMode, setFleetMode] = useState(() => {
    const fromUrl = searchParams.get('vehicle');
    if (fromUrl) {
      if (LARGE_GROUPS_VEHICLES.some((v) => v.id === fromUrl)) return 'large-groups';
      if (PRESTIGE_VEHICLES.some((v) => v.id === fromUrl)) return 'prestige';
    }
    return 'standard';
  });
  const [largeGroupCapacity, setLargeGroupCapacity] = useState('all');

  const [selectedVehicle, setSelectedVehicle] = useState(() => {
    const fromUrl = searchParams.get('vehicle');
    if (fromUrl) {
      if (fromUrl === 'classe-e' || fromUrl === 'tesla-y' || fromUrl === 'bmw-i5') return 'business-class';
      if (fromUrl === 'classe-v') return 'business-van';
      if (fromUrl === 'classe-s') return 'first-class';
      if (VEHICLES.some((v) => v.id === fromUrl)) return fromUrl;
    }
    return 'business-class';
  });
  const [vehicleAngles, setVehicleAngles] = useState({});

  const [passengerCount, setPassengerCount] = useState('1');
  const [luggageCount, setLuggageCount] = useState('0');
  const [flightNumber, setFlightNumber] = useState('');

  // Options & Instructions chauffeur
  const [driverInstructions, setDriverInstructions] = useState([]);
  const [specialRequests, setSpecialRequests] = useState('');

  const toggleDriverInstruction = (id) => {
    setDriverInstructions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Contact details
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');

  // Bespoke Flow inputs
  const [bespokeText, setBespokeText] = useState('');

  // Form submission state
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errorMessage, setErrorMessage] = useState('');

  // Geocode addresses automatically
  const geocodeAddress = useCallback(async (text) => {
    if (!text || text.trim().length < 3) return null;
    try {
      const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(text)}&limit=1`);
      if (res.ok) {
        const data = await res.json();
        if (data.features && data.features.length > 0) {
          return data.features[0].geometry.coordinates;
        }
      }
    } catch (e) {}
    return null;
  }, []);

  useEffect(() => {
    if (pickup && pickup.trim().length >= 4 && !pickupCoords) {
      const timer = setTimeout(() => {
        geocodeAddress(pickup).then((coords) => {
          if (coords) setPickupCoords(coords);
        });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [pickup, pickupCoords, geocodeAddress]);

  useEffect(() => {
    if (destination && destination.trim().length >= 4 && !destCoords) {
      const timer = setTimeout(() => {
        geocodeAddress(destination).then((coords) => {
          if (coords) setDestCoords(coords);
        });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [destination, destCoords, geocodeAddress]);

  // Real-time distance calculation
  useEffect(() => {
    if (service === 'transfer' && pickupCoords && destCoords) {
      getDrivingDistanceKm(pickupCoords, destCoords).then((dist) => {
        if (dist) setDistanceKm(dist);
      });
    }
  }, [service, pickupCoords, destCoords]);

  // Context-aware airport check: true if pickup or destination contains airport
  const isAirportTrip = useMemo(
    () => containsAirport(pickup) || containsAirport(destination),
    [pickup, destination]
  );

  // Selected vehicle object
  const selectedVehicleData = useMemo(() => {
    let match = VEHICLES.find((v) => v.id === selectedVehicle);
    if (!match && selectedVehicle) {
      match = VEHICLES.find((v) => v.aliasOf === selectedVehicle);
    }
    if (match && match.aliasOf) {
      match = VEHICLES.find((v) => v.id === match.aliasOf) || match;
    }
    const raw = match || QUOTE_CLASSES[0];
    if (QUOTE_CLASSES.some(qc => qc.id === raw.id)) return getLocalizedQuoteClass(raw);
    if (LARGE_GROUPS_VEHICLES.some(lg => lg.id === raw.id)) return getLocalizedLargeGroup(raw);
    if (PRESTIGE_VEHICLES.some(pv => pv.id === raw.id)) return getLocalizedPrestige(raw);
    return raw;
  }, [selectedVehicle, getLocalizedQuoteClass, getLocalizedLargeGroup, getLocalizedPrestige]);

  // Pricing calculation
  const calculatedPrice = useMemo(() => {
    if (!selectedVehicle) return null;
    const base = calculateTripPrice({
      city: currentCity || 'paris',
      serviceType: service === 'hourly' ? 'hourly' : 'transfer',
      vehicleId: selectedVehicle,
      duration: service === 'hourly' ? totalScheduleHours : (duration === 'custom' ? `${customHours} heures` : duration),
      distanceKm: distanceKm || 25,
      pickup,
      destination,
      time: service === 'hourly' ? (scheduleDays[0]?.startTime || '09:00') : time,
      isLongDistance: hasLongDistance,
      options: {},
      lang: i18n?.language === 'en' ? 'en' : 'fr',
    });
    if (service === 'transfer' && extraTransfers.length > 0 && base) {
      const count = 1 + extraTransfers.length;
      return {
        ...base,
        totalPrice: base.totalPrice * count,
        calculationDetails: `${base.calculationDetails} × ${count} transferts`,
      };
    }
    return base;
  }, [
    currentCity,
    service,
    selectedVehicle,
    duration,
    customHours,
    distanceKm,
    pickup,
    destination,
    time,
    totalScheduleHours,
    hasLongDistance,
    scheduleDays,
    extraTransfers,
    i18n?.language,
  ]);

  // Navigation handlers — simplified 4-step tunnel
  const goToNextStep = () => {
    setDirection(1);
    setStep((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToPrevStep = () => {
    setDirection(-1);
    if (step <= 1) {
      navigate(getCityPath('/'));
    } else {
      setStep((prev) => prev - 1);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwapAddresses = () => {
    const prevPickup = pickup;
    const prevPickupCoords = pickupCoords;
    setPickup(destination || '');
    setPickupCoords(destCoords || null);
    setDestination(prevPickup || '');
    setDestCoords(prevPickupCoords || null);
  };

  const handleSelectSuggestion = (place) => {
    if (activeInputFocus === 'pickup' || (!pickup && destination)) {
      setPickup(place.label);
      if (place.coordinates) setPickupCoords(place.coordinates);
    } else {
      setDestination(place.label);
      if (place.coordinates) setDestCoords(place.coordinates);
    }
    setActiveInputFocus(null);
  };

  const selectService = (type) => {
    setService(type);
    setDirection(1);
    setStep(1);
  };

  // Voice Recognition for Bespoke flow
  const {
    isListening,
    errorMessage: voiceError,
    voiceLang,
    setVoiceLang,
    toggleListening: toggleSpeechRecognition,
  } = useVoiceDictation({
    value: bespokeText,
    onChange: setBespokeText,
    initialLang: i18n?.language?.startsWith('en') ? 'en-US' : 'fr-FR',
  });


  // Formatted WhatsApp message for direct continuation
  const whatsappQuoteText = useMemo(() => {
    const cityName = currentCity ? (currentCity.charAt(0).toUpperCase() + currentCity.slice(1)) : 'Paris';
    const lines = [
      `*DEMANDE DE DEVIS SELY PRIVÉ*`,
      `• Service : ${service === 'transfer' ? 'Transfert' : service === 'hourly' ? 'Chauffeur à la journée' : 'Sur-mesure'}`,
      `• Destination / Ville : ${cityName}`,
      pickup ? `• Prise en charge : ${pickup}` : null,
      destination ? `• Destination : ${destination}` : null,
      date ? `• Date : ${date} à ${time}` : null,
      selectedVehicleData ? `• Véhicule : ${selectedVehicleData.name}` : null,
      phone ? `• Téléphone : ${phone}` : null,
      email ? `• Email : ${email}` : null,
      flightNumber ? `• N° Vol : ${flightNumber}` : null,
      specialRequests ? `• Instructions : ${specialRequests}` : null,
      bespokeText ? `• Demande sur-mesure : ${bespokeText}` : null,
      `\nPouvez-vous me confirmer la disponibilité et le tarif ? Merci.`
    ].filter(Boolean).join('\n');
    return encodeURIComponent(lines);
  }, [currentCity, service, pickup, destination, date, time, selectedVehicleData, phone, email, flightNumber, specialRequests, bespokeText]);

  // Final submit handler
  const handleFinalSubmit = async (e, paymentAction = 'quote') => {
    if (e && e.preventDefault) e.preventDefault();
    setStatus('loading');

    const cityName = currentCity ? (currentCity.charAt(0).toUpperCase() + currentCity.slice(1)) : 'Paris';

    try {
      const accessKey = getFormAccessKey();
      let payload = {};

      if (service === 'bespoke') {
        payload = {
          access_key: accessKey,
          subject: `Demande Sur-Mesure & Événements [${cityName}] - SELY`,
          from_name: `${firstName || 'Client'} ${lastName || ''}`.trim(),
          Ville: cityName,
          Service: 'Demande Sur-Mesure & Événements',
          Téléphone: phone,
          Email: email,
          Description: bespokeText,
        };
      } else {
        const formattedSchedule = scheduleDays
          .map((d, idx) => {
            if (d.isFlexible) {
              return `Jour ${idx + 1} (${d.date}) : ${d.hours}h flexibles (horaires libres)`;
            }
            return `Jour ${idx + 1} (${d.date}) : ${d.startTime} à ${d.endTime} (${d.hours}h)`;
          })
          .join('\n');

        payload = {
          access_key: accessKey,
          subject: `🚗 Réservation ${service === 'transfer' ? 'Transfert' : 'Mise à disposition'} [${cityName}] - ${selectedVehicleData.name}`,
          from_name: `${firstName} ${lastName}`,
          Ville: cityName,
          Service: service === 'transfer'
            ? 'Transfert Point A à Point B'
            : `Mise à disposition (${scheduleDays.length} jours · ${totalScheduleHours}h au total)`,
          Départ: pickup,
          Destination: service === 'transfer'
            ? destination
            : (hasLongDistance ? `Longue distance : ${longDistanceCities || 'Oui'}` : 'Local & Agglomération'),
          Date: service === 'hourly' ? `${scheduleDays[0]?.date || date} (Début)` : date,
          Heure: service === 'hourly' ? `${scheduleDays[0]?.startTime || time}` : time,
          'Planning détaillé': service === 'hourly' ? formattedSchedule : '—',
          'Trajets longue distance': hasLongDistance ? `Oui (${longDistanceCities || 'Non spécifié'})` : 'Non (Local)',
          Véhicule: selectedVehicleData.name,
          Passagers: `Jusqu'à ${selectedVehicleData.maxPassengers} passagers (Capacité max)`,
          Bagages: `${selectedVehicleData.maxLuggage} valises max`,
          'Numéro de vol': isAirportTrip && flightNumber ? flightNumber : '—',
          'Instructions chauffeur': driverInstructions.length > 0
            ? driverInstructions.map((id) => localizedDriverInstructions.find((item) => item.id === id)?.title || id).join(', ')
            : 'Standards VIP',
          'Précisions particulières': specialRequests || 'Aucune',
          Prénom: firstName,
          Nom: lastName,
          Email: email,
          Téléphone: phone,
          Société: company || '—',
          Tarif: 'Sur devis',
          'Action client': 'Demande de devis',
        };

        // Add to local admin store
        try {
          useBookingsStore.getState().addBooking({
            serviceType: service,
            vehicle: selectedVehicleData.name,
            vehicleId: selectedVehicle,
            pickup,
            destination: service === 'transfer' ? destination : (hasLongDistance ? longDistanceCities : 'Local'),
            date: service === 'hourly' ? scheduleDays[0]?.date || date : date,
            time: service === 'hourly' ? scheduleDays[0]?.startTime || time : time,
            duration: service === 'hourly' ? `${scheduleDays.length} jours / ${totalScheduleHours}h` : '',
            notes: service === 'hourly' ? `Planning:\n${formattedSchedule}\nLongue distance: ${hasLongDistance ? (longDistanceCities || 'Oui') : 'Non'}` : '',
            passengers: selectedVehicleData.maxPassengers || 1,
            luggage: selectedVehicleData.maxLuggage || 0,
            flightNumber: isAirportTrip ? flightNumber : '',
            client: {
              firstName,
              lastName,
              email,
              phone,
              company,
            },
            price: calculatedPrice?.totalPrice || 0,
            status: 'confirmed',
          });
        } catch (e) {}
      }

      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setStatus('success');

        const quoteRef = `SELY-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
        const quoteData = {
          ref: quoteRef,
          createdAt: new Date().toISOString(),
          service: service,
          serviceLabel: service === 'transfer'
            ? 'Transfert Point A à Point B'
            : (service === 'hourly'
                ? `Mise à disposition (${scheduleDays.length} j · ${totalScheduleHours}h)`
                : 'Demande Sur-Mesure & Événements'),
          cityName: cityName,
          vehicleName: selectedVehicleData?.name,
          vehicleImage: selectedVehicleData?.image,
          vehicleCategory: selectedVehicleData?.category,
          pickup: pickup,
          destination: service === 'transfer'
            ? destination
            : (hasLongDistance ? (longDistanceCities || 'Longue distance') : 'Local & Agglomération'),
          date: service === 'hourly' ? (scheduleDays[0]?.date || date) : date,
          time: service === 'hourly' ? (scheduleDays[0]?.startTime || time) : time,
          scheduleDays: service === 'hourly' ? scheduleDays : null,
          totalHours: service === 'hourly' ? totalScheduleHours : null,
          passengers: selectedVehicleData?.maxPassengers,
          luggage: selectedVehicleData?.maxLuggage,
          flightNumber: isAirportTrip && flightNumber ? flightNumber : null,
          driverInstructions: driverInstructions.length > 0
            ? driverInstructions.map((id) => localizedDriverInstructions.find((item) => item.id === id)?.title || id)
            : [],
          specialRequests: specialRequests || null,
          client: {
            firstName,
            lastName,
            email,
            phone,
            company: company || '',
          },
          bespokeText: service === 'bespoke' ? bespokeText : null,
          estimatedPrice: calculatedPrice?.totalPrice || null,
        };

        try {
          sessionStorage.setItem('sely_latest_quote', JSON.stringify(quoteData));
        } catch (err) {}

        // Google Ads conversion event: Demande de devis (1)
        trackQuoteConversion(quoteData);

        navigate(getCityPath('/reservation-succes'), { state: quoteData });
      } else {
        setStatus('error');
        setErrorMessage("Une erreur est survenue lors de l'envoi de votre réservation. Veuillez nous joindre directement par téléphone.");
      }
    } catch (e) {
      setStatus('error');
      setErrorMessage("Une erreur réseau est survenue. Veuillez vérifier votre connexion.");
    }
  };

  // Step counter — new 4-step tunnel
  const displayedStep = step;

  const displayedTotalSteps = useMemo(() => {
    if (service === 'bespoke') return 2;
    return 4; // transfer and hourly both have 4 steps
  }, [service]);

  const progressPct = useMemo(() => {
    if (step === 0) return 0;
    return Math.min(100, Math.round((displayedStep / displayedTotalSteps) * 100));
  }, [step, displayedStep, displayedTotalSteps]);

  // Email format validation
  const isEmailValid = useMemo(() => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email?.trim() || '');
  }, [email]);

  // Framer Motion slide variants
  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? 30 : -30,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
    },
    exit: (dir) => ({
      x: dir > 0 ? -30 : 30,
      opacity: 0,
      transition: { duration: 0.2, ease: 'easeIn' },
    }),
  };

  if (step <= 1) {
    return (
      <div className={`${styles.voyageScreenWrapper} ${isRtl ? styles.rtl : ''}`}>
        {/* Top bar: Back circle button + Serif Title */}
        <header className={styles.voyageHeader}>
          <button
            type="button"
            onClick={goToPrevStep}
            className={styles.backCircleBtn}
            aria-label={t('tunnel.back_to_home', "Retour à l'accueil")}
          >
            <ChevronLeft size={22} strokeWidth={1.8} />
          </button>
          <h1 className={styles.voyageTitle}>
            {t('tunnel.reserve_title', 'Réservez un voyage')}
          </h1>
        </header>

        {/* Top Service Switcher: Aller simple & Mise à disposition (directly visible) + Demande urgente */}
        <div className={styles.topServiceSwitcherWrapper}>
          <div className={styles.topServiceSwitcher}>
            {/* Bouton 1 : Aller simple */}
            <button
              type="button"
              onClick={() => {
                setService('transfer');
                setServiceMenuOpen(false);
              }}
              className={`${styles.serviceSwitchBtn} ${service === 'transfer' ? styles.serviceSwitchBtnActive : ''}`}
              id="service-transfer-btn"
            >
              <Route size={15} strokeWidth={2} />
              <span>{t('tunnel.service_transfer_label', 'Aller simple')}</span>
            </button>

            {/* Bouton 2 : Mise à disposition */}
            <button
              type="button"
              onClick={() => {
                setService('hourly');
                setServiceMenuOpen(false);
              }}
              className={`${styles.serviceSwitchBtn} ${service === 'hourly' ? styles.serviceSwitchBtnActive : ''}`}
              id="service-hourly-btn"
            >
              <Clock size={15} strokeWidth={2} />
              <span>{t('tunnel.service_hourly_label', 'Mise à disposition')}</span>
            </button>
          </div>

          {/* Bouton 3 : Demande urgente */}
          <button
            type="button"
            onClick={() => setUrgentModalOpen(true)}
            className={styles.urgentPillBtn}
            id="urgent-request-pill"
          >
            <Sparkles size={15} strokeWidth={1.8} style={{ color: '#b8903c' }} />
            <span>{t('tunnel.urgent_pill_label', 'Demande urgente')}</span>
          </button>
        </div>

        {/* Transfer Options Row: Button for multiple transfers */}
        {service === 'transfer' && (
          <div className={styles.transferModePillsRow}>
            <button
              type="button"
              onClick={() => {
                if (extraTransfers.length === 0) {
                  addReturnTransfer();
                } else {
                  setExtraTransfers([]);
                }
              }}
              className={`${styles.transferTypePill} ${extraTransfers.length > 0 ? styles.transferTypePillActive : ''}`}
            >
              <Repeat size={14} />
              <span>
                {extraTransfers.length > 0
                  ? `${t('tunnel.multiple_transfers_active', 'Plusieurs transferts')} (${1 + extraTransfers.length})`
                  : t('tunnel.multiple_transfers_btn', '+ Ajouter un trajet retour / Plusieurs transferts')}
              </span>
            </button>
          </div>
        )}

        {/* Underline Inputs Container */}
        <div className={styles.inputsContainer}>
          {/* Pickup field */}
          <div className={styles.fieldBlock}>
            <label className={styles.fieldLabel}>
              {service === 'hourly' ? t('tunnel.pickup_hourly_label', 'Point de prise en charge') : t('tunnel.pickup_label', 'Lieu de prise en charge')}
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                type="text"
                className={styles.underlineInputClean}
                placeholder={t('tunnel.pickup_placeholder', 'Aéroport, adresse, hôtel, ...')}
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                onFocus={() => setActiveInputFocus('pickup')}
                id="pickup-input"
                autoComplete="off"
                style={{ paddingRight: pickup ? '2rem' : '0' }}
              />
              {pickup && (
                <button
                  type="button"
                  onClick={() => setPickup('')}
                  className={styles.clearBtn}
                  style={{ position: 'absolute', right: 0 }}
                  aria-label={t('tunnel.remove', 'Effacer')}
                >
                  <X size={16} />
                </button>
              )}
            </div>
            {pickup && pickup.trim().length >= 3 && !pickupCoords && (
              <span className={styles.unverifiedFieldHint}>
                ℹ️ {t('tunnel.address_to_confirm', 'Adresse à confirmer par nos services')}
              </span>
            )}

            {/* Pickup temporary autocomplete / suggestions dropdown */}
            {activeInputFocus === 'pickup' && (
              <>
                <div
                  style={{ position: 'fixed', inset: 0, zIndex: 140 }}
                  onClick={() => setActiveInputFocus(null)}
                />
                <div className={styles.fieldSuggestionsDropdown}>
                  {(!pickup || pickup.trim().length < 2) ? (
                    <>
                      <div className={styles.sugSectionTitle}>
                        <Sparkles size={13} />
                        <span>{t('tunnel.popular_destinations', 'Destinations populaires & aéroports')}</span>
                      </div>
                      {getPopularDestinations(currentCity).slice(0, 6).map((p, idx) => (
                        <button
                          key={p.id || idx}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setPickup(p.label);
                            if (p.coordinates) setPickupCoords(p.coordinates);
                            pickupAutocomplete.setSuggestions([]);
                            setActiveInputFocus(null);
                          }}
                          className={styles.fieldSuggestionItem}
                        >
                          <div className={styles.sugIconCircle}>
                            {p.type === 'airport' ? <PlaneTakeoff size={16} /> : <MapPin size={16} />}
                          </div>
                          <div className={styles.sugDetails}>
                            <span className={styles.sugMain}>{p.label}</span>
                            <span className={styles.sugSub}>{p.subtitle}</span>
                          </div>
                        </button>
                      ))}
                    </>
                  ) : (
                    <>
                      {pickupAutocomplete.isLoading && (
                        <div className={styles.sugLoadingState}>
                          <Loader2 size={14} className={styles.spinner} />
                          <span>{t('tunnel.searching_address', 'Recherche d’adresses...')}</span>
                        </div>
                      )}
                      {pickupAutocomplete.suggestions && pickupAutocomplete.suggestions.length > 0 ? (
                        <>
                          <div className={styles.sugSectionTitle}>
                            <Search size={13} />
                            <span>{t('tunnel.search_results', 'Résultats d’adresses')}</span>
                          </div>
                          {pickupAutocomplete.suggestions.map((s, idx) => (
                            <button
                              key={s.id || idx}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                setPickup(s.label);
                                if (s.coordinates) setPickupCoords(s.coordinates);
                                pickupAutocomplete.setSuggestions([]);
                                setActiveInputFocus(null);
                              }}
                              className={styles.fieldSuggestionItem}
                            >
                              <div className={styles.sugIconCircle}>
                                {s.isAirport ? <PlaneTakeoff size={16} /> : <MapPin size={16} />}
                              </div>
                              <div className={styles.sugDetails}>
                                <span className={styles.sugMain}>{s.label}</span>
                              </div>
                            </button>
                          ))}
                        </>
                      ) : (
                        !pickupAutocomplete.isLoading && (
                          <div className={styles.sugEmptyState}>
                            <span>{t('tunnel.no_address_found', 'Aucune adresse exacte trouvée. Vous pouvez conserver cette saisie, elle sera confirmée par notre équipe.')}</span>
                          </div>
                        )
                      )}
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Floating Swap Button */}
          <button
            type="button"
            onClick={handleSwapAddresses}
            className={styles.swapBtnFloating}
            aria-label={t('tunnel.swap_addresses', 'Inverser les adresses')}
            title={t('tunnel.swap_addresses', 'Inverser les adresses')}
          >
            <ArrowUpDown size={17} strokeWidth={1.8} />
          </button>

          {/* Destination field */}
          <div className={styles.fieldBlock}>
            <label className={styles.fieldLabel}>
              {service === 'hourly' ? t('tunnel.dest_hourly_label', 'Zone de déplacement (optionnel)') : t('tunnel.dest_label', 'Destination')}
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                type="text"
                className={styles.underlineInputClean}
                placeholder={service === 'hourly' ? t('tunnel.dest_hourly_placeholder', 'Paris & Île-de-France, province...') : t('tunnel.dest_placeholder', 'Où aller ?')}
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                onFocus={() => setActiveInputFocus('destination')}
                id="destination-input"
                autoComplete="off"
                style={{ paddingRight: destination ? '2rem' : '0' }}
              />
              {destination && (
                <button
                  type="button"
                  onClick={() => setDestination('')}
                  className={styles.clearBtn}
                  style={{ position: 'absolute', right: 0 }}
                  aria-label={t('tunnel.remove', 'Effacer')}
                >
                  <X size={16} />
                </button>
              )}
            </div>
            {destination && destination.trim().length >= 3 && !destCoords && (
              <span className={styles.unverifiedFieldHint}>
                ℹ️ {t('tunnel.address_to_confirm', 'Adresse à confirmer par nos services')}
              </span>
            )}

            {/* Destination temporary autocomplete / suggestions dropdown */}
            {activeInputFocus === 'destination' && (
              <>
                <div
                  style={{ position: 'fixed', inset: 0, zIndex: 140 }}
                  onClick={() => setActiveInputFocus(null)}
                />
                <div className={styles.fieldSuggestionsDropdown}>
                  {(!destination || destination.trim().length < 2) ? (
                    <>
                      <div className={styles.sugSectionTitle}>
                        <Sparkles size={13} />
                        <span>{t('tunnel.popular_destinations', 'Destinations populaires & aéroports')}</span>
                      </div>
                      {getPopularDestinations(currentCity).slice(0, 6).map((p, idx) => (
                        <button
                          key={p.id || idx}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setDestination(p.label);
                            if (p.coordinates) setDestCoords(p.coordinates);
                            destAutocomplete.setSuggestions([]);
                            setActiveInputFocus(null);
                          }}
                          className={styles.fieldSuggestionItem}
                        >
                          <div className={styles.sugIconCircle}>
                            {p.type === 'airport' ? <PlaneTakeoff size={16} /> : <MapPin size={16} />}
                          </div>
                          <div className={styles.sugDetails}>
                            <span className={styles.sugMain}>{p.label}</span>
                            <span className={styles.sugSub}>{p.subtitle}</span>
                          </div>
                        </button>
                      ))}
                    </>
                  ) : (
                    <>
                      {destAutocomplete.isLoading && (
                        <div className={styles.sugLoadingState}>
                          <Loader2 size={14} className={styles.spinner} />
                          <span>{t('tunnel.searching_address', 'Recherche d’adresses...')}</span>
                        </div>
                      )}
                      {destAutocomplete.suggestions && destAutocomplete.suggestions.length > 0 ? (
                        <>
                          <div className={styles.sugSectionTitle}>
                            <Search size={13} />
                            <span>{t('tunnel.search_results', 'Résultats d’adresses')}</span>
                          </div>
                          {destAutocomplete.suggestions.map((s, idx) => (
                            <button
                              key={s.id || idx}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                setDestination(s.label);
                                if (s.coordinates) setDestCoords(s.coordinates);
                                destAutocomplete.setSuggestions([]);
                                setActiveInputFocus(null);
                              }}
                              className={styles.fieldSuggestionItem}
                            >
                              <div className={styles.sugIconCircle}>
                                {s.isAirport ? <PlaneTakeoff size={16} /> : <MapPin size={16} />}
                              </div>
                              <div className={styles.sugDetails}>
                                <span className={styles.sugMain}>{s.label}</span>
                              </div>
                            </button>
                          ))}
                        </>
                      ) : (
                        !destAutocomplete.isLoading && (
                          <div className={styles.sugEmptyState}>
                            <span>{t('tunnel.no_address_found', 'Aucune adresse exacte trouvée. Vous pouvez conserver cette saisie, elle sera confirmée par notre équipe.')}</span>
                          </div>
                        )
                      )}
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Transfer: Date & Time Picker */}
        {service === 'transfer' && (
          <div className={styles.datetimeSection}>
            <LuxuryDateTimePicker
              selectedDate={date}
              onDateChange={setDate}
              selectedTime={time}
              onTimeChange={setTime}
              minDateISO={todayISO}
            />
          </div>
        )}

        {/* Extra Transfers (Multi-trajets & Aller-Retour) */}
        {service === 'transfer' && extraTransfers.length > 0 && (
          <div className={styles.extraTransfersContainer}>
            {extraTransfers.map((et, idx) => (
              <div key={et.id} className={styles.extraTransferCard}>
                <div className={styles.extraTransferCardHeader}>
                  <div className={styles.extraTransferBadge}>
                    <Repeat size={14} />
                    <span>{t('tunnel.transfers', 'Transfert')} {idx + 2} {idx === 0 ? t('tunnel.transfer_return', '(Trajet Retour)') : ''}</span>
                  </div>
                  <div className={styles.extraTransferHeaderActions}>
                    <button
                      type="button"
                      onClick={() => swapExtraTransferAddresses(et.id)}
                      className={styles.swapAddressesBtn}
                      title={t('tunnel.swap_addresses', 'Inverser le point de départ et la destination')}
                    >
                      <ArrowUpDown size={13} />
                      <span>{t('tunnel.swap_addresses', 'Inverser')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeExtraTransfer(et.id)}
                      className={styles.removeTransferMiniBtn}
                      aria-label={t('tunnel.remove', 'Supprimer ce transfert')}
                    >
                      <Trash2 size={13} />
                      <span>{t('tunnel.remove', 'Retirer')}</span>
                    </button>
                  </div>
                </div>

                <div className={styles.extraTransferFieldsGrid}>
                  <div className={styles.extraTransferField}>
                    <label className={styles.miniFieldLabel}>{t('tunnel.pickup_label', 'Lieu de prise en charge')}</label>
                    <input
                      type="text"
                      value={et.pickup}
                      onChange={(e) => updateExtraTransfer(et.id, 'pickup', e.target.value)}
                      placeholder={t('tunnel.pickup_placeholder', 'Adresse, aéroport, hôtel...')}
                      className={styles.nativeTextClean}
                    />
                  </div>

                  <div className={styles.extraTransferField}>
                    <label className={styles.miniFieldLabel}>{t('tunnel.dest_label', 'Destination')}</label>
                    <input
                      type="text"
                      value={et.destination}
                      onChange={(e) => updateExtraTransfer(et.id, 'destination', e.target.value)}
                      placeholder={t('tunnel.pickup_placeholder', 'Adresse, aéroport, hôtel...')}
                      className={styles.nativeTextClean}
                    />
                  </div>

                  <div className={styles.extraTransferRow}>
                    <div className={styles.extraTransferCol}>
                      <label className={styles.miniFieldLabel}>{t('tunnel.day_date', 'Date')}</label>
                      <input
                        type="date"
                        min={todayISO}
                        value={et.date}
                        onChange={(e) => updateExtraTransfer(et.id, 'date', e.target.value)}
                        className={styles.nativeDateClean}
                      />
                    </div>
                    <div className={styles.extraTransferCol}>
                      <label className={styles.miniFieldLabel}>{t('tunnel.departure_time', 'Heure de départ')}</label>
                      <input
                        type="time"
                        value={et.time}
                        onChange={(e) => updateExtraTransfer(et.id, 'time', e.target.value)}
                        className={styles.nativeTimeClean}
                      />
                    </div>
                  </div>

                  <div className={styles.extraTransferField}>
                    <label className={styles.miniFieldLabel}>{t('tunnel.airport_terminal_flight_label', 'N° de vol ou terminal (si aéroport)')}</label>
                    <input
                      type="text"
                      value={et.flightNumber}
                      onChange={(e) => updateExtraTransfer(et.id, 'flightNumber', e.target.value)}
                      placeholder={t('tunnel.airport_flight_placeholder', 'Ex : Terminal 2E, Vol AF1234...')}
                      className={styles.nativeTextClean}
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addReturnTransfer}
              className={styles.addAnotherTransferBtn}
            >
              <Plus size={15} />
              <span>{t('tunnel.add_another_transfer', '+ Ajouter un autre transfert')}</span>
            </button>
          </div>
        )}

        {/* Hourly: Multi-Day & Schedule Selector */}
        {service === 'hourly' && (
          <div className={styles.hourlyDaysSection}>
            {/* Number of days row */}
            <div className={styles.daysStepperRow}>
              <div>
                <span className={styles.hourlySectionTitle}>{t('tunnel.service_hourly', 'Mise à disposition')}</span>
                <p className={styles.hourlySectionSubtitle}>{t('tunnel.choose_days_hours', 'Choisissez le nombre de jours et vos horaires')}</p>
              </div>

              <div className={styles.stepperControl}>
                <button
                  type="button"
                  className={styles.stepperBtn}
                  onClick={() => setNumberOfDays(scheduleDays.length - 1)}
                  disabled={scheduleDays.length <= 1}
                  aria-label={t('tunnel.fewer_days', 'Moins de jours')}
                >
                  -
                </button>
                <span className={styles.stepperCount}>
                  {scheduleDays.length} {scheduleDays.length > 1 ? t('tunnel.days', 'jours') : t('tunnel.day', 'jour')}
                </span>
                <button
                  type="button"
                  className={styles.stepperBtn}
                  onClick={() => setNumberOfDays(scheduleDays.length + 1)}
                  aria-label={t('tunnel.more_days', 'Plus de jours')}
                >
                  +
                </button>
              </div>
            </div>

            {/* Quick preset chips */}
            <div className={styles.quickDaysPills}>
              {[1, 2, 3, 5, 7].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setNumberOfDays(num)}
                  className={`${styles.quickDayPill} ${scheduleDays.length === num ? styles.quickDayPillActive : ''}`}
                >
                  {num === 7 ? t('tunnel.one_week', '1 semaine') : `${num} ${num > 1 ? t('tunnel.days', 'jours') : t('tunnel.day', 'jour')}`}
                </button>
              ))}
            </div>

            {/* Days list */}
            <div className={styles.hourlyDaysList}>
              {scheduleDays.map((d, index) => {
                return (
                  <div key={d.id} className={styles.hourlyDayCard}>
                    <div className={styles.hourlyDayHeader}>
                      <div className={styles.hourlyDayBadge}>
                        <span>{t('tunnel.day', 'Jour')} {index + 1}</span>
                        <span className={styles.hourlyDayDateDesc}>· {formatDayShort(d.date)}</span>
                      </div>
                      {scheduleDays.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeScheduleDay(d.id)}
                          className={styles.removeDayMiniBtn}
                        >
                          <Trash2 size={13} />
                          <span>{t('tunnel.remove', 'Retirer')}</span>
                        </button>
                      )}
                    </div>

                    {/* Date and departure time section */}
                    <div className={styles.dayDateTimeBlock}>
                      <div className={styles.dayDateCol}>
                        <label className={styles.miniFieldLabel}>{t('tunnel.day_date', 'Date')} {index + 1}</label>
                        <input
                          type="date"
                          min={todayISO}
                          value={d.date}
                          onChange={(e) => {
                            if (e.target.value) updateDayDate(d.id, e.target.value);
                          }}
                          className={styles.nativeDateClean}
                        />
                      </div>

                      {/* Choice between exact time and flexible / free hours */}
                      <div className={styles.dayTimeCol}>
                        <label className={styles.miniFieldLabel}>{t('tunnel.departure_time', 'Horaire de prise en charge')}</label>
                        <div className={styles.timeModeSegmented}>
                          <button
                            type="button"
                            onClick={() => setDayFlexible(d.id, false)}
                            className={`${styles.timeModeBtn} ${!d.isFlexible ? styles.timeModeBtnActive : ''}`}
                          >
                            <Clock size={13} />
                            <span>{t('tunnel.exact_time', 'Heure précise')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDayFlexible(d.id, true)}
                            className={`${styles.timeModeBtn} ${d.isFlexible ? styles.timeModeBtnActive : ''}`}
                          >
                            <Sparkles size={13} />
                            <span>{t('tunnel.flexible_hours', 'Heures libres')}</span>
                          </button>
                        </div>

                        {d.isFlexible ? (
                          <div className={styles.flexibleActiveBanner}>
                            <Sparkles size={15} className={styles.flexibleActiveIcon} />
                            <div>
                              <strong>{t('tunnel.flexible_title', 'Horaires 100% libres & flexibles')}</strong>
                              <p>{t('tunnel.flexible_banner_desc', 'Votre chauffeur reste réservé et s’adapte à votre planning. Vous conviendrez de l’heure exacte selon vos besoins.')}</p>
                            </div>
                          </div>
                        ) : (
                          <div className={styles.exactTimePickerRow}>
                            <span className={styles.exactTimeLabel}>{t('tunnel.start_at', 'Départ souhaité à :')}</span>
                            <input
                              type="time"
                              value={d.startTime || '09:00'}
                              onChange={(e) => updateDayStartTime(d.id, e.target.value)}
                              className={styles.nativeTimeClean}
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Hours duration: scrollable dial, slider & full 1h-24h strip */}
                    <div className={styles.dayHoursRow}>
                      <div className={styles.dayHoursHeader}>
                        <label className={styles.miniFieldLabel}>{t('tunnel.hours_wanted', 'Nombre d’heures souhaité')}</label>
                        <span className={styles.dayHoursHint}>{t('tunnel.hours_range_hint', 'De 1h à 24h au choix')}</span>
                      </div>

                      {/* Large scrollable dial counter with - and + */}
                      <div className={styles.hourDialControl}>
                        <button
                          type="button"
                          onClick={() => setDayHours(d.id, Math.max(1, (d.hours || 8) - 1))}
                          disabled={(d.hours || 8) <= 1}
                          className={styles.hourDialStepBtn}
                          aria-label={t('tunnel.decrease_hour', "Diminuer d'une heure")}
                        >
                          -
                        </button>

                        <div
                          className={styles.hourDialValueDisplay}
                          onWheel={(e) => {
                            if (e.deltaY < 0) {
                              setDayHours(d.id, Math.min(24, (d.hours || 8) + 1));
                            } else if (e.deltaY > 0) {
                              setDayHours(d.id, Math.max(1, (d.hours || 8) - 1));
                            }
                          }}
                          title={t('tunnel.scroll_adjust_title', "Faites défiler à la molette ou cliquez sur + / - pour ajuster")}
                        >
                          <span className={styles.hourDialNumber}>{d.hours || 8}</span>
                          <span className={styles.hourDialUnit}>{(d.hours || 8) > 1 ? t('tunnel.hours', 'heures') : t('tunnel.hour', 'heure')}</span>
                          {(d.hours || 8) === 8 && <span className={styles.hourDialTag}>{t('tunnel.one_day', '1 jour')}</span>}
                          {(d.hours || 8) === 4 && <span className={styles.hourDialTag}>{t('tunnel.half_day', '1/2 jour')}</span>}
                          {(d.hours || 8) === 24 && <span className={styles.hourDialTag}>{t('tunnel.continuous_24h', '24h continue')}</span>}
                        </div>

                        <button
                          type="button"
                          onClick={() => setDayHours(d.id, Math.min(24, (d.hours || 8) + 1))}
                          disabled={(d.hours || 8) >= 24}
                          className={styles.hourDialStepBtn}
                          aria-label={t('tunnel.increase_hour', "Augmenter d'une heure")}
                        >
                          +
                        </button>
                      </div>

                      {/* Smooth luxury range slider */}
                      <div className={styles.hourSliderWrapper}>
                        <input
                          type="range"
                          min="1"
                          max="24"
                          step="1"
                          value={d.hours || 8}
                          onChange={(e) => setDayHours(d.id, parseInt(e.target.value, 10))}
                          className={styles.hourLuxuryRange}
                          aria-label={t('tunnel.select_duration', 'Sélectionner la durée')}
                        />
                        <div className={styles.hourSliderScale}>
                          <span>1h</span>
                          <span>4h</span>
                          <span>8h</span>
                          <span>12h</span>
                          <span>16h</span>
                          <span>24h</span>
                        </div>
                      </div>

                      {/* Horizontal scrollable track of all 24 numbers */}
                      <div className={styles.durationScrollWrapper}>
                        <div className={styles.durationScrollStrip}>
                          {Array.from({ length: 24 }, (_, i) => i + 1).map((h) => (
                            <button
                              key={h}
                              type="button"
                              onClick={() => setDayHours(d.id, h)}
                              className={`${styles.durationScrollPill} ${(d.hours || 8) === h ? styles.durationPillActive : ''}`}
                            >
                              <span className={styles.durationPillNumber}>{h}h</span>
                              {h === 8 && <span className={styles.durationPillTag}>{t('tunnel.one_day', '1 jour')}</span>}
                              {h === 4 && <span className={styles.durationPillTag}>{t('tunnel.half_day', '1/2 j')}</span>}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Total summary banner */}
            <div className={styles.hourlyTotalBanner}>
              <Calendar size={16} />
              <span>
                Total : <strong>{scheduleDays.length} {scheduleDays.length > 1 ? t('tunnel.days', 'jours') : t('tunnel.day', 'jour')}</strong> · <strong>{totalScheduleHours}h</strong> {t('tunnel.service_hourly', 'de mise à disposition')}
              </span>
            </div>
          </div>
        )}
        {/* Action Button: Choisir mon véhicule */}
        <button
          type="button"
          disabled={
            !pickup ||
            pickup.trim().length < 2 ||
            (service === 'transfer' && (!destination || destination.trim().length < 2))
          }
          onClick={goToNextStep}
          className={styles.continueBtnLuxury}
          id="voyage-continue-btn"
        >
          <span>{t('tunnel.choose_vehicle', 'Choisir mon véhicule')}</span>
          <ArrowRight size={18} />
        </button>

        {/* Urgent Request Modal */}
        <AnimatePresence>
          {urgentModalOpen && (
            <>
              <div
                style={{
                  position: 'fixed',
                  inset: 0,
                  background: 'rgba(0,0,0,0.5)',
                  backdropFilter: 'blur(3px)',
                  zIndex: 1001,
                }}
                onClick={() => setUrgentModalOpen(false)}
              />
              <motion.div
                className={styles.urgentModal}
                initial={{ opacity: 0, scale: 0.95, y: '-50%', x: '-50%' }}
                animate={{ opacity: 1, scale: 1, y: '-50%', x: '-50%' }}
                exit={{ opacity: 0, scale: 0.95, y: '-50%', x: '-50%' }}
                transition={{ duration: 0.2 }}
              >
                <div className={styles.urgentHeader}>
                  <div className={styles.urgentTitleRow}>
                    <div className={styles.urgentBadgeIcon}>
                      <Sparkles size={18} />
                    </div>
                    <h3>{t('tunnel.urgent_modal_title', 'Demande spécifique urgente')}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUrgentModalOpen(false)}
                    className={styles.clearBtn}
                    aria-label="Fermer"
                  >
                    <X size={18} />
                  </button>
                </div>

                <p className={styles.urgentText}>
                  {t('tunnel.urgent_modal_desc', 'Besoin immédiat dans l’heure, convoi de berlines officielles, sécurité rapprochée ou requête sur-mesure ? Notre régie opérationnelle VIP est active 24h/24 et 7j/7.')}
                </p>

                <div className={styles.urgentActions}>
                  <a
                    href="https://wa.me/33605827497?text=Bonjour%20SELY%20Privé,%20j'ai%20une%20demande%20spécifique%20urgente."
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.urgentWaBtn}
                  >
                    <MessageSquare size={17} />
                    <span>{t('tunnel.urgent_wa_cta', 'Échanger directement sur WhatsApp')}</span>
                  </a>

                  <a href="tel:+33184805676" className={styles.urgentPhoneBtn}>
                    <Phone size={17} />
                    <span>{t('tunnel.urgent_phone_cta', 'Appeler la permanence (+33 1 84 80 56 76)')}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setUrgentModalOpen(false);
                      navigate(getCityPath('/demande-specifique'));
                    }}
                    className={styles.urgentBespokeLink}
                  >
                    {t('tunnel.urgent_bespoke_cta', 'Remplir le formulaire sur-mesure détaillé →')}
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  }


  return (
    <div className={styles.funnelOverlay}>
      {/* Top thin progress bar */}
      {step > 0 && (
        <div className={styles.progressTrack}>
          <motion.div
            className={styles.progressIndicator}
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      )}

      {/* Top Header Controls: Back & Close */}
      <header className={styles.funnelHeader}>
        <div className={styles.headerLeft}>
          {step > 0 ? (
            <button
              type="button"
              onClick={goToPrevStep}
              className={styles.navBackBtn}
              aria-label={t('tunnel.prev_step', 'Étape précédente')}
            >
              <ArrowLeft size={16} strokeWidth={1.5} />
              <span>{t('funnel.back', 'Retour')}</span>
            </button>
          ) : (
            <div className={styles.brandMark}>
              <span className={styles.brandS}>S</span>
              <span className={styles.brandWordmark}>SELY PRIVÉ</span>
            </div>
          )}
        </div>

        {step > 0 && service !== 'bespoke' ? (
          <nav className={styles.stepperBreadcrumb} aria-label={t('tunnel.booking_progress', 'Progression de la réservation')}>
            <span className={step === 1 ? styles.stepActive : step > 1 ? styles.stepDone : styles.stepInactive}>
              {t('tunnel.step_route', 'Trajet')}
            </span>
            <span className={styles.stepArrow}>→</span>
            <span className={step === 2 ? styles.stepActive : step > 2 ? styles.stepDone : styles.stepInactive}>
              {t('tunnel.step_vehicle', 'Véhicule')}
            </span>
            <span className={styles.stepArrow}>→</span>
            <span className={step === 3 ? styles.stepActive : step > 3 ? styles.stepDone : styles.stepInactive}>
              {t('tunnel.step_details', 'Coordonnées')}
            </span>
            <span className={styles.stepArrow}>→</span>
            <span className={step === 4 ? styles.stepActive : styles.stepInactive}>
              {t('tunnel.step_recap', 'Récapitulatif')}
            </span>
          </nav>
        ) : step > 0 && (
          <div className={styles.stepCounter}>
            <span>{t('tunnel.service_bespoke', 'Sur-mesure')}</span>
          </div>
        )}

        <div className={styles.headerRight}>
          <LanguageSelector variant="tunnel" />
          <button
            type="button"
            onClick={() => navigate(getCityPath('/'))}
            className={styles.navCloseBtn}
            aria-label="Quitter le tunnel"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>
      </header>

      {/* Main Multi-Step Content Area */}
      <main className={styles.funnelMain}>
        <AnimatePresence mode="wait" custom={direction}>

          {/* ══════════════════════════════════════════════════════════════════════════
              STEP 1 : ITINÉRAIRE + DATE (ALL-IN-ONE)
              Transfer: départ + destination + date/heure
              Hourly: point de départ + planning + date
              ══════════════════════════════════════════════════════════════════════════ */}
          {((service === 'transfer' && step === 1) || (service === 'hourly' && step === 1)) && (
            <motion.div
              key="step-1-merged"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className={styles.screenContainer}
            >
              <div className={styles.screenIntro}>
                <span className={styles.microBadge}>
                  {service === 'transfer' ? t('tunnel.step1_badge_transfer', 'VOTRE TRAJET') : t('tunnel.step1_badge_hourly', 'CHAUFFEUR À LA JOURNÉE')}
                </span>
                <h2 className={styles.screenTitle}>
                  {service === 'transfer' ? t('tunnel.step1_title_transfer', 'Configurez votre transfert') : t('tunnel.step1_title_hourly', 'Configurez votre journée chauffeur')}
                </h2>
                <p className={styles.screenSubtitle}>
                  {service === 'transfer' ? t('tunnel.step1_sub_transfer', 'Renseignez votre départ, destination, date et heure en une seule fois.') : t('tunnel.step1_sub_hourly', 'Indiquez votre zone de départ, le nombre de jours et les horaires souhaités.')}
                </p>
              </div>

              <div className={styles.mergedFormStack}>

                {/* ── Pickup ── */}
                <div className={styles.mergedFieldGroup}>
                  <label className={styles.mergedFieldLabel}>
                    <MapPin size={15} />
                    <span>{service === 'transfer' ? t('tunnel.pickup_label', 'Lieu de départ *') : t('tunnel.pickup_hourly_label', 'Point de rendez-vous *')}</span>
                  </label>
                  <div className={styles.searchBar}>
                    <MapPin size={18} className={styles.inputIcon} />
                    <input
                      type="text"
                      value={pickup}
                      onChange={(e) => setPickup(e.target.value)}
                      placeholder={
                        service === 'transfer'
                          ? t('tunnel.pickup_placeholder', 'Adresse, aéroport, hôtel, palace...')
                          : t('tunnel.pickup_hourly_placeholder', 'Hôtel, palace, bureau, adresse...')
                      }
                      className={styles.luxuryInput}
                      id="pickup-input"
                    />
                    {pickup && (
                      <button type="button" onClick={() => setPickup('')} className={styles.clearBtn}>
                        <X size={16} />
                      </button>
                    )}
                  </div>
                  {pickupAutocomplete.suggestions && pickupAutocomplete.suggestions.length > 0 && (
                    <div className={styles.suggestionsBox}>
                      {pickupAutocomplete.suggestions.map((s, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setPickup(s.label);
                            if (s.coordinates) setPickupCoords(s.coordinates);
                            pickupAutocomplete.setSuggestions([]);
                          }}
                          className={styles.suggestionItem}
                        >
                          <MapPin size={16} className={styles.sugIcon} />
                          <span className={styles.sugLabel}>{s.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {/* Quick suggestions */}
                  {!pickup && (
                    <div className={styles.shortcutsGrid} style={{ marginTop: '0.5rem' }}>
                      {LUXURY_SUGGESTIONS.slice(0, 4).map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setPickup(item.label)}
                          className={styles.shortcutChip}
                        >
                          <span className={styles.chipCat}>{item.category}</span>
                          <span className={styles.chipLabel}>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* ── Destination (Transfer only) ── */}
                {service === 'transfer' && (
                  <div className={styles.mergedFieldGroup}>
                    <label className={styles.mergedFieldLabel}>
                      <Navigation size={15} />
                      <span>{t('tunnel.dest_label', 'Destination *')}</span>
                    </label>
                    <div className={styles.searchBar}>
                      <Navigation size={18} className={styles.inputIcon} />
                      <input
                        type="text"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder={t('tunnel.destination_placeholder', "Adresse d'arrivée, aéroport, restaurant, hôtel...")}
                        className={styles.luxuryInput}
                        id="destination-input"
                      />
                      {destination && (
                        <button type="button" onClick={() => setDestination('')} className={styles.clearBtn}>
                          <X size={16} />
                        </button>
                      )}
                    </div>
                    {destAutocomplete.suggestions && destAutocomplete.suggestions.length > 0 && (
                      <div className={styles.suggestionsBox}>
                        {destAutocomplete.suggestions.map((s, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setDestination(s.label);
                              if (s.coordinates) setDestCoords(s.coordinates);
                              destAutocomplete.setSuggestions([]);
                            }}
                            className={styles.suggestionItem}
                          >
                            <MapPin size={16} className={styles.sugIcon} />
                            <span className={styles.sugLabel}>{s.label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ── Date + Time (Transfer) ── */}
                {service === 'transfer' && (
                  <div className={styles.mergedFieldGroup}>
                    <label className={styles.mergedFieldLabel}>
                      <Calendar size={15} />
                      <span>{t('tunnel.datetime_label', 'Date et heure de prise en charge *')}</span>
                    </label>
                    <LuxuryDateTimePicker
                      selectedDate={date}
                      onDateChange={setDate}
                      selectedTime={time}
                      onTimeChange={setTime}
                      minDateISO={todayISO}
                    />
                  </div>
                )}

                {/* ── Planning Hourly (inline, simplified) ── */}
                {service === 'hourly' && (
                  <div className={styles.mergedFieldGroup}>
                    <label className={styles.mergedFieldLabel}>
                      <Calendar size={15} />
                      <span>{t('tunnel.schedule_days_title', 'Planning des journées')}</span>
                    </label>
                    <div className={styles.scheduleContainer}>
                      <div className={styles.multiDaysList}>
                        {scheduleDays.map((d, index) => {
                          const isToday = d.date === todayISO;
                          return (
                            <div key={d.id} className={styles.dayCard}>
                              <div className={styles.dayCardHeader}>
                                <div className={styles.dayCardHeaderLeft}>
                                  <span className={styles.dayBadge}>{t('tunnel.day', 'Jour')} {index + 1}</span>
                                  <span className={styles.dayHeaderDateDesc}>· {formatDayShort(d.date)}</span>
                                </div>
                                {scheduleDays.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => removeScheduleDay(d.id)}
                                    className={styles.removeDayMiniBtn}
                                  >
                                    <Trash2 size={13} />
                                    <span>{t('tunnel.remove', 'Retirer')}</span>
                                  </button>
                                )}
                              </div>

                              <div className={styles.daySubBlock}>
                                <div className={styles.dateTwoButtonsRow}>
                                  <button
                                    type="button"
                                    onClick={() => updateDayDate(d.id, todayISO)}
                                    className={`${styles.dateSelectBtn} ${isToday ? styles.dateSelectActive : ''}`}
                                  >
                                    <span>{t('tunnel.today', "Aujourd'hui")}</span>
                                  </button>
                                  <label
                                    className={`${styles.dateSelectBtn} ${!isToday ? styles.dateSelectActive : ''}`}
                                    onClick={(e) => {
                                      const input = e.currentTarget.querySelector('input');
                                      if (input && typeof input.showPicker === 'function') {
                                        try { input.showPicker(); } catch (err) {}
                                      }
                                    }}
                                  >
                                    <Calendar size={13} />
                                    <span>{!isToday ? formatDayShort(d.date) : t('tunnel.other_date', 'Autre date')}</span>
                                    <input
                                      type="date"
                                      min={todayISO}
                                      value={d.date}
                                      onChange={(e) => { if (e.target.value) updateDayDate(d.id, e.target.value); }}
                                      className={styles.nativeDateOverlay}
                                    />
                                  </label>
                                </div>
                              </div>

                              <div className={styles.daySubBlock}>
                                <div className={styles.durationScrollWrapper}>
                                  <div className={styles.durationScrollStrip}>
                                    {Array.from({ length: 24 }, (_, i) => i + 1).map((h) => (
                                      <button
                                        key={h}
                                        type="button"
                                        onClick={() => setDayHours(d.id, h)}
                                        className={`${styles.durationScrollPill} ${(d.hours || 8) === h ? styles.durationPillActive : ''}`}
                                      >
                                        <span className={styles.durationPillNumber}>{h}h</span>
                                        {h === 8 && <span className={styles.durationPillTag}>{t('tunnel.one_day', '1 jour')}</span>}
                                        {h === 4 && <span className={styles.durationPillTag}>{t('tunnel.half_day', '1/2 j')}</span>}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className={styles.addScheduleRow}>
                        <button type="button" onClick={addScheduleDay} className={styles.addDayActionBtn}>
                          <Plus size={15} />
                          <span>{t('tunnel.add_day', 'Ajouter une journée')}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              <div className={styles.screenFooter}>
                <button
                  type="button"
                  disabled={
                    !pickup || pickup.trim().length < 3 ||
                    (service === 'transfer' && (!destination || destination.trim().length < 3))
                  }
                  onClick={goToNextStep}
                  className={styles.nextStepBtn}
                  id="step1-continue-btn"
                >
                  <span>{t('tunnel.choose_vehicle_cta', 'Choisir mon véhicule')}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {/* ══════════════════════════════════════════════════════════════════════════
              TRANSFER & HOURLY — STEP : VEHICLE SELECTION
              ══════════════════════════════════════════════════════════════════════════ */}
          {((service === 'transfer' && step === 2) || (service === 'hourly' && step === 2)) && (
            <motion.div
              key="step2-vehicles"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className={styles.screenContainer}
            >
              {/* Trip recap banner during vehicle selection (Item 17) */}
              <div className={styles.stickyTripRecapCard}>
                <div className={styles.stickyTripRecapLeft}>
                  <span className={styles.stickyTripRecapRoute}>
                    📍 {service === 'transfer' ? `${pickup} → ${destination}` : `${pickup} (${totalScheduleHours}h)`}
                  </span>
                  <span className={styles.stickyTripRecapTime}>
                    📅 {service === 'hourly'
                      ? `${scheduleDays[0]?.date} à ${scheduleDays[0]?.isFlexible ? t('tunnel.free_departure', 'Départ libre') : scheduleDays[0]?.startTime}`
                      : `${date} à ${time}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className={styles.stickyTripRecapEditBtn}
                >
                  {t('funnel.back', 'Modifier')}
                </button>
              </div>

              <div className={styles.screenIntro}>
                <span className={styles.microBadge}>{t('tunnel.quote_fleet_badge', 'NOTRE FLOTTE DEVIS')}</span>
                <h2 className={styles.screenTitle}>{t('tunnel.select_vehicle_title', 'Sélectionnez votre véhicule')}</h2>
                <p className={styles.screenSubtitle}>{t('tunnel.select_vehicle_sub', 'Prestation tout inclus (chauffeur dédié, carburant, péages et accueil personnalisé).')}</p>
              </div>

              {/* Category Filter Tabs */}
              <div className={styles.classFilterTabs}>
                <button
                  type="button"
                  onClick={() => setFleetMode('standard')}
                  className={`${styles.classFilterTab} ${fleetMode === 'standard' ? styles.classFilterActive : ''}`}
                >
                  <span>{t('tunnel.quote_packages_tab', 'Formules Devis (3)')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFleetMode('large-groups')}
                  className={`${styles.classFilterTab} ${fleetMode === 'large-groups' ? styles.classFilterActive : ''}`}
                >
                  <span>{t('tunnel.large_groups_tab', 'Large Groups (7-19)')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFleetMode('prestige')}
                  className={`${styles.classFilterTab} ${fleetMode === 'prestige' ? styles.classFilterActive : ''}`}
                >
                  <span>{t('tunnel.prestige_tab', 'Prestige Collection')}</span>
                </button>
              </div>

              {/* ── MODE 1: STANDARD 3 QUOTE CLASSES (Blacklane UX Logic) ── */}
              {fleetMode === 'standard' && (
                <div style={{ marginTop: '1.25rem' }}>
                  <div className={styles.vehiclesListGrid}>
                    {QUOTE_CLASSES.map((rawQc) => {
                      const qc = getLocalizedQuoteClass(rawQc);
                      const isSelected = selectedVehicle === qc.id || (selectedVehicleData && selectedVehicleData.id === qc.id);
                      return (
                        <div
                          key={qc.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            setSelectedVehicle(qc.id);
                            goToNextStep();
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedVehicle(qc.id);
                              goToNextStep();
                            }
                          }}
                          className={`${styles.vehicleSelectCard} ${isSelected ? styles.vehicleSelected : ''}`}
                        >
                          <div className={styles.vehicleImgBox}>
                            <img src={getCityVehicleImage(qc.id, territoryKey, qc.image)} alt={qc.name} className={styles.vehicleImg} />
                            {isSelected && (
                              <div className={styles.vehicleCheckBadge}>
                                <Check size={16} />
                              </div>
                            )}
                            <span className={styles.vehicleBadgeOverlay}>
                              {qc.vehicleTag}
                            </span>
                          </div>

                          <div className={styles.vehicleInfoBox}>
                            <div className={styles.vehicleTopRow}>
                              <div className={styles.vehicleTitleGroup}>
                                <h4 className={styles.vehicleName} style={{ fontSize: '1.22rem', fontWeight: 600 }}>{qc.name}</h4>
                                <div className={styles.categorySubtitleLine}>
                                  {qc.subtitle}
                                </div>
                                {service === 'hourly' && (
                                  <div style={{ fontSize: '0.78rem', color: '#666', fontWeight: 500, marginTop: '0.2rem' }}>
                                    Planning : {scheduleDays.length} {scheduleDays.length > 1 ? t('tunnel.days', 'jours') : t('tunnel.day', 'jour')} · {totalScheduleHours}h {t('tunnel.total_in_all', 'au total')}
                                  </div>
                                )}
                                <div className={styles.vehicleCapacityRow} style={{ marginTop: '0.45rem' }}>
                                  <span className={styles.vehicleCapacityBadge}>
                                    <Users size={13} strokeWidth={2} />
                                    <span>{qc.passengers}</span>
                                  </span>
                                  <span className={styles.vehicleCapacityBadge}>
                                    <Luggage size={13} strokeWidth={2} />
                                    <span>{qc.luggage}</span>
                                  </span>
                                </div>
                              </div>
                              <div className={styles.vehicleQuoteBox}>
                                <span className={styles.vehiclePrice}>{t('tunnel.on_quote', 'Sur devis')}</span>
                                <span className={styles.vehiclePriceNote}>{t('tunnel.custom_study', 'Étude personnalisée')}</span>
                              </div>
                            </div>

                            <p className={styles.vehicleDesc}>{qc.desc}</p>

                            <div className={styles.vehicleQuotePills}>
                              <span className={styles.quotePill}>{t('tunnel.quote_pill_delay', 'Devis sous 15 min')}</span>
                              <span className={styles.quotePill}>{t('tunnel.quote_pill_chauffeur', 'Chauffeur dédié')}</span>
                              <span className={styles.quotePill}>{t('tunnel.quote_pill_amenities', 'Wi-Fi & Rafraîchissements')}</span>
                            </div>

                            <button
                              type="button"
                              className={styles.chooseVehiclePrimaryBtn}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedVehicle(qc.id);
                                goToNextStep();
                              }}
                            >
                              <span>{t('tunnel.choose_vehicle_name', 'Choisir')} {qc.name}</span>
                              <ArrowRight size={15} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Two Special Categories Discovery Banners */}
                  <div className={styles.specialCategoriesSection}>
                    <div className={styles.specialCategoryDivider}>
                      <span>{t('tunnel.or_discover_special', 'Ou découvrez nos catégories spéciales')}</span>
                    </div>

                    <div className={styles.specialCategoriesGrid}>
                      {/* Large Groups Card */}
                      <div
                        className={styles.specialCategoryCard}
                        onClick={() => setFleetMode('large-groups')}
                        role="button"
                        tabIndex={0}
                      >
                        <div className={styles.specialCategoryHeader}>
                          <div className={styles.specialCategoryIconBox}>
                            <Users size={20} />
                          </div>
                          <div>
                            <span className={styles.specialCategoryTag}>{t('tunnel.special_category_tag', 'Catégorie Spéciale')}</span>
                            <h4 className={styles.specialCategoryTitle}>{t('tunnel.large_groups_tab', 'Large Groups (7-19)')}</h4>
                          </div>
                        </div>
                        <p className={styles.specialCategoryDesc}>
                          {t('tunnel.large_groups_sub', 'Mercedes Sprinter de 7 à 19 places pour délégations, mariages et transport d’équipes. Choisissez précisément la capacité souhaitée.')}
                        </p>
                        <div className={styles.specialCapacityPills}>
                          <span>7 {t('tunnel.seats_unit', 'places')} Lounge VIP</span>
                          <span>14 {t('tunnel.seats_unit', 'places')} Minibus</span>
                          <span>19 {t('tunnel.seats_unit', 'places')} Tourisme</span>
                        </div>
                        <div className={styles.specialCategoryCta}>
                          <span>{t('tunnel.choose_by_capacity', 'Choisir selon la capacité (7 à 19 pl.)')}</span>
                          <ArrowRight size={14} />
                        </div>
                      </div>

                      {/* Prestige Collection Card */}
                      <div
                        className={styles.specialCategoryCard}
                        onClick={() => setFleetMode('prestige')}
                        role="button"
                        tabIndex={0}
                      >
                        <div className={styles.specialCategoryHeader}>
                          <div className={styles.specialCategoryIconBox}>
                            <Sparkles size={20} style={{ color: '#b8903c' }} />
                          </div>
                          <div>
                            <span className={styles.specialCategoryTag} style={{ color: '#b8903c' }}>{t('tunnel.special_category_tag', 'Catégorie Spéciale')}</span>
                            <h4 className={styles.specialCategoryTitle}>{t('tunnel.prestige_tab', 'Prestige Collection')}</h4>
                          </div>
                        </div>
                        <p className={styles.specialCategoryDesc}>
                          {t('tunnel.prestige_sub', 'Mercedes-Maybach, Rolls-Royce Phantom & Cullinan, Cadillac Escalade ESV, Range Rover. Sélectionnez votre véhicule d’exception précis.')}
                        </p>
                        <div className={styles.specialCapacityPills}>
                          <span>Mercedes-Maybach</span>
                          <span>Rolls-Royce</span>
                          <span>Escalade</span>
                          <span>Range Rover</span>
                        </div>
                        <div className={styles.specialCategoryCta}>
                          <span>{t('tunnel.choose_exact_vehicle', 'Choisir précisément le véhicule')}</span>
                          <ArrowRight size={14} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ── MODE 2: LARGE GROUPS (7 à 19 places) ── */}
              {fleetMode === 'large-groups' && (
                <div style={{ marginTop: '1.25rem' }}>
                  <div className={styles.specialHeaderBanner}>
                    <button
                      type="button"
                      className={styles.backToStandardBtn}
                      onClick={() => setFleetMode('standard')}
                    >
                      {t('tunnel.back_to_3_classes', '← Retour aux 3 formules principales')}
                    </button>
                    <h3 className={styles.specialSectionTitle}>{t('tunnel.large_groups_heading', 'Large Groups : Sprinter de 7 à 19 places')}</h3>
                    <p className={styles.specialSectionSub}>
                      {t('tunnel.large_groups_sub', 'Sélectionnez la configuration adaptée à la taille de votre groupe et au volume de vos bagages.')}
                    </p>

                    <div className={styles.capacityFilterBar}>
                      <button
                        type="button"
                        onClick={() => setLargeGroupCapacity('all')}
                        className={`${styles.capacityFilterBtn} ${largeGroupCapacity === 'all' ? styles.capacityFilterBtnActive : ''}`}
                      >
                        {t('tunnel.all_capacities', 'Toutes les capacités')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setLargeGroupCapacity('7')}
                        className={`${styles.capacityFilterBtn} ${largeGroupCapacity === '7' ? styles.capacityFilterBtnActive : ''}`}
                      >
                        7 {t('tunnel.seats_unit', 'places')} (Lounge VIP)
                      </button>
                      <button
                        type="button"
                        onClick={() => setLargeGroupCapacity('14')}
                        className={`${styles.capacityFilterBtn} ${largeGroupCapacity === '14' ? styles.capacityFilterBtnActive : ''}`}
                      >
                        14 {t('tunnel.seats_unit', 'places')} (Minibus Affaires)
                      </button>
                      <button
                        type="button"
                        onClick={() => setLargeGroupCapacity('19')}
                        className={`${styles.capacityFilterBtn} ${largeGroupCapacity === '19' ? styles.capacityFilterBtnActive : ''}`}
                      >
                        19 {t('tunnel.seats_unit', 'places')} (Grand Tourisme)
                      </button>
                    </div>
                  </div>

                  <div className={styles.vehiclesListGrid}>
                    {LARGE_GROUPS_VEHICLES.filter(v => largeGroupCapacity === 'all' || v.capacityTag.includes(largeGroupCapacity)).map((rawV) => {
                      const v = getLocalizedLargeGroup(rawV);
                      const isSelected = selectedVehicle === v.id;
                      return (
                        <div
                          key={v.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            setSelectedVehicle(v.id);
                            goToNextStep();
                          }}
                          className={`${styles.vehicleSelectCard} ${isSelected ? styles.vehicleSelected : ''}`}
                        >
                          <div className={styles.vehicleImgBox}>
                            <img src={getCityVehicleImage(v.id, territoryKey, v.image)} alt={v.name} className={styles.vehicleImg} />
                            {isSelected && (
                              <div className={styles.vehicleCheckBadge}>
                                <Check size={16} />
                              </div>
                            )}
                            <span className={styles.vehicleBadgeOverlay}>{v.capacityTag}</span>
                          </div>

                          <div className={styles.vehicleInfoBox}>
                            <div className={styles.vehicleTopRow}>
                              <div className={styles.vehicleTitleGroup}>
                                <h4 className={styles.vehicleName}>{v.name}</h4>
                                <div className={styles.categorySubtitleLine}>{v.subtitle}</div>
                                {service === 'hourly' && (
                                  <div style={{ fontSize: '0.78rem', color: '#666', fontWeight: 500, marginTop: '0.15rem' }}>
                                    Planning : {scheduleDays.length} jour{scheduleDays.length > 1 ? 's' : ''} · {totalScheduleHours}h au total
                                  </div>
                                )}
                                <div className={styles.vehicleCapacityRow} style={{ marginTop: '0.4rem' }}>
                                  <span className={styles.vehicleCapacityBadge}>
                                    <Users size={13} strokeWidth={2} />
                                    <span>Jusqu'à {v.maxPassengers} passagers</span>
                                  </span>
                                  <span className={styles.vehicleCapacityBadge}>
                                    <Luggage size={13} strokeWidth={2} />
                                    <span>{v.maxLuggage} valises max</span>
                                  </span>
                                </div>
                              </div>
                              <div className={styles.vehicleQuoteBox}>
                                <span className={styles.vehiclePrice}>Sur devis</span>
                                <span className={styles.vehiclePriceNote}>{t('tunnel.custom_study', 'Étude personnalisée')}</span>
                              </div>
                            </div>

                            <p className={styles.vehicleDesc}>{v.desc}</p>

                            <button
                              type="button"
                              className={styles.chooseVehiclePrimaryBtn}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedVehicle(v.id);
                                goToNextStep();
                              }}
                            >
                              <span>{t('tunnel.choose_this_sprinter', 'Choisir ce Sprinter')} ({v.capacityTag})</span>
                              <ArrowRight size={15} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── MODE 3: PRESTIGE COLLECTION (Modèles d'exception précis) ── */}
              {fleetMode === 'prestige' && (
                <div style={{ marginTop: '1.25rem' }}>
                  <div className={styles.specialHeaderBanner}>
                    <button
                      type="button"
                      className={styles.backToStandardBtn}
                      onClick={() => setFleetMode('standard')}
                    >
                      {t('tunnel.back_to_3_classes', '← Retour aux 3 formules principales')}
                    </button>
                    <h3 className={styles.specialSectionTitle}>{t('tunnel.prestige_heading', "Prestige Collection : Véhicules d'exception")}</h3>
                    <p className={styles.specialSectionSub}>
                      {t('tunnel.prestige_sub', 'Mercedes-Maybach, Rolls-Royce, Cadillac Escalade, Range Rover. Choisissez précisément le modèle pour votre déplacement.')}
                    </p>
                  </div>

                  <div className={styles.vehiclesListGrid}>
                    {PRESTIGE_VEHICLES.map((rawV) => {
                      const v = getLocalizedPrestige(rawV);
                      const isSelected = selectedVehicle === v.id;
                      const activeAngle = vehicleAngles[v.id] || 'front';
                      const displayImg =
                        activeAngle === 'rear' && v.rearImage
                          ? v.rearImage
                          : activeAngle === 'interior' && v.interiorImage
                          ? v.interiorImage
                          : v.image;
                      const hasMultiAngles = Boolean(v.rearImage || v.interiorImage);

                      return (
                        <div
                          key={v.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            setSelectedVehicle(v.id);
                            goToNextStep();
                          }}
                          className={`${styles.vehicleSelectCard} ${isSelected ? styles.vehicleSelected : ''}`}
                        >
                          <div className={styles.vehicleImgBox}>
                            <img src={displayImg} alt={v.name} className={styles.vehicleImg} />
                            {isSelected && (
                              <div className={styles.vehicleCheckBadge}>
                                <Check size={16} />
                              </div>
                            )}
                            <span className={styles.vehicleBadgeOverlay} style={{ background: 'rgba(184, 144, 60, 0.85)', color: '#fff' }}>
                              ★ Prestige
                            </span>

                            {hasMultiAngles && (
                              <div
                                className={styles.vehicleAnglePills}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  className={`${styles.vehicleAngleBtn} ${activeAngle === 'front' ? styles.vehicleAngleBtnActive : ''}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setVehicleAngles((prev) => ({ ...prev, [v.id]: 'front' }));
                                  }}
                                >
                                  Devant
                                </button>
                                {v.rearImage && (
                                  <button
                                    type="button"
                                    className={`${styles.vehicleAngleBtn} ${activeAngle === 'rear' ? styles.vehicleAngleBtnActive : ''}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setVehicleAngles((prev) => ({ ...prev, [v.id]: 'rear' }));
                                    }}
                                  >
                                    Arrière
                                  </button>
                                )}
                                {v.interiorImage && (
                                  <button
                                    type="button"
                                    className={`${styles.vehicleAngleBtn} ${activeAngle === 'interior' ? styles.vehicleAngleBtnActive : ''}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setVehicleAngles((prev) => ({ ...prev, [v.id]: 'interior' }));
                                    }}
                                  >
                                    Intérieur
                                  </button>
                                )}
                              </div>
                            )}
                          </div>

                          <div className={styles.vehicleInfoBox}>
                            <div className={styles.vehicleTopRow}>
                              <div className={styles.vehicleTitleGroup}>
                                <h4 className={styles.vehicleName}>{v.name}</h4>
                                <div className={styles.categorySubtitleLine}>{v.subtitle}</div>
                                {service === 'hourly' && (
                                  <div style={{ fontSize: '0.78rem', color: '#666', fontWeight: 500, marginTop: '0.15rem' }}>
                                    Planning : {scheduleDays.length} jour{scheduleDays.length > 1 ? 's' : ''} · {totalScheduleHours}h au total
                                  </div>
                                )}
                                <div className={styles.vehicleCapacityRow} style={{ marginTop: '0.4rem' }}>
                                  <span className={styles.vehicleCapacityBadge}>
                                    <Users size={13} strokeWidth={2} />
                                    <span>Jusqu'à {v.maxPassengers} passagers</span>
                                  </span>
                                  <span className={styles.vehicleCapacityBadge}>
                                    <Luggage size={13} strokeWidth={2} />
                                    <span>{v.maxLuggage} valises max</span>
                                  </span>
                                </div>
                              </div>
                              <div className={styles.vehicleQuoteBox}>
                                <span className={styles.vehiclePrice}>Sur devis</span>
                                <span className={styles.vehiclePriceNote}>{t('tunnel.custom_study', 'Étude personnalisée')}</span>
                              </div>
                            </div>

                            <p className={styles.vehicleDesc}>{v.desc}</p>

                            <button
                              type="button"
                              className={styles.chooseVehiclePrimaryBtn}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedVehicle(v.id);
                                goToNextStep();
                              }}
                            >
                              <span>{t('tunnel.choose_this_model', 'Choisir ce modèle')} ({v.name})</span>
                              <ArrowRight size={15} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* ══════════════════════════════════════════════════════════════════════════
              TRANSFER & HOURLY — STEP 5 : CONTACT DETAILS
              ══════════════════════════════════════════════════════════════════════════ */}
          {((service === 'transfer' && step === 3) || (service === 'hourly' && step === 3)) && (
            <motion.div
              key="contact-step"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className={styles.screenContainer}
            >
              {/* Trip recap banner during contact details (Item 17) */}
              <div className={styles.stickyTripRecapCard}>
                <div className={styles.stickyTripRecapLeft}>
                  <span className={styles.stickyTripRecapRoute}>
                    🚗 {selectedVehicleData?.name} · {service === 'transfer' ? `${pickup} → ${destination}` : `${pickup} (${totalScheduleHours}h)`}
                  </span>
                  <span className={styles.stickyTripRecapTime}>
                    📅 {service === 'hourly'
                      ? `${scheduleDays[0]?.date} à ${scheduleDays[0]?.isFlexible ? t('tunnel.free_departure', 'Départ libre') : scheduleDays[0]?.startTime}`
                      : `${date} à ${time}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className={styles.stickyTripRecapEditBtn}
                >
                  {t('funnel.back', 'Modifier')}
                </button>
              </div>

              <div className={styles.screenIntro}>
                <span className={styles.microBadge}>{t('tunnel.step3_badge', 'VOS COORDONNÉES')}</span>
                <h2 className={styles.screenTitle}>{t('tunnel.step3_title', 'Où vous contacter pour confirmer ?')}</h2>
                <p className={styles.screenSubtitle}>{t('tunnel.step3_subtitle', 'Seuls votre numéro de téléphone et votre email sont nécessaires. Notre équipe vous répond sous 15 minutes.')}</p>
              </div>

              <div className={styles.contactFormGrid}>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.fieldLabel}>
                      <Phone size={14} />
                      <span>{t('tunnel.phone_label', 'Téléphone mobile *')}</span>
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+33 6 12 34 56 78"
                      required
                      autoFocus
                      className={styles.luxuryInput}
                      id="phone-input"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.fieldLabel}>
                      <Mail size={14} />
                      <span>{t('tunnel.email_label', 'Email *')}</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="votre.email@domain.com"
                      required
                      className={styles.luxuryInput}
                      id="email-input"
                    />
                  </div>
                </div>

                {/* Numéro de vol & Terminal si aéroport (Item 2) */}
                {isAirportTrip && (
                  <div className={styles.formGroup}>
                    <label className={styles.fieldLabel}>
                      <PlaneTakeoff size={14} />
                      <span>{t('tunnel.airport_terminal_flight_label', 'Terminal d’arrivée ou Numéro de vol')}</span>
                    </label>
                    <input
                      type="text"
                      value={flightNumber}
                      onChange={(e) => setFlightNumber(e.target.value)}
                      placeholder={t('tunnel.airport_flight_placeholder', 'Ex : Terminal 2E, Vol AF1234, Salon VIP...')}
                      className={styles.luxuryInput}
                    />
                    <div className={styles.quickTerminalChips}>
                      {(pickup.toLowerCase().includes('orly') || destination.toLowerCase().includes('orly')) ? (
                        ['Orly 1-2', 'Orly 3', 'Orly 4'].map((tName) => (
                          <button
                            key={tName}
                            type="button"
                            className={`${styles.terminalChip} ${flightNumber.includes(tName) ? styles.terminalChipActive : ''}`}
                            onClick={() => setFlightNumber(flightNumber ? `${flightNumber} · ${tName}` : tName)}
                          >
                            {tName}
                          </button>
                        ))
                      ) : (
                        ['Terminal 1', 'Terminal 2E', 'Terminal 2F', 'Terminal 2G', 'Terminal 3'].map((tName) => (
                          <button
                            key={tName}
                            type="button"
                            className={`${styles.terminalChip} ${flightNumber.includes(tName) ? styles.terminalChipActive : ''}`}
                            onClick={() => setFlightNumber(flightNumber ? `${flightNumber} · ${tName}` : tName)}
                          >
                            {tName}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* Notes libres */}
                <div className={styles.formGroup}>
                  <label className={styles.fieldLabel}>
                    <MessageSquare size={14} />
                    <span>{t('tunnel.notes_label', 'Précisions particulières (optionnel)')}</span>
                  </label>
                  <textarea
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder={t('tunnel.special_requests_placeholder', "Code d'accès, instructions spécifiques, nom pour l'accueil chauffeur...")}
                    className={styles.luxuryTextarea}
                  />
                </div>
              </div>

              <div className={styles.screenFooter}>
                <button
                  type="button"
                  disabled={!isEmailValid || !phone?.trim()}
                  onClick={goToNextStep}
                  className={styles.nextStepBtn}
                  id="contact-continue-btn"
                >
                  <span>{t('tunnel.view_summary_cta', 'Voir le récapitulatif')}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {/* ══════════════════════════════════════════════════════════════════════════
              TRANSFER & HOURLY — STEP 7 : SUMMARY & FINAL CONFIRMATION
              ══════════════════════════════════════════════════════════════════════════ */}
          {((service === 'transfer' && step === 4) || (service === 'hourly' && step === 4)) && (
            <motion.div
              key="summary-step"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className={styles.screenContainer}
            >
              <div className={styles.screenIntro}>
                <span className={styles.microBadge}>{t('tunnel.recap_badge', 'DEMANDE DE DEVIS OFFICIEL')}</span>
                <h2 className={styles.screenTitle}>{t('tunnel.recap_title', 'Votre demande de devis')}</h2>
                <p className={styles.screenSubtitle}>
                  {t('tunnel.recap_subtitle', 'Étude personnalisée sur mesure, sans supplément caché ni engagement.')}
                </p>
              </div>

              <div className={styles.summaryCard}>
                {/* Official Voucher Top Ribbon */}
                <div className={styles.voucherTopRibbon}>
                  <div className={styles.voucherStatusBadge}>
                    <CheckCircle2 size={13} />
                    <span>{t('tunnel.recap_voucher_status', 'DEVIS OFFICIEL SUR-MESURE')}</span>
                  </div>
                </div>

                {/* Vehicle header */}
                <div className={styles.summaryVehicleHeader}>
                  <img src={getCityVehicleImage(selectedVehicleData.id, territoryKey, selectedVehicleData.image)} alt={selectedVehicleData.name} className={styles.summaryVehicleThumb} />
                  <div className={styles.summaryVehicleDetails}>
                    <span className={styles.summaryTag}>{service === 'transfer' ? t('tunnel.summary_transfer', 'TRANSFERT PRIVÉ') : t('tunnel.summary_hourly', 'CHAUFFEUR À LA JOURNÉE')}</span>
                    <h3 className={styles.summaryVehicleTitle}>{selectedVehicleData.name}</h3>
                    <span className={styles.summarySpecs}>
                      <Users size={14} /> Jusqu'à {selectedVehicleData.maxPassengers} passagers max · <Luggage size={14} /> {selectedVehicleData.maxLuggage} valises max
                    </span>
                  </div>
                </div>

                {/* Itinerary details */}
                <div className={styles.summaryDetailsList}>
                  <div className={styles.summaryRow}>
                    <MapPin size={16} className={styles.summaryIcon} />
                    <div className={styles.summaryCol}>
                      <strong>{t('tunnel.pickup_label', 'Lieu de départ :')}</strong>
                      <span>{pickup}</span>
                      {!pickupCoords && <span className={styles.toConfirmBadge}>{t('tunnel.to_confirm', 'À confirmer')}</span>}
                    </div>
                  </div>

                  {service === 'transfer' && (
                    <div className={styles.summaryRow}>
                      <Navigation size={16} className={styles.summaryIcon} />
                      <div className={styles.summaryCol}>
                        <strong>{t('tunnel.dest_label', 'Destination :')}</strong>
                        <span>{destination}</span>
                        {!destCoords && <span className={styles.toConfirmBadge}>{t('tunnel.to_confirm', 'À confirmer')}</span>}
                        {distanceKm && <span className={styles.distanceBadge}>{distanceKm} km estimés</span>}
                      </div>
                    </div>
                  )}

                  {service === 'hourly' ? (
                    <div className={styles.summaryRow}>
                      <Calendar size={16} className={styles.summaryIcon} />
                      <div className={styles.summaryCol} style={{ width: '100%' }}>
                        <strong>{t('tunnel.schedule_label', 'Planning')} ({scheduleDays.length} {scheduleDays.length > 1 ? t('tunnel.days', 'jours') : t('tunnel.day', 'jour')} · {totalScheduleHours}h) :</strong>
                        <div className={styles.scheduleSummaryList}>
                          {scheduleDays.map((d, idx) => (
                            <div key={d.id} className={styles.scheduleSummaryItem}>
                              <span className={styles.scheduleSummaryDayTag}>{t('tunnel.day', 'Jour')} {idx + 1}</span>
                              <span className={styles.scheduleSummaryDate}>{d.date}</span>
                              <span className={styles.scheduleSummarySlot}>
                                {d.isFlexible
                                  ? `${d.hours}h flexibles (${t('tunnel.free_departure', 'départ libre')})`
                                  : `${t('tunnel.from_time', 'Départ à')} ${d.startTime} · ${d.hours}h (${t('tunnel.until_time', 'jusqu\'à')} ${d.endTime})`}
                              </span>
                              <span className={styles.scheduleSummaryHours}>{d.hours}h</span>
                            </div>
                          ))}
                        </div>
                        {hasLongDistance && (
                          <div className={styles.summaryLongDistanceNote}>
                            <Route size={14} />
                            <span>{t('tunnel.long_distance', 'Longue distance')} : {longDistanceCities || t('tunnel.yes_intercity', 'Oui (Inter-villes)')}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : extraTransfers.length > 0 ? (
                    <div className={styles.summaryRow}>
                      <Repeat size={16} className={styles.summaryIcon} />
                      <div className={styles.summaryCol} style={{ width: '100%' }}>
                        <strong>{t('tunnel.multiple_transfers_label', 'Trajets multiples')} ({1 + extraTransfers.length} transferts) :</strong>
                        <div className={styles.scheduleSummaryList}>
                          <div className={styles.scheduleSummaryItem}>
                            <span className={styles.scheduleSummaryDayTag}>{t('tunnel.transfer_outward', 'Transfert 1 (Aller)')}</span>
                            <span className={styles.scheduleSummaryDate}>{pickup} → {destination}</span>
                            <span className={styles.scheduleSummarySlot}>{date} à {time}</span>
                          </div>
                          {extraTransfers.map((et, idx) => (
                            <div key={et.id} className={styles.scheduleSummaryItem}>
                              <span className={styles.scheduleSummaryDayTag}>{t('tunnel.transfers', 'Transfert')} {idx + 2} {idx === 0 ? t('tunnel.transfer_return', '(Retour)') : ''}</span>
                              <span className={styles.scheduleSummaryDate}>{et.pickup || '—'} → {et.destination || '—'}</span>
                              <span className={styles.scheduleSummarySlot}>{et.date} à {et.time} {et.flightNumber ? `· Vol: ${et.flightNumber}` : ''}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className={styles.summaryRow}>
                      <Calendar size={16} className={styles.summaryIcon} />
                      <div className={styles.summaryCol}>
                        <strong>{t('tunnel.datetime_label', 'Date & Heure :')}</strong>
                        <span>{date} à {time}</span>
                      </div>
                    </div>
                  )}

                  <div className={styles.summaryRow}>
                    <User size={16} className={styles.summaryIcon} />
                    <div className={styles.summaryCol}>
                      <strong>{t('tunnel.summary_contact', 'Client :')}</strong>
                      <span>{firstName} {lastName} · {phone} · {email}</span>
                    </div>
                  </div>

                  {isAirportTrip && flightNumber && (
                    <div className={styles.summaryRow}>
                      <PlaneTakeoff size={16} className={styles.summaryIcon} />
                      <div className={styles.summaryCol}>
                        <strong>{t('tunnel.flight_terminal_title', 'Terminal / Vol de suivi :')}</strong>
                        <span>{flightNumber}</span>
                      </div>
                    </div>
                  )}

                  {driverInstructions.length > 0 && (
                    <div className={styles.summaryRow}>
                      <MessageSquare size={16} className={styles.summaryIcon} />
                      <div className={styles.summaryCol}>
                        <strong>{t('tunnel.driver_instructions_label', 'Instructions chauffeur :')}</strong>
                        <span>
                          {driverInstructions
                            .map((id) => localizedDriverInstructions.find((item) => item.id === id)?.title || id)
                            .join(' · ')}
                        </span>
                      </div>
                    </div>
                  )}

                  {specialRequests && (
                    <div className={styles.summaryRow}>
                      <MessageSquare size={16} className={styles.summaryIcon} />
                      <div className={styles.summaryCol}>
                        <strong>{t('tunnel.special_requests_label', 'Précisions particulières :')}</strong>
                        <span>{specialRequests}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Official Financial Quotation Breakdown */}
                <div className={styles.quoteBreakdownTable}>
                  <div className={styles.quoteTableHeader}>
                    <span>{t('tunnel.quote_breakdown_title', 'DÉTAIL DU DEVIS')}</span>
                    <span>{t('tunnel.pricing_title', 'TARIFICATION')}</span>
                  </div>
                  <div className={styles.quoteTableRow}>
                    <span>{t('tunnel.chauffeur_vehicle_service', 'Prestation chauffeur privé & véhicule')} ({selectedVehicleData.name})</span>
                    <span className={styles.freeMention}>{t('tunnel.on_quote', 'Sur devis')}</span>
                  </div>
                  <div className={styles.quoteTableRow}>
                    <span>{t('tunnel.custom_instructions', 'Instructions personnalisées & confort à bord')}</span>
                    <span className={styles.freeMention}>{t('tunnel.included', 'Inclus')}</span>
                  </div>
                  <div className={styles.quoteTableRow}>
                    <span>{t('tunnel.fuel_tolls', 'Carburant, autoroutes et péages')}</span>
                    <span className={styles.freeMention}>{t('tunnel.included', 'Inclus')}</span>
                  </div>
                  <div className={styles.quoteTableRow}>
                    <span>{t('tunnel.complimentary_wait', 'Attente offerte (30 min ville / 60 min aéroport)')}</span>
                    <span className={styles.freeMention}>{t('tunnel.complimentary', 'Offert')}</span>
                  </div>
                  <div className={styles.quoteTableRow}>
                    <span>{t('tunnel.amenities', 'Bouteilles d\'eau fraîches, chargeurs & Wi-Fi à bord')}</span>
                    <span className={styles.freeMention}>{t('tunnel.complimentary', 'Offert')}</span>
                  </div>
                  <div className={styles.quoteTableRow}>
                    <span>{t('tunnel.insurance_taxes', 'Assurances professionnelles & taxes')}</span>
                    <span className={styles.freeMention}>{t('tunnel.included_fem', 'Incluses')}</span>
                  </div>
                  <div className={styles.quoteTableTotalRow}>
                    <div className={styles.quoteTotalLeft}>
                      <strong>{t('tunnel.total_service_pricing', 'TARIFICATION DE LA PRESTATION')}</strong>
                      <span>{t('tunnel.quote_delay_promise', 'Étude tarifaire sur-mesure transmise sous 15 min par nos conseillers dédiés')}</span>
                    </div>
                    <strong className={styles.bigPrice}>
                      {t('tunnel.on_quote', 'Sur devis')}
                    </strong>
                  </div>
                </div>

                {/* 4 Palace Security Guarantees */}
                <div className={styles.guaranteesGrid}>
                  <div className={styles.guaranteeItem}>
                    <Shield size={16} className={styles.guaranteeIcon} />
                    <div>
                      <strong>{t('tunnel.guarantee_cancellation_title', 'Annulation Flexible')}</strong>
                      <p>{t('tunnel.guarantee_cancellation_desc', 'Sans frais jusqu\'à 24h avant la prise en charge.')}</p>
                    </div>
                  </div>
                  <div className={styles.guaranteeItem}>
                    <PlaneTakeoff size={16} className={styles.guaranteeIcon} />
                    <div>
                      <strong>{t('tunnel.guarantee_flight_title', 'Suivi Vol en Temps Réel')}</strong>
                      <p>{t('tunnel.guarantee_flight_desc', 'Ajustement automatique en cas de retard de vol.')}</p>
                    </div>
                  </div>
                  <div className={styles.guaranteeItem}>
                    <Award size={16} className={styles.guaranteeIcon} />
                    <div>
                      <strong>{t('tunnel.guarantee_chauffeur_title', 'Chauffeur Grande Remise')}</strong>
                      <p>{t('tunnel.guarantee_chauffeur_desc', 'Tenue costume stricte, discrétion absolue garantie.')}</p>
                    </div>
                  </div>
                  <div className={styles.guaranteeItem}>
                    <CheckCircle2 size={16} className={styles.guaranteeIcon} />
                    <div>
                      <strong>{t('tunnel.guarantee_commitment_title', 'Devis Sans Engagement')}</strong>
                      <p>{t('tunnel.guarantee_commitment_desc', 'Proposition ferme et détaillée transmise sous 15 minutes.')}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className={styles.summaryActionsGrid}>
                <button
                  type="button"
                  disabled={status === 'loading'}
                  onClick={(e) => handleFinalSubmit(e, 'quote')}
                  className={styles.primaryPayBtn}
                  id="final-submit-quote-btn"
                >
                  {status === 'loading' ? (
                    <Loader2 size={18} className={styles.spinner} />
                  ) : (
                    <>
                      <span>{t('tunnel.send_quote_request', 'Envoyer ma demande de devis')}</span>
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>

                <div className={styles.finalSubmitNotice}>
                  <ShieldCheck size={15} className={styles.noticeIcon} />
                  <span>{t('tunnel.no_commitment_notice', 'Demande sans engagement · Devis officiel et détaillé transmis sous 15 minutes par email & WhatsApp.')}</span>
                </div>
              </div>

              {status === 'error' && (
                <div className={styles.errorAlert}>
                  <AlertCircle size={18} />
                  <span>{errorMessage}</span>
                </div>
              )}
            </motion.div>
          )}

          {/* ══════════════════════════════════════════════════════════════════════════
              BESPOKE FLOW — STEP 1 : VOICE INPUT + AI STRUCTURING
              ══════════════════════════════════════════════════════════════════════════ */}
          {service === 'bespoke' && step === 1 && (
            <motion.div
              key="bespoke-step-1"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className={styles.screenContainer}
            >
              <div className={styles.screenIntro}>
                <span className={styles.microBadge}>{t('tunnel.bespoke_badge', 'DEMANDE SUR-MESURE & ÉVÉNEMENTS')}</span>
                <h2 className={styles.screenTitle}>{t('tunnel.bespoke_title', 'Décrivez votre besoin avec vos propres mots')}</h2>
                <p className={styles.screenSubtitle}>
                  {t('tunnel.bespoke_sub', 'Vous pouvez saisir votre texte au clavier ou simplement parler grâce à la dictée vocale.')}
                </p>
              </div>

              <div className={styles.bespokeInputBox}>
                <div className={styles.textareaHeader}>
                  <span className={styles.inputHeaderTitle}>{t('tunnel.bespoke_header', 'VOTRE PROGRAMME DE MOBILITÉ')}</span>
                  <div className={styles.voiceControlGroup}>
                    <button
                      type="button"
                      onClick={toggleSpeechRecognition}
                      className={`${styles.voiceBtn} ${isListening ? styles.voiceBtnActive : ''}`}
                      title={voiceLang.startsWith('fr') ? "Parler au micro en français" : "Speak into microphone in English"}
                    >
                      {isListening ? (
                        <>
                          <MicOff size={16} />
                          <span>{voiceLang.startsWith('fr') ? 'En écoute... Arrêter' : 'Listening... Stop'}</span>
                        </>
                      ) : (
                        <>
                          <Mic size={16} />
                          <span>{voiceLang.startsWith('fr') ? 'Parler au micro' : 'Speak into mic'}</span>
                        </>
                      )}
                    </button>

                    <div className={styles.voiceLangToggle}>
                      <button
                        type="button"
                        className={`${styles.voiceLangBtn} ${voiceLang.startsWith('fr') ? styles.voiceLangBtnActive : ''}`}
                        onClick={() => setVoiceLang('fr-FR')}
                        title="Micro (FR)"
                      >
                        🇫🇷 FR
                      </button>
                      <button
                        type="button"
                        className={`${styles.voiceLangBtn} ${voiceLang.startsWith('en') ? styles.voiceLangBtnActive : ''}`}
                        onClick={() => setVoiceLang('en-US')}
                        title="Micro in English"
                      >
                        🇬🇧 EN
                      </button>
                    </div>
                  </div>
                </div>

                <textarea
                  rows={5}
                  value={bespokeText}
                  onChange={(e) => setBespokeText(e.target.value)}
                  placeholder={t('tunnel.bespoke_placeholder', "Ex : Nous sommes 6 personnes arrivant de New York ce vendredi...")}
                  className={styles.bespokeLargeTextarea}
                />

                {isListening && (
                  <div className={styles.listeningBadge}>
                    <span className={styles.listeningDot} />
                    <span>
                      {voiceLang.startsWith('fr')
                        ? 'Microphone actif (Français 🇫🇷) : parlez maintenant...'
                        : 'Microphone active (English 🇬🇧) : speak now...'}
                    </span>
                  </div>
                )}
                {voiceError && (
                  <p className={styles.voiceErrorNotice}>{voiceError}</p>
                )}
              </div>

              <div className={styles.screenFooter}>
                <button
                  type="button"
                  disabled={!bespokeText || bespokeText.trim().length < 5}
                  onClick={goToNextStep}
                  className={styles.nextStepBtn}
                  id="bespoke-continue-btn"
                >
                  <span>{t('tunnel.continue_to_contact', 'Continuer vers vos coordonnées')}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {/* ══════════════════════════════════════════════════════════════════════════
              BESPOKE FLOW — STEP 2 : CONTACT (PHONE & EMAIL ONLY REQUIRED!)
              ══════════════════════════════════════════════════════════════════════════ */}
          {service === 'bespoke' && step === 2 && (
            <motion.div
              key="bespoke-step-2"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className={styles.screenContainer}
            >
              <div className={styles.screenIntro}>
                <span className={styles.microBadge}>{t('tunnel.contact_badge', 'COORDONNÉES DE RÉPONSE')}</span>
                <h2 className={styles.screenTitle}>{t('tunnel.contact_title', 'Où notre équipe doit-elle vous contacter ?')}</h2>
                <p className={styles.screenSubtitle}>
                  {t('tunnel.contact_sub', 'Seuls votre numéro de téléphone et votre email sont indispensables.')}
                </p>
              </div>

              <div className={styles.contactFormGrid}>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.fieldLabel}>
                      <Phone size={14} />
                      <span>{t('tunnel.phone_label', 'Téléphone mobile *')}</span>
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+33 6 12 34 56 78"
                      required
                      autoFocus
                      className={styles.luxuryInput}
                      id="bespoke-phone-input"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.fieldLabel}>
                      <Mail size={14} />
                      <span>{t('tunnel.email_label', 'Email *')}</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="votre.email@domain.com"
                      required
                      className={styles.luxuryInput}
                      id="bespoke-email-input"
                    />
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.fieldLabel}>
                      <User size={14} />
                      <span>{t('tunnel.name_optional', 'Votre Nom complet (Optionnel)')}</span>
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder={t('tunnel.name_placeholder', 'Prénom et Nom')}
                      className={styles.luxuryInput}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.fieldLabel}>
                      <Building2 size={14} />
                      <span>{t('tunnel.company_optional', 'Société / Organisation (Optionnel)')}</span>
                    </label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder={t('tunnel.company_placeholder', 'Agence, Ambassade, Entreprise...')}
                      className={styles.luxuryInput}
                    />
                  </div>
                </div>
              </div>

              <div className={styles.screenFooter}>
                <button
                  type="button"
                  disabled={!phone?.trim() || !isEmailValid || status === 'loading'}
                  onClick={handleFinalSubmit}
                  className={styles.nextStepBtn}
                  id="bespoke-submit-btn"
                >
                  {status === 'loading' ? (
                    <Loader2 size={18} className={styles.spinner} />
                  ) : (
                    <>
                      <span>{t('tunnel.submit_bespoke_cta', 'Transmettre ma demande sur-mesure')}</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>

              {status === 'error' && (
                <div className={styles.errorAlert}>
                  <AlertCircle size={18} />
                  <span>{errorMessage}</span>
                </div>
              )}
            </motion.div>
          )}

          {/* ══════════════════════════════════════════════════════════════════════════
              SUCCESS CONFIRMATION SCREEN
              ══════════════════════════════════════════════════════════════════════════ */}
          {status === 'success' && (
            <motion.div
              key="success-screen"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={styles.successScreen}
            >
              <div className={styles.successIconCircle}>
                <Check size={36} />
              </div>
              <h2 className={styles.successTitle}>{t('tunnel.success_title', 'Votre devis a été envoyé avec succès')}</h2>
              <p className={styles.successMessage}>
                {t('tunnel.success_message', 'Notre équipe dédiée a bien reçu votre demande. Votre devis officiel détaillé ainsi que la confirmation de votre prise en charge vous sont adressés par email et SMS.')}
              </p>
              <div className={styles.successActions}>
                <button
                  type="button"
                  onClick={() => navigate(getCityPath('/'))}
                  className={styles.nextStepBtn}
                >
                  <span>{t('tunnel.back_to_home', "Retourner à l'accueil SELY")}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
