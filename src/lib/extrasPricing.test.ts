import { describe, expect, it } from "vitest";
import { extrasPricing } from "./extrasPricing";

describe("extrasPricing", () => {
  it("charges 39 € per extra", () => expect(extrasPricing(3).unite).toBe(117));
  it("makes the subscription cheaper from 3 extras a month", () => {
    expect(extrasPricing(2).abonnement).toBeGreaterThan(extrasPricing(2).unite);
    expect(extrasPricing(3).abonnement).toBeLessThan(extrasPricing(3).unite);
  });
});
