import { describe, expect, it } from 'vitest';
import { DIRECTORY_SECTORS, PROFESSIONAL_TYPES, canPublishListings, matchesProfessionalSearch, isValidRadius, isValidTaxId, parseKeywords } from './professionals';

describe('profesionales', () => {
  it('solo el inmobiliario puede publicar viviendas', () => {
    expect(canPublishListings('inmobiliario')).toBe(true);
    for (const t of PROFESSIONAL_TYPES.filter((t) => t.value !== 'inmobiliario')) {
      expect(canPublishListings(t.value)).toBe(false);
    }
  });

  it('ofrece sectores principales, con el inmobiliario primero', () => {
    const labels = PROFESSIONAL_TYPES.map((t) => t.label);
    expect(labels[0]).toBe('Inmobiliario');
    for (const l of ['Carpintería', 'Electricidad', 'Fontanería y gas', 'Albañilería y reformas', 'Pladur y escayola', 'Climatización']) {
      expect(labels).toContain(l);
    }
    expect(new Set(PROFESSIONAL_TYPES.map((t) => t.value)).size).toBe(PROFESSIONAL_TYPES.length);
  });

  it('exige un CIF/NIF con formato español', () => {
    expect(isValidTaxId('B12345678')).toBe(true);
    expect(isValidTaxId('12345678z')).toBe(true);
    expect(isValidTaxId('X-1234567-L')).toBe(true);
    expect(isValidTaxId('')).toBe(false);
    expect(isValidTaxId('1234')).toBe(false);
  });

  it('separa las palabras clave por comas', () => {
    expect(parseKeywords('Montaje de cocinas, armarios empotrados, parqué...')).toEqual([
      'Montaje de cocinas', 'armarios empotrados', 'parqué',
    ]);
    expect(parseKeywords('  ,  ')).toEqual([]);
  });

  it('acepta radios de desplazamiento de 1 a 500 km', () => {
    expect(isValidRadius('25')).toBe(true);
    expect(isValidRadius('0')).toBe(false);
    expect(isValidRadius('501')).toBe(false);
    expect(isValidRadius('abc')).toBe(false);
  });

  describe('buscador de profesionales', () => {
    const paco = {
      business_name: 'Carpintería Paco',
      trade: 'carpintero',
      work_location: 'Granada',
      keywords: ['Montaje de cocinas', 'armarios empotrados', 'parqué'],
    };

    it('encuentra a un carpintero que haga cocinas', () => {
      expect(matchesProfessionalSearch(paco, 'carpintero que haga cocinas')).toBe(true);
      expect(matchesProfessionalSearch(paco, 'cocina')).toBe(true);
      expect(matchesProfessionalSearch(paco, 'PARQUE')).toBe(true);
      expect(matchesProfessionalSearch(paco, '')).toBe(true);
    });

    it('descarta a quien no ofrece lo que se busca', () => {
      expect(matchesProfessionalSearch(paco, 'aire acondicionado')).toBe(false);
      expect(matchesProfessionalSearch(paco, 'fontanero cocinas')).toBe(false);
    });

    it('filtra por zona', () => {
      expect(matchesProfessionalSearch(paco, 'cocinas', 'granada')).toBe(true);
      expect(matchesProfessionalSearch(paco, 'cocinas', 'Jaén')).toBe(false);
    });

    it('incluye a las inmobiliarias', () => {
      expect(DIRECTORY_SECTORS.map((s) => s.value as string)).toContain('inmobiliario');
      const agencia = { business_name: 'Inmobiliaria López', trade: 'inmobiliario', work_location: '', keywords: [] };
      expect(matchesProfessionalSearch(agencia, 'inmobiliaria')).toBe(true);
    });
  });
});
