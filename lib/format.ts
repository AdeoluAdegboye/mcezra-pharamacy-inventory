const currencyFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  currencyDisplay: "symbol",
  minimumFractionDigits: 2,
});

export function formatCurrency(value: number | string | { toString(): string }): string {
  return currencyFormatter.format(Number(value));
}
