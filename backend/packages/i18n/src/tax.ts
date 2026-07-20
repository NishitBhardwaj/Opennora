export interface TaxRule {
  country: string; // ISO 3166-1 alpha-2
  rate: number; // 0..1
  name: string;
  region?: string; // optional sub-national region
}

// Country-specific VAT / sales tax (stub values; replace with live tax service).
export const TAX_RULES: TaxRule[] = [
  { country: "US", rate: 0.0725, name: "Sales Tax" },
  { country: "ES", rate: 0.21, name: "IVA" },
  { country: "FR", rate: 0.2, name: "TVA" },
  { country: "DE", rate: 0.19, name: "MwSt" },
  { country: "SA", rate: 0.15, name: "VAT" },
  { country: "CN", rate: 0.13, name: "VAT" },
  { country: "JP", rate: 0.1, name: "Consumption Tax" },
  { country: "IN", rate: 0.18, name: "GST" },
];

export function getTaxRate(country: string, region?: string): TaxRule {
  return (
    TAX_RULES.find((t) => t.country === country && (region ? t.region === region : true)) ??
    TAX_RULES[0]!
  );
}

export function applyTax(amount: number, country: string, region?: string) {
  const rule = getTaxRate(country, region);
  const tax = amount * rule.rate;
  return { tax, total: amount + tax, rule };
}
