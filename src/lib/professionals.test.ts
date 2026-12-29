import { describe, expect, it } from 'vitest';
import { logoChangeStatus } from './professionals';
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

  describe('cambios de logo', () => {
    const now = new Date('2026-12-29T12:00:00Z');

    it('la primera subida es libre', () => {
      expect(logoChangeStatus([], now)).toMatchObject({ hasLogo: false, canUpload: true, changesLeft: 2 });
      expect(logoChangeStatus(['2026-12-01T10:00:00Z'], now)).toMatchObject({ hasLogo: true, canUpload: true, changesLeft: 2 });
    });

    it('permite 2 cambios en 6 meses y bloquea el tercero', () => {
      const one = logoChangeStatus(['2026-10-01T10:00:00Z', '2026-11-01T10:00:00Z'], now);
      expect(one).toMatchObject({ canUpload: true, changesLeft: 1 });
      const two = logoChangeStatus(['2026-10-01T10:00:00Z', '2026-11-01T10:00:00Z', '2026-12-01T10:00:00Z'], now);
      expect(two).toMatchObject({ canUpload: false, changesLeft: 0 });
      expect(two.nextAllowedAt?.toISOString().slice(0, 10)).toBe('2027-05-01');
    });

    it('vuelve a permitir el cambio cuando pasan 6 meses', () => {
      const status = logoChangeStatus(['2025-01-01T10:00:00Z', '2026-03-01T10:00:00Z', '2026-12-01T10:00:00Z'], now);
      expect(status).toMatchObject({ canUpload: true, changesLeft: 1 });
    });
  });
});
