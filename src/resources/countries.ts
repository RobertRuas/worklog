/**
 * Módulo: countries.ts
 * Propósito: Recurso centralizado com informações de países da União Europeia (UE).
 */

export interface Country {
  name: string;
  flag: string;
  code: string;
}

export const COUNTRIES: Country[] = [
  { name: 'Austria', flag: '🇦🇹', code: 'AT' },
  { name: 'Belgium', flag: '🇧🇪', code: 'BE' },
  { name: 'Bulgaria', flag: '🇧🇬', code: 'BG' },
  { name: 'Croatia', flag: '🇭🇷', code: 'HR' },
  { name: 'Cyprus', flag: '🇨🇾', code: 'CY' },
  { name: 'Czech Republic', flag: '🇨🇿', code: 'CZ' },
  { name: 'Denmark', flag: '🇩🇰', code: 'DK' },
  { name: 'Estonia', flag: '🇪🇪', code: 'EE' },
  { name: 'Finland', flag: '🇫🇮', code: 'FI' },
  { name: 'France', flag: '🇫🇷', code: 'FR' },
  { name: 'Germany', flag: '🇩🇪', code: 'DE' },
  { name: 'Greece', flag: '🇬🇷', code: 'GR' },
  { name: 'Hungary', flag: '🇭🇺', code: 'HU' },
  { name: 'Ireland', flag: '🇮🇪', code: 'IE' },
  { name: 'Italy', flag: '🇮🇹', code: 'IT' },
  { name: 'Latvia', flag: '🇱🇻', code: 'LV' },
  { name: 'Lithuania', flag: '🇱🇹', code: 'LT' },
  { name: 'Luxembourg', flag: '🇱🇺', code: 'LU' },
  { name: 'Malta', flag: '🇲🇹', code: 'MT' },
  { name: 'Netherlands', flag: '🇳🇱', code: 'NL' },
  { name: 'Poland', flag: '🇵🇱', code: 'PL' },
  { name: 'Portugal', flag: '🇵🇹', code: 'PT' },
  { name: 'Romania', flag: '🇷🇴', code: 'RO' },
  { name: 'Slovakia', flag: '🇸🇰', code: 'SK' },
  { name: 'Slovenia', flag: '🇸🇮', code: 'SI' },
  { name: 'Spain', flag: '🇪🇸', code: 'ES' },
  { name: 'Sweden', flag: '🇸🇪', code: 'SE' }
];

/**
 * Função utilitária para buscar um país pelo nome ou código.
 */
export const findCountry = (query: string) => {
  return COUNTRIES.find(c => c.name.toLowerCase() === query.toLowerCase() || c.code === query);
};
