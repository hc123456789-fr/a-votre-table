import { describe, expect, it } from "vitest";
import { isNoIndexPath, PUBLIC_STATIC_PATHS } from "./site";

describe("isNoIndexPath", () => {
  it.each(["/auth/login", "/auth/forgot-password", "/reset-password", "/admin"])(
    "hides %s from search engines",
    (path) => expect(isNoIndexPath(path)).toBe(true),
  );
  it.each(["/", "/entreprises", "/extras", "/devenir-extra", "/devenir-chef", "/comment-ca-marche", "/a-propos", "/faq", "/contact"])(
    "keeps %s indexable",
    (path) => expect(isNoIndexPath(path)).toBe(false),
  );
});

describe("sitemap pages", () => {
  it("never lists a hidden page", () => {
    expect(PUBLIC_STATIC_PATHS.filter((e) => isNoIndexPath(e.path))).toEqual([]);
  });
});
