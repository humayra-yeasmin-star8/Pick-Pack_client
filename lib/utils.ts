export { cn } from "cn"
export function formatBdt(amount: number): string {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(amount);
}
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-BD").format(value);
}