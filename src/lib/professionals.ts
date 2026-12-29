/** Sectores principales; cada profesional detalla lo que hace con sus palabras clave. */
export const PROFESSIONAL_TYPES = [
  { value: 'inmobiliario', label: 'Inmobiliario', examples: 'Venta de pisos, alquiler, gestión integral' },
  { value: 'carpintero', label: 'Carpintería', examples: 'Montaje de cocinas, armarios empotrados, parqué' },
  { value: 'electricista', label: 'Electricidad', examples: 'Instalaciones, boletines, iluminación, averías' },
  { value: 'fontanero', label: 'Fontanería y gas', examples: 'Averías, calderas, desatascos, cuartos de baño' },
  { value: 'albanil', label: 'Albañilería y reformas', examples: 'Reformas integrales, alicatados, suelos, fachadas' },
  { value: 'pladurista', label: 'Pladur y escayola', examples: 'Tabiques, techos, aislamientos, molduras' },
  { value: 'climatizacion', label: 'Climatización', examples: 'Aire acondicionado, calefacción, aerotermia, mantenimiento' },
  { value: 'pintor', label: 'Pintura', examples: 'Pintura interior, fachadas, alisado de paredes, barnizados' },
  { value: 'cerrajero', label: 'Cerrajería y metal', examples: 'Apertura de puertas, cambio de cerraduras, rejas, puertas de garaje' },
  { value: 'cristalero', label: 'Cristalería y cerramientos', examples: 'Ventanas, mamparas, persianas, toldos' },
  { value: 'cubiertas', label: 'Cubiertas e impermeabilización', examples: 'Tejados, goteras, terrazas, canalones' },
  { value: 'jardineria', label: 'Jardinería y piscinas', examples: 'Mantenimiento de jardines, riego, poda, piscinas' },
  { value: 'limpieza', label: 'Limpieza y control de plagas', examples: 'Limpieza de fin de obra, comunidades, cristales, desinsectación' },
  { value: 'mudanzas', label: 'Mudanzas', examples: 'Mudanzas locales, guardamuebles, montaje de muebles, vaciado de pisos' },
  { value: 'energia_solar', label: 'Energía solar', examples: 'Placas solares, autoconsumo, baterías, cargadores de coche' },
  { value: 'seguridad', label: 'Seguridad y telecomunicaciones', examples: 'Alarmas, cámaras, antenas, domótica' },
  { value: 'arquitectura', label: 'Arquitectura e interiorismo', examples: 'Proyectos, certificados energéticos, licencias, decoración' },
] as const;

export type ProfessionalType = (typeof PROFESSIONAL_TYPES)[number]['value'];

export const getProfessionalExamples = (value: string) =>
  PROFESSIONAL_TYPES.find((t) => t.value === value)?.examples ?? '';

export const getProfessionalTypeLabel = (value: string) =>
  PROFESSIONAL_TYPES.find((t) => t.value === value)?.label ?? value;

/** Solo los profesionales inmobiliarios pueden publicar viviendas. */
export const canPublishListings = (type: ProfessionalType) => type === 'inmobiliario';

export const normalizeTaxId = (value: string) => value.toUpperCase().replace(/[\s.-]/g, '');

/** Formato de NIF, NIE o CIF español (sin comprobar el dígito de control). */
export const isValidTaxId = (value: string) =>
  /^(\d{8}[A-Z]|[XYZ]\d{7}[A-Z]|[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J])$/.test(normalizeTaxId(value));

export const MAX_KEYWORDS = 20;

/** "Montaje de cocinas, armarios empotrados, parqué..." → lista limpia sin repetidos. */
export const parseKeywords = (text: string): string[] => {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of text.split(/[,;\n]/)) {
    const keyword = raw.trim().replace(/[.…]+$/, '').trim().slice(0, 60);
    const key = keyword.toLowerCase();
    if (!keyword || seen.has(key)) continue;
    seen.add(key);
    result.push(keyword);
    if (result.length >= MAX_KEYWORDS) break;
  }
  return result;
};

export const isValidRadius = (value: string) => /^\d{1,3}$/.test(value.trim()) && Number(value) >= 1 && Number(value) <= 500;

/** Sectores del buscador de profesionales: los oficios y también las inmobiliarias. */
export const DIRECTORY_SECTORS = PROFESSIONAL_TYPES;

export type DirectoryProfessional = {
  business_name: string;
  trade: string;
  work_location: string;
  keywords: string[];
};

const normalizeText = (text: string) =>
  text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const STOPWORDS = new Set([
  'que', 'haga', 'hagan', 'hace', 'hacen', 'para', 'con', 'una', 'uno', 'unos', 'unas', 'los', 'las', 'del',
  'por', 'necesito', 'busco', 'quiero', 'alguien', 'sepa', 'pueda',
]);

const searchTerms = (query: string) =>
  normalizeText(query)
    .split(/[^a-z0-9ñ]+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
    .map((w) => {
      const stem = w.replace(/(es|as|os|a|o|e|s)$/, '');
      return stem.length >= 4 ? stem : w;
    });

/**
 * "carpintero que haga cocinas" encuentra a quien tenga "Montaje de cocinas" en carpintería:
 * todas las palabras con significado deben aparecer en el nombre, el sector o las palabras clave.
 */
export const matchesProfessionalSearch = (pro: DirectoryProfessional, query: string, zone = '') => {
  const haystack = normalizeText(
    [pro.business_name, pro.trade, getProfessionalTypeLabel(pro.trade), ...pro.keywords].join(' '),
  );
  if (!searchTerms(query).every((term) => haystack.includes(term))) return false;
  const zoneText = normalizeText(zone.trim());
  return !zoneText || normalizeText(pro.work_location).includes(zoneText);
};

export const LOGO_CHANGES_PER_PERIOD = 2;
export const LOGO_PERIOD_MONTHS = 6;

const addMonths = (date: Date, months: number) => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
};

/**
 * El logo no se puede cambiar más de 2 veces en 6 meses. La primera subida no cuenta como cambio.
 * La base de datos aplica la misma regla; esto solo sirve para avisar al profesional.
 */
export const logoChangeStatus = (uploadDates: (string | Date)[], now = new Date()) => {
  const dates = uploadDates.map((d) => new Date(d)).sort((a, b) => a.getTime() - b.getTime());
  const since = addMonths(now, -LOGO_PERIOD_MONTHS);
  const recentChanges = dates.slice(1).filter((d) => d > since);
  const changesLeft = Math.max(0, LOGO_CHANGES_PER_PERIOD - recentChanges.length);
  return {
    hasLogo: dates.length > 0,
    changesLeft,
    canUpload: dates.length === 0 || changesLeft > 0,
    nextAllowedAt: changesLeft === 0 ? addMonths(recentChanges[0], LOGO_PERIOD_MONTHS) : null,
  };
};
