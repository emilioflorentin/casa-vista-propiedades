// Datos del titular de la web usados en todas las páginas legales.
// Los campos vacíos se muestran como "pendiente" hasta que se completen.
export const LEGAL = {
  ownerName: 'PisoGo SL',
  nif: '',
  address: '',
  registry: '',
  email: 'info@nazarihomes.com',
  site: 'https://www.piso-go.com',
  updated: '29 de diciembre de 2026',
};

export const orPending = (value: string) => value.trim() || 'Pendiente de completar';
