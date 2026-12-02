/**
 * Centralized city-specific editorial & fleet photography registry.
 * When `city === 'uae'` (Dubaï / Émirats), all hero backdrops, vehicle exterior
 * visuals, and lifestyle sections switch seamlessly to bespoke Dubai scenes.
 */

export const DUBAI_VEHICLE_IMAGES = {
  'business-van': '/dubai/dubai-classe-v.jpg',
  'first-class': '/dubai/dubai-classe-s.jpg',
  'classe-v': '/dubai/dubai-classe-v.jpg',
  'classe-s': '/dubai/dubai-classe-s.jpg',
  'classe-e': '/dubai/dubai-classe-e.jpg',
  'maybach': '/dubai/dubai-maybach.jpg',
  'rolls-phantom': '/dubai/dubai-rolls-phantom.jpg',
  'rolls-cullinan': '/dubai/dubai-rolls-cullinan.jpg',
  'range-rover': '/dubai/dubai-range-rover.jpg',
  'classe-g': '/dubai/dubai-classe-g.jpg',
  'brabus-g': '/dubai/dubai-brabus-g.jpg',
  'cadillac-escalade': '/dubai/dubai-cadillac-escalade.jpg',
  'tesla-y': '/dubai/dubai-tesla-y.jpg',
  'bmw-i5': '/dubai/dubai-bmw-i5.jpg',
  'sprinter-12': '/dubai/dubai-sprinter.jpg',
  'sprinter-7-vip': '/dubai/dubai-sprinter.jpg',
  'sprinter-14-vip': '/dubai/dubai-sprinter.jpg',
  'sprinter-19-standard': '/dubai/dubai-sprinter.jpg',
};

export const DUBAI_PAGE_MEDIA = {
  heroBg: '/dubai/dubai-hero.jpg',
  aboutImage: '/dubai/dubai-about.jpg',
  fleetHeader: '/dubai/dubai-classe-s.jpg',
  excellenceHero: '/dubai/dubai-maybach.jpg',
  excellenceImmersive: '/dubai/dubai-rolls-phantom.jpg',
  contactHero: '/dubai/dubai-hero.jpg',
  securityHero: '/dubai/dubai-cadillac-escalade.jpg',
  dedicatedHero: '/dubai/dubai-classe-s.jpg',
  services: {
    transfer: '/uae_hero_bg.jpg',
    business: '/dubai/dubai-classe-e.jpg',
    hourly: '/dubai/dubai-maybach.jpg',
    palace: '/dubai/dubai-rolls-phantom.jpg',
  },
};

/**
 * Returns the Dubai-specific exterior image for a vehicle ID when city === 'uae',
 * otherwise returns the default image.
 */
export function getCityVehicleImage(vehicleId, city, fallbackImage) {
  if (city === 'uae' && DUBAI_VEHICLE_IMAGES[vehicleId]) {
    return DUBAI_VEHICLE_IMAGES[vehicleId];
  }
  return fallbackImage;
}

function adaptTextForDubai(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(/au cœur de Paris/gi, 'au cœur de Dubaï')
    .replace(/across Paris/gi, 'across Dubai')
    .replace(/déplacements d'affaires parisiens/gi, 'déplacements d’affaires à Dubaï')
    .replace(/transferts parisiens/gi, 'transferts à Dubaï')
    .replace(/Parisian corporate travel/gi, 'Dubai corporate travel')
    .replace(/the capital/gi, 'Dubai');
}

/**
 * Applies Dubai-specific image and copy overrides to a vehicle object when city === 'uae'.
 * Keeps neutral cabin interior views intact while ensuring exterior shots and text stay 100% Dubai.
 */
export function localizeVehicleImagesForCity(vehicle, city) {
  if (!vehicle || city !== 'uae') return vehicle;
  const dubaiImg = DUBAI_VEHICLE_IMAGES[vehicle.id];

  // Filter out interior photos that visibly show the Eiffel Tower / Paris skyline
  const cleanInterior =
    vehicle.interiorImage && /eiffel|paris/i.test(vehicle.interiorImage)
      ? undefined
      : vehicle.interiorImage;

  return {
    ...vehicle,
    image: dubaiImg || vehicle.image,
    // Hide Paris-background rear exterior shots in Dubai mode so every exterior view stays 100% Dubai
    rearImage: undefined,
    interiorImage: cleanInterior,
    subtitle: adaptTextForDubai(vehicle.subtitle),
    subtitleEn: adaptTextForDubai(vehicle.subtitleEn),
    desc: adaptTextForDubai(vehicle.desc),
    descEn: adaptTextForDubai(vehicle.descEn),
    highlights: Array.isArray(vehicle.highlights)
      ? vehicle.highlights.map(adaptTextForDubai)
      : vehicle.highlights,
    highlightsEn: Array.isArray(vehicle.highlightsEn)
      ? vehicle.highlightsEn.map(adaptTextForDubai)
      : vehicle.highlightsEn,
  };
}
