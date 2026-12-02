import { describe, it, expect, vi, beforeEach } from "vitest";
import { fetchPublicChefBio, lowestPriceFrom } from "./chefPresentation";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));

describe("public chef presentation access", () => {
  beforeEach(() => rpc.mockReset());

  it("reads only the authorized public presentation source", async () => {
    rpc.mockResolvedValue({ data: [{ bio: "Ma cuisine de saison." }], error: null });
    expect(await fetchPublicChefBio("chef-id")).toBe("Ma cuisine de saison.");
    expect(rpc).toHaveBeenCalledExactlyOnceWith("get_public_chef_bio", { _user_id: "chef-id" });
  });

  it("returns no presentation for a chef that is not publicly presentable", async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    expect(await fetchPublicChefBio("private-chef")).toBeNull();
  });

  it("does not invent a presentation when the chef has not filled it in", async () => {
    rpc.mockResolvedValue({ data: [{ bio: null }], error: null });
    expect(await fetchPublicChefBio("chef-id")).toBeNull();
  });
});

describe("homepage price hint uses the lowest price among presentable chefs", () => {
  it("returns the smallest price", () =>
    expect(lowestPriceFrom([{ price_from: 85 }, { price_from: "60.00" }, { price_from: 120 }])).toBe(60));
  it("ignores chefs without a price", () =>
    expect(lowestPriceFrom([{ price_from: null }, { price_from: 75 }])).toBe(75));
  it("shows nothing when no chef has a price", () =>
    expect(lowestPriceFrom([{ price_from: null }, { price_from: 0 }])).toBeNull());
});
