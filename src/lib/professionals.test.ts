import { describe, expect, it } from 'vitest';
import { PROFESSIONAL_TYPES, canPublishListings, isValidRadius, isValidTaxId, parseKeywords } from './professionals';

describe('profesionales', () => {
  it('solo el inmobiliario puede publicar viviendas', () => {
    expect(canPublishListings('inmobiliario')).toBe(true);
    for (const t of PROFESSIONAL_TYPES.filter((t) => t.value !== 'inmobiliario')) {
      expect(canPublishListings(t.value)).toBe(false);
    }
  });

  it('ofrece los seis tipos de profesional', () => {
    expect(PROFESSIONAL_TYPES.map((t) => t.label)).toEqual([
      'Inmobiliario', 'Carpintero', 'Electricista', 'Fontanero', 'Albañil', 'Pladurista',
    ]);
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
});
