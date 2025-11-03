/**
 * Determines the display currency based on the user's locale.
 * Defaults to USD, uses INR for India, and EUR for most of Europe.
 * @returns The currency code (e.g., 'USD', 'INR', 'EUR').
 */
export const getDisplayCurrency = (): 'USD' | 'INR' | 'EUR' => {
  const userLocale = navigator.language || 'en-US';
  
  // Check for India
  if (userLocale.includes('en-IN') || userLocale.includes('hi-IN')) {
    return 'INR';
  }
  
  // Check for major European locales (Germany, France, Spain, etc.)
  if (userLocale.includes('de-') || userLocale.includes('fr-') || userLocale.includes('es-') || userLocale.includes('it-')) {
    return 'EUR';
  }
  
  // Default to USD for US and other non-specified locales
  return 'USD';
};

/**
 * Formats a price (in USD) into the target currency format.
 * NOTE: This function only handles formatting and symbol display.
 * Actual currency conversion for Stripe Checkout will happen in the Edge Function.
 * @param priceInUsd The price of the course in USD (as stored in the DB).
 * @param currency The target currency code ('USD', 'INR', 'EUR').
 * @returns The formatted price string.
 */
export const formatPrice = (priceInUsd: number, currency: 'USD' | 'INR' | 'EUR'): string => {
  let locale = 'en-US';
  
  switch (currency) {
    case 'INR':
      locale = 'en-IN';
      break;
    case 'EUR':
      locale = 'de-DE'; // Use a common European locale for formatting
      break;
    case 'USD':
    default:
      locale = 'en-US';
      break;
  }

  // We use the USD price here, but the currency symbol changes based on the target currency.
  // This is a simplification for display purposes before the actual conversion happens on Stripe's side.
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
  }).format(priceInUsd);
};