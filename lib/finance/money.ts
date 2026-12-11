import Decimal from 'decimal.js';

Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

export const CURRENCY_PRECISION: Record<string, number> = {
  UZS: 0,
  USD: 2,
  EUR: 2,
  RUB: 2,
  GBP: 2,
  KZT: 2,
};

export function toDecimal(value: string | number | Decimal): Decimal {
  return new Decimal(value);
}

export function addMoney(a: string, b: string): string {
  return toDecimal(a).plus(b).toFixed();
}

export function subMoney(a: string, b: string): string {
  return toDecimal(a).minus(b).toFixed();
}

export function mulMoney(a: string, b: string): string {
  return toDecimal(a).times(b).toFixed();
}

export function divMoney(a: string, b: string): string {
  if (toDecimal(b).isZero()) throw new Error('Division by zero');
  return toDecimal(a).dividedBy(b).toFixed();
}

export function cmpMoney(a: string, b: string): number {
  return toDecimal(a).comparedTo(b);
}

export function isZero(a: string): boolean {
  return toDecimal(a).isZero();
}

export function isNegative(a: string): boolean {
  return toDecimal(a).isNegative();
}

export function isPositive(a: string): boolean {
  return toDecimal(a).isPositive();
}

export function absMoney(a: string): string {
  return toDecimal(a).abs().toFixed();
}

export function roundMoney(amount: string, currency: string): string {
  const precision = CURRENCY_PRECISION[currency] ?? 2;
  return toDecimal(amount)
    .toDecimalPlaces(precision, Decimal.ROUND_HALF_UP)
    .toFixed();
}

export function formatMoney(
  amount: string,
  currency: string,
  locale: string = 'uz'
): string {
  const precision = CURRENCY_PRECISION[currency] ?? 2;
  const rounded = toDecimal(amount).toDecimalPlaces(precision, Decimal.ROUND_HALF_UP);
  const num = rounded.toNumber();
  const localeMap: Record<string, string> = {
    uz: 'uz-UZ',
    ru: 'ru-RU',
    en: 'en-US',
  };
  try {
    return new Intl.NumberFormat(localeMap[locale] ?? 'en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    }).format(num);
  } catch {
    return `${rounded.toFixed(precision)} ${currency}`;
  }
}

export function formatMoneyPlain(
  amount: string,
  currency: string,
  locale: string = 'uz'
): string {
  const precision = CURRENCY_PRECISION[currency] ?? 2;
  const rounded = toDecimal(amount).toDecimalPlaces(precision, Decimal.ROUND_HALF_UP);
  const num = rounded.toNumber();
  const localeMap: Record<string, string> = {
    uz: 'uz-UZ',
    ru: 'ru-RU',
    en: 'en-US',
  };
  try {
    return new Intl.NumberFormat(localeMap[locale] ?? 'en-US', {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    }).format(num);
  } catch {
    return rounded.toFixed(precision);
  }
}

/** Safe percentage: returns null if denominator is zero */
export function safePercent(numerator: string, denominator: string): number | null {
  const d = toDecimal(denominator);
  if (d.isZero()) return null;
  return toDecimal(numerator).dividedBy(d).times(100).toNumber();
}
