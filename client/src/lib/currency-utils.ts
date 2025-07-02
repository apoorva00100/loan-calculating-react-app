import { CurrencyInfo, ConversionResult } from "@/types/loan";
import { apiRequest } from "./queryClient";

export const currencies: Record<string, CurrencyInfo> = {
  USD: { code: "USD", symbol: "$", name: "US Dollar", flag: "🇺🇸" },
  INR: { code: "INR", symbol: "₹", name: "Indian Rupee", flag: "🇮🇳" },
  GBP: { code: "GBP", symbol: "£", name: "British Pound", flag: "🇬🇧" },
  EUR: { code: "EUR", symbol: "€", name: "Euro", flag: "🇪🇺" },
  JPY: { code: "JPY", symbol: "¥", name: "Japanese Yen", flag: "🇯🇵" },
};

export const formatCurrency = (amount: number, currencyCode: string): string => {
  const currency = currencies[currencyCode];
  if (!currency) return amount.toString();
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: currencyCode === 'JPY' ? 0 : 2,
    maximumFractionDigits: currencyCode === 'JPY' ? 0 : 2,
  }).format(amount);
};

export const formatNumber = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const convertCurrency = async (
  amount: number,
  fromCurrency: string,
  toCurrency: string
): Promise<ConversionResult> => {
  if (fromCurrency === toCurrency) {
    return {
      from: fromCurrency,
      to: toCurrency,
      originalAmount: amount,
      convertedAmount: amount,
      rate: 1
    };
  }

  const response = await apiRequest("POST", "/api/currency/convert", {
    from: fromCurrency,
    to: toCurrency,
    amount
  });

  return await response.json();
};

export const getExchangeRates = async (): Promise<Record<string, number>> => {
  const response = await apiRequest("GET", "/api/currency/rates");
  return await response.json();
};

// Detect user's country based on various methods
export const detectUserCountry = (): string => {
  // Try to get from timezone
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    
    // Simple mapping of common timezones to countries
    const timezoneCountryMap: Record<string, string> = {
      'America/New_York': 'USA',
      'America/Chicago': 'USA',
      'America/Denver': 'USA',
      'America/Los_Angeles': 'USA',
      'Europe/London': 'UK',
      'Europe/Berlin': 'Germany',
      'Europe/Paris': 'France',
      'Asia/Kolkata': 'India',
      'Asia/Mumbai': 'India',
      'Asia/Tokyo': 'Japan',
    };

    const country = timezoneCountryMap[timezone];
    if (country) return country;
  } catch (error) {
    console.warn('Could not detect timezone:', error);
  }

  // Default to USA
  return 'USA';
};

export const getCurrencyByCountry = (country: string): string => {
  const countryToCurrency: Record<string, string> = {
    'USA': 'USD',
    'India': 'INR',
    'UK': 'GBP',
    'Germany': 'EUR',
    'France': 'EUR',
    'Japan': 'JPY',
  };

  return countryToCurrency[country] || 'USD';
};
