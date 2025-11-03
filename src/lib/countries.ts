import countryData from 'country-flag-emoji-json';

// Define the structure for our country option
export interface CountryOption {
  code: string; // ISO 3166-1 alpha-2 code (e.g., US, GB)
  dialCode: string; // Phone dial code (e.g., +1, +44)
  name: string;
  flag: string; // Emoji flag
}

// Manually define a small, clean list of countries for reliable testing
export const COUNTRIES: CountryOption[] = [
  { code: 'US', dialCode: '+1', name: 'United States', flag: '🇺🇸' },
  { code: 'CA', dialCode: '+1', name: 'Canada', flag: '🇨🇦' },
  { code: 'GB', dialCode: '+44', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'DE', dialCode: '+49', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', dialCode: '+33', name: 'France', flag: '🇫🇷' },
  { code: 'AU', dialCode: '+61', name: 'Australia', flag: '🇦🇺' },
  { code: 'JP', dialCode: '+81', name: 'Japan', flag: '🇯🇵' },
  { code: 'BR', dialCode: '+55', name: 'Brazil', flag: '🇧🇷' },
  { code: 'IN', dialCode: '+91', name: 'India', flag: '🇮🇳' },
  { code: 'CN', dialCode: '+86', name: 'China', flag: '🇨🇳' },
];

// Helper to find a country by dial code
export const findCountryByDialCode = (dialCode: string): CountryOption | undefined => {
  return COUNTRIES.find(country => country.dialCode === dialCode);
};

// Default to US if available, otherwise the first one
export const DEFAULT_COUNTRY = findCountryByDialCode('+1') || COUNTRIES[0];