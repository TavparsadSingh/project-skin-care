import type { Money, Paise } from "./types";

const MINOR_UNITS_PER_RUPEE = 100;

const rupeeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Rejects fractional minor units, which would otherwise display as drift. */
export function paise(value: number): Paise {
  if (!Number.isInteger(value)) {
    throw new RangeError(`Paise must be an integer, received ${value}`);
  }
  return value as Paise;
}

export function money(amountInPaise: number): Money {
  return { amount: paise(amountInPaise), currency: "INR" };
}

/** The only place INR is formatted for display. */
export function formatINR(value: Money): string {
  return rupeeFormatter.format(value.amount / MINOR_UNITS_PER_RUPEE);
}
