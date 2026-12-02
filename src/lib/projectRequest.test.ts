import { describe, it, expect } from "vitest";
import { projectRequestSchema, isSpamSubmission, toProjectRequestRow } from "./projectRequest";

const valid = {
  occasion: "Anniversaire",
  ville_ou_code_postal: "75011",
  date_souhaitee: "",
  nombre_convives: "8",
  budget_indicatif: "",
  allergies: "",
  message: "",
  nom: "Marie Dupont",
  email: "Marie@Exemple.fr",
  telephone: "06 12 34 56 78",
  consentement: true,
  website: "",
};

describe("project request form", () => {
  it("refuses a request without consent", () => {
    expect(projectRequestSchema.safeParse({ ...valid, consentement: false }).success).toBe(false);
  });

  it("refuses texts longer than the stored limits", () => {
    expect(projectRequestSchema.safeParse({ ...valid, message: "a".repeat(2001) }).success).toBe(false);
  });

  it("keeps optional date and budget empty instead of inventing values", () => {
    const parsed = projectRequestSchema.parse(valid);
    const row = toProjectRequestRow(parsed);
    expect(row.date_souhaitee).toBeNull();
    expect(row.budget_indicatif).toBeNull();
    expect(row.nombre_convives).toBe(8);
    expect(row).not.toHaveProperty("statut");
    expect(row).not.toHaveProperty("notes_admin");
  });

  it("flags submissions that filled the hidden honeypot field", () => {
    expect(isSpamSubmission({ website: "http://spam" })).toBe(true);
    expect(isSpamSubmission({ website: "" })).toBe(false);
  });
});
