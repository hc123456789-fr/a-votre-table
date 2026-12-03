import { describe, expect, it } from "vitest";
import { chefPageTitle, isNoIndexPath, PUBLIC_STATIC_PATHS } from "./site";

describe("chefPageTitle", () => {
  it("uses the first name and the city", () => {
    expect(chefPageTitle("Camille Durand", "Paris")).toBe("Camille, chef à domicile à Paris — À Votre Table");
  });
  it("drops the city when the chef has none", () => {
    expect(chefPageTitle("Camille Durand", "")).toBe("Camille, chef à domicile — À Votre Table");
  });
});

describe("isNoIndexPath", () => {
  it.each(["/auth/login", "/auth/signup", "/reset-password", "/dashboard/chef", "/admin", "/booking/abc", "/extras-jobs/post"])(
    "hides %s from search engines",
    (path) => expect(isNoIndexPath(path)).toBe(true),
  );
  it.each(["/", "/chefs", "/chefs/abc", "/extras-jobs", "/comment-ca-marche", "/a-propos", "/faq", "/contact", "/projet-sur-mesure"])(
    "keeps %s indexable",
    (path) => expect(isNoIndexPath(path)).toBe(false),
  );
});

describe("sitemap pages", () => {
  it("never lists a hidden page", () => {
    expect(PUBLIC_STATIC_PATHS.filter((e) => isNoIndexPath(e.path))).toEqual([]);
  });
});
