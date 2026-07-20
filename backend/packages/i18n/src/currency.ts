export interface CurrencyDef {
  code: string; // ISO 4217
  symbol: string;
  name: string;
  rateFromUsd: number; // 1 USD = rateFromUsd * currency
  decimals: number;
}

// Static reference rates (stub). Swap for a live FX feed in production.
export const CURRENCIES: Record<string, CurrencyDef> = {
  USD: { code: "USD", symbol: "$", name: "US Dollar", rateFromUsd: 1, decimals: 2 },
  EUR: { code: "EUR", symbol: "€", name: "Euro", rateFromUsd: 0.92, decimals: 2 },
  GBP: { code: "GBP", symbol: "£", name: "British Pound", rateFromUsd: 0.79, decimals: 2 },
  SAR: { code: "SAR", symbol: "﷼", name: "Saudi Riyal", rateFromUsd: 3.75, decimals: 2 },
  CNY: { code: "CNY", symbol: "¥", name: "Chinese Yuan", rateFromUsd: 7.2, decimals: 2 },
  JPY: { code: "JPY", symbol: "¥", name: "Japanese Yen", rateFromUsd: 150, decimals: 0 },
  INR: { code: "INR", symbol: "₹", name: "Indian Rupee", rateFromUsd: 83, decimals: 2 },
};

export function convertFromUsd(amountUsd: number, to: string): number {
  const c = CURRENCIES[to] ?? CURRENCIES.USD!;
  return amountUsd * c.rateFromUsd;
}

export function formatCurrency(amountUsd: number, currency: string): string {
  const c = CURRENCIES[currency] ?? CURRENCIES.USD!;
  const value = convertFromUsd(amountUsd, currency);
  return `${c.symbol}${value.toFixed(c.decimals)}`;
}
