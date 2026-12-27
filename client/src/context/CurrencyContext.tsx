import React, { createContext, useContext, useState } from 'react';
import { CurrencyCode, CurrencyConfig } from '../types';

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', rateAgainstINR: 1.0, flag: '🇮🇳' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', rateAgainstINR: 0.012, flag: '🇺🇸' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', rateAgainstINR: 0.011, flag: '🇪🇺' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', rateAgainstINR: 0.0095, flag: '🇬🇧' },
  AED: { code: 'AED', symbol: 'AED', name: 'UAE Dirham', rateAgainstINR: 0.044, flag: '🇦🇪' },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', rateAgainstINR: 1.85, flag: '🇯🇵' },
};

export function formatCurrency(amountInINR: number, code: CurrencyCode): string {
  const config = CURRENCIES[code] || CURRENCIES.INR;
  const converted = amountInINR * config.rateAgainstINR;

  return new Intl.NumberFormat(code === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency: code === 'INR' ? 'INR' : code,
    maximumFractionDigits: code === 'JPY' ? 0 : 0,
  }).format(converted);
}

interface CurrencyContextType {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  format: (amountInINR: number) => string;
  availableCurrencies: CurrencyConfig[];
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    try {
      const c = localStorage.getItem('tb_currency') as CurrencyCode;
      if (Object.hasOwnProperty.call(CURRENCIES, c)) return c;
    } catch {}
    return 'INR';
  });

  React.useEffect(() => {
    try {
      localStorage.setItem('tb_currency', currency);
    } catch {}
  }, [currency]);
  const format = (amountInINR: number) => formatCurrency(amountInINR, currency);
  const availableCurrencies = Object.values(CURRENCIES);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, format, availableCurrencies }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error('useCurrency must be used within CurrencyProvider');
  return context;
};
