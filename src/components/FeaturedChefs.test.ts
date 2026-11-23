import { describe, it, expect } from "vitest";
import { isPresentableChef } from "./FeaturedChefs";

const base = { user_id: "u", location: "Paris", tagline: "Bistronomie", specialty: null, price_from: 60, full_name: "Marie Laurent", avatar_url: "https://x/y.jpg" };

describe("homepage chefs only show complete real profiles", () => {
  it("accepts a complete profile", () => expect(isPresentableChef(base)).toBe(true));
  it("rejects the placeholder name 'Chef'", () => expect(isPresentableChef({ ...base, full_name: "Chef" })).toBe(false));
  it("rejects a profile without photo", () => expect(isPresentableChef({ ...base, avatar_url: null })).toBe(false));
  it("rejects a profile without city", () => expect(isPresentableChef({ ...base, location: "" })).toBe(false));
});
