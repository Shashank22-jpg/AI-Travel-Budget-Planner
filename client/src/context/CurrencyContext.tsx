import { baseline, snapshot, rateTable, endpoint } from '../services/rates';
import { today } from '../services/itinerary';
import React, { createContext, useContext, useState } from 'react';
import { CurrencyCode, CurrencyConfig } from '../types';

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', rateAgainstINR: baseline.INR, flag: '🇮🇳' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', rateAgainstINR: baseline.USD, flag: '🇺🇸' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', rateAgainstINR: baseline.EUR, flag: '🇪🇺' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', rateAgainstINR: baseline.GBP, flag: '🇬🇧' },
  AED: { code: 'AED', symbol: 'AED', name: 'UAE Dirham', rateAgainstINR: baseline.AED, flag: '🇦🇪' },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', rateAgainstINR: baseline.JPY, flag: '🇯🇵' },
};

export function formatCurrency(
  amountInINR: number,
  code: CurrencyCode,
  rate = CURRENCIES[code].rateAgainstINR,
): string {
  const converted = amountInINR * rate;

  return new Intl.NumberFormat(code === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency: code === 'INR' ? 'INR' : code,
    minimumFractionDigits: 0,
    maximumFractionDigits: code === 'JPY' || (code === 'INR' && Number.isInteger(converted)) ? 0 : 2,
  }).format(converted);
}

interface CurrencyContextType {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  format: (amountInINR: number) => string;
  availableCurrencies: CurrencyConfig[];
  rates: typeof snapshot;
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
  const [rates, setRates] = useState(snapshot);
  React.useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 7000);
    fetch(endpoint + '&date=' + today(), { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((rows) => {
        if (!ctrl.signal.aborted) setRates(rateTable(rows, today()));
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, []);
  const format = (amountInINR: number) => formatCurrency(amountInINR, currency, rates.values[currency]);
  const availableCurrencies = Object.values(CURRENCIES);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, format, availableCurrencies, rates }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error('useCurrency must be used within CurrencyProvider');
  return context;
};
