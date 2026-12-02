import { describe, it, expect, beforeEach } from "vitest";
import { sanitizeBookingDraft, saveBookingDraft, loadBookingDraft, clearBookingDraft, EMPTY_BOOKING_FORM } from "./bookingDraft";

describe("booking draft", () => {
  beforeEach(() => sessionStorage.clear());

  it("never stores fields outside the booking form, such as card data", () => {
    saveBookingDraft("chef-1", {
      step: 4,
      formData: { ...EMPTY_BOOKING_FORM, email: "a@b.fr", cardNumber: "4242424242424242" } as never,
    });
    const raw = sessionStorage.getItem("booking_draft:chef-1")!;
    expect(raw).not.toContain("4242");
    expect(raw).not.toContain("cardNumber");
    expect(loadBookingDraft("chef-1")?.formData.email).toBe("a@b.fr");
  });

  it("restores at most the recap step, never the payment step", () => {
    expect(sanitizeBookingDraft({ step: 5, formData: {} })?.step).toBe(4);
    expect(sanitizeBookingDraft({ step: 0, formData: {} })?.step).toBe(1);
  });

  it("is removed once cleared", () => {
    saveBookingDraft("chef-1", { step: 2, formData: EMPTY_BOOKING_FORM });
    clearBookingDraft("chef-1");
    expect(loadBookingDraft("chef-1")).toBeNull();
  });
});
