import { describe, expect, it } from "vitest";
import { formatINR, money, paise } from "./format";

describe("formatINR", () => {
  it("formats paise with Indian digit grouping", () => {
    expect(formatINR(money(123456))).toBe("₹1,234.56");
    expect(formatINR(money(12345678))).toBe("₹1,23,456.78");
  });

  it("always shows two fraction digits", () => {
    expect(formatINR(money(0))).toBe("₹0.00");
    expect(formatINR(money(49900))).toBe("₹499.00");
  });
});

describe("paise", () => {
  it("rejects fractional minor units", () => {
    expect(() => paise(10.5)).toThrow(RangeError);
  });
});
