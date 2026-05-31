export const CURRENCY_CODE = "USD";
export const CURRENCY_SYMBOL = "$";

/** Format a numeric amount with the platform currency symbol. */
export function formatCurrency(amount, { decimals = null } = {}) {
  const n = Number(amount);
  if (Number.isNaN(n)) return `${CURRENCY_SYMBOL}0`;

  if (decimals === 0 || (decimals === null && Number.isInteger(n))) {
    return `${CURRENCY_SYMBOL}${n}`;
  }

  const d = decimals ?? 2;
  return `${CURRENCY_SYMBOL}${n.toFixed(d)}`;
}

/** @deprecated Use formatCurrency — kept for existing imports. */
export function formatMadAmount(amount) {
  if (amount === 0) return "0";
  return Number.isInteger(Number(amount))
    ? String(amount)
    : Number(amount).toFixed(2);
}
