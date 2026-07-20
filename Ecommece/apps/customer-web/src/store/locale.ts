"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { LOCALES, CURRENCIES, DEFAULT_LOCALE } from "@openora/i18n";

interface LocaleState {
  locale: string;
  currency: string;
  country: string;
  setLocale: (code: string) => void;
  setCurrency: (code: string) => void;
  setCountry: (code: string) => void;
  availableLocales: typeof LOCALES;
  availableCurrencies: typeof CURRENCIES;
}

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      locale: DEFAULT_LOCALE,
      currency: "USD",
      country: "US",
      availableLocales: LOCALES,
      availableCurrencies: CURRENCIES,
      setLocale: (code) => set({ locale: code }),
      setCurrency: (code) => set({ currency: code }),
      setCountry: (code) => set({ country: code }),
    }),
    { name: "openora.locale" },
  ),
);
