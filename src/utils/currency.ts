/**
 * Currency utilities
 * - DemoWebShop uses $ by default but we parse defensively.
 */
export function parseCurrencyToNumber(value: string): number {
  // Examples: "$1,234.56", "1,234.56", "€ 12.00"
  const cleaned = value
    .replace(/\s/g, "")
    .replace(/[^0-9.,-]/g, "");

  // If both comma and dot exist, assume comma is thousand separator
  if (cleaned.includes(",") && cleaned.includes(".")) {
    return Number(cleaned.replace(/,/g, ""));
  }

  // If only comma exists, assume comma is decimal separator (rare for this site, but safe)
  if (cleaned.includes(",") && !cleaned.includes(".")) {
    return Number(cleaned.replace(/,/g, "."));
  }

  return Number(cleaned);
}

export function toFixed2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
