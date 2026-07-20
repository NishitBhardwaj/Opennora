export interface LocaleDef {
  code: string; // ISO 639-1
  name: string;
  dir: "ltr" | "rtl";
  defaultCurrency: string;
  country: string; // ISO 3166-1 alpha-2
}

export const LOCALES: LocaleDef[] = [
  { code: "en", name: "English", dir: "ltr", defaultCurrency: "USD", country: "US" },
  { code: "es", name: "Español", dir: "ltr", defaultCurrency: "EUR", country: "ES" },
  { code: "fr", name: "Français", dir: "ltr", defaultCurrency: "EUR", country: "FR" },
  { code: "de", name: "Deutsch", dir: "ltr", defaultCurrency: "EUR", country: "DE" },
  { code: "ar", name: "العربية", dir: "rtl", defaultCurrency: "SAR", country: "SA" },
  { code: "zh", name: "中文", dir: "ltr", defaultCurrency: "CNY", country: "CN" },
  { code: "ja", name: "日本語", dir: "ltr", defaultCurrency: "JPY", country: "JP" },
  { code: "hi", name: "हिन्दी", dir: "ltr", defaultCurrency: "INR", country: "IN" },
];

export const DEFAULT_LOCALE = "en";

export function getLocale(code: string): LocaleDef {
  return LOCALES.find((l) => l.code === code) ?? LOCALES[0]!;
}

export const RTL_LOCALES = LOCALES.filter((l) => l.dir === "rtl").map((l) => l.code);
