import { supabase } from "@/integrations/supabase/client";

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

export type PublicChefIdentity = { user_id: string; full_name: string; avatar_url: string };

/**
 * Public-safe chef identity (name + photo) for presentable chefs only.
 * Reads the `get_public_chef_identities` database function instead of `profiles`,
 * which visitors cannot read. Never returns phone, e-mail or any private field.
 */
export const fetchPublicChefIdentities = async (
  userIds?: string[],
): Promise<Map<string, PublicChefIdentity>> => {
  const { data } = await supabase.rpc("get_public_chef_identities", userIds ? { _user_ids: userIds } : {});
  return new Map((data || []).map((p) => [p.user_id, p]));
};

/** Only the presentation text of an already presentable chef is public. */
export const fetchPublicChefBio = async (userId: string): Promise<string | null> => {
  const { data, error } = await supabase.rpc("get_public_chef_bio", { _user_id: userId });
  if (error) throw error;
  return data?.[0]?.bio ?? null;
};

/** Lowest positive `price_from` among chefs, or null when none has a price. */
export const lowestPriceFrom = (chefs: { price_from?: number | string | null }[]): number | null => {
  const prices = chefs.map((c) => Number(c.price_from)).filter((p) => Number.isFinite(p) && p > 0);
  return prices.length ? Math.min(...prices) : null;
};
