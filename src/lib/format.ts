import { kgFactor } from "./constants";

const vnd = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });
const dateFmt = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });

export function formatNumber(value: number): string {
  return vnd.format(value);
}

export function formatVnd(amount: number): string {
  return `${vnd.format(amount)} đ`;
}

export function formatPrice(price: number | null | undefined, unit: string): string {
  if (price == null) return "Thương lượng";
  return `${vnd.format(price)} đ/${unit}`;
}

export function formatQuantity(quantity: number, unit: string): string {
  return `${decimal.format(quantity)} ${unit}`;
}

export function formatDate(date: Date | string): string {
  return dateFmt.format(new Date(date));
}

export function pricePerKg(price: number | null, unit: string): number | null {
  const factor = kgFactor(unit);
  if (price == null || factor == null) return null;
  return Math.round(price / factor);
}

export function quantityInTons(quantity: number, unit: string): number | null {
  const factor = kgFactor(unit);
  if (factor == null) return null;
  return quantity / factor;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
