import { describe, it, expect } from "vitest";
import { isVisibleToChef, needsClientPayment } from "./stripe";

describe("booking payment visibility", () => {
  it("hides unpaid pending requests from the chef", () => {
    expect(isVisibleToChef({ status: "pending", payment_authorized_at: null })).toBe(false);
  });
  it("shows pending requests once the card hold exists", () => {
    expect(isVisibleToChef({ status: "pending", payment_authorized_at: "2026-10-14T10:00:00Z" })).toBe(true);
  });
  it("asks the client to finish paying only for unpaid pending requests", () => {
    expect(needsClientPayment({ status: "pending", payment_authorized_at: null })).toBe(true);
    expect(needsClientPayment({ status: "paid", payment_authorized_at: null })).toBe(false);
  });
});
