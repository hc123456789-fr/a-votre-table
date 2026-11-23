export type PresentableChefInput = {
  full_name?: string | null;
  avatar_url?: string | null;
  location?: string | null;
  tagline?: string | null;
  specialty?: string | null;
};

/**
 * Shared public-presentation rule (homepage + catalogue): a chef is shown only
 * when their real name and photo are readable and city + description are filled.
 */
export const isPresentableChef = (c: PresentableChefInput) =>
  !!c.full_name?.trim() &&
  c.full_name.trim().toLowerCase() !== "chef" &&
  !!c.avatar_url &&
  !!c.location?.trim() &&
  !!(c.tagline?.trim() || c.specialty?.trim());
