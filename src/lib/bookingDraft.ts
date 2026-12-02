/**
 * Booking draft kept in sessionStorage so a visitor can fill the booking
 * form before having an account. Only form fields listed here are stored:
 * card data never passes through this module (payment is Stripe's embedded page).
 */
export type BookingFormData = {
  date: string;
  time: string;
  guestCount: number;
  occasion: string;
  menuId: string;
  dietaryRequirements: string;
  budgetPerPerson: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  notes: string;
};

export type BookingDraft = { step: number; formData: BookingFormData };

export const EMPTY_BOOKING_FORM: BookingFormData = {
  date: "",
  time: "",
  guestCount: 4,
  occasion: "",
  menuId: "",
  dietaryRequirements: "",
  budgetPerPerson: 60,
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  street: "",
  city: "",
  postalCode: "",
  notes: "",
};

/** Last step a draft may restore: the recap. Payment (5) needs a created booking. */
export const MAX_DRAFT_STEP = 4;

const draftKey = (chefId: string) => `booking_draft:${chefId}`;

const TEXT_FIELDS = [
  "date", "time", "occasion", "menuId", "dietaryRequirements", "firstName", "lastName",
  "email", "phone", "street", "city", "postalCode", "notes",
] as const;

/** Keep only known fields with the expected types; drop anything else. */
export const sanitizeBookingDraft = (raw: unknown): BookingDraft | null => {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as { step?: unknown; formData?: Record<string, unknown> };
  if (!r.formData || typeof r.formData !== "object") return null;
  const formData: BookingFormData = { ...EMPTY_BOOKING_FORM };
  for (const key of TEXT_FIELDS) {
    const v = r.formData[key];
    if (typeof v === "string") formData[key] = v.slice(0, 2000);
  }
  for (const key of ["guestCount", "budgetPerPerson"] as const) {
    const v = r.formData[key];
    if (typeof v === "number" && Number.isFinite(v)) formData[key] = v;
  }
  const stepNum = typeof r.step === "number" ? Math.floor(r.step) : 1;
  const step = Math.min(Math.max(stepNum, 1), MAX_DRAFT_STEP);
  return { step, formData };
};

export const loadBookingDraft = (chefId: string): BookingDraft | null => {
  try {
    const raw = sessionStorage.getItem(draftKey(chefId));
    return raw ? sanitizeBookingDraft(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
};

export const saveBookingDraft = (chefId: string, draft: BookingDraft) => {
  const clean = sanitizeBookingDraft(draft);
  if (!clean) return;
  try {
    sessionStorage.setItem(draftKey(chefId), JSON.stringify(clean));
  } catch {
    /* storage full or unavailable: the form keeps working in memory */
  }
};

export const clearBookingDraft = (chefId: string) => {
  try {
    sessionStorage.removeItem(draftKey(chefId));
  } catch {
    /* ignore */
  }
};
