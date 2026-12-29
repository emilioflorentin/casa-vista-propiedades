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
