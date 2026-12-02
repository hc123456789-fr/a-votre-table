import { describe, it, expect } from "vitest";
import { lowestPriceFrom } from "./chefPresentation";

describe("homepage price hint uses the lowest price among presentable chefs", () => {
  it("returns the smallest price", () =>
    expect(lowestPriceFrom([{ price_from: 85 }, { price_from: "60.00" }, { price_from: 120 }])).toBe(60));
  it("ignores chefs without a price", () =>
    expect(lowestPriceFrom([{ price_from: null }, { price_from: 75 }])).toBe(75));
  it("shows nothing when no chef has a price", () =>
    expect(lowestPriceFrom([{ price_from: null }, { price_from: 0 }])).toBeNull());
});
