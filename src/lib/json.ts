import type { Decimal } from "@prisma/client/runtime/library";

export function decimalToString(d: Decimal | null | undefined): string | null {
  if (d == null) return null;
  return d.toString();
}

export function decimalToNumber(d: Decimal | null | undefined): number | null {
  if (d == null) return null;
  return Number(d.toString());
}
