"use client";

import { useLocaleStore } from "@/store/locale";

export function LocaleSwitcher() {
  const { locale, currency, country, setLocale, setCurrency, setCountry, availableLocales, availableCurrencies } =
    useLocaleStore();

  return (
    <div className="flex items-center gap-2 text-sm">
      <select
        aria-label="Language"
        value={locale}
        onChange={(e) => setLocale(e.target.value)}
        className="rounded-md border border-border bg-background px-2 py-1"
      >
        {availableLocales.map((l) => (
          <option key={l.code} value={l.code}>
            {l.name}
          </option>
        ))}
      </select>
      <select
        aria-label="Currency"
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        className="rounded-md border border-border bg-background px-2 py-1"
      >
        {Object.values(availableCurrencies).map((c) => (
          <option key={c.code} value={c.code}>
            {c.symbol} {c.code}
          </option>
        ))}
      </select>
      <select
        aria-label="Country"
        value={country}
        onChange={(e) => setCountry(e.target.value)}
        className="rounded-md border border-border bg-background px-2 py-1"
      >
        {availableLocales.map((l) => (
          <option key={l.country} value={l.country}>
            {l.country}
          </option>
        ))}
      </select>
    </div>
  );
}
