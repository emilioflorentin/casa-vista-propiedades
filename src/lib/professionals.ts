export const PROFESSIONAL_TYPES = [
  { value: 'inmobiliario', label: 'Inmobiliario' },
  { value: 'carpintero', label: 'Carpintero' },
  { value: 'electricista', label: 'Electricista' },
  { value: 'fontanero', label: 'Fontanero' },
  { value: 'albanil', label: 'Albañil' },
  { value: 'pladurista', label: 'Pladurista' },
] as const;

export type ProfessionalType = (typeof PROFESSIONAL_TYPES)[number]['value'];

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
