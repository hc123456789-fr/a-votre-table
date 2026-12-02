import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { fetchPublicChefIdentities, isPresentableChef } from "@/lib/chefPresentation";

export type PresentableChef = {
  user_id: string;
  location: string | null;
  tagline: string | null;
  specialty: string | null;
  price_from: number | null;
  full_name: string | null;
  avatar_url: string | null;
};

/** Public chefs shown on the homepage (featured cards + price hint). */
export const usePresentableChefs = () =>
  useQuery({
    queryKey: ["presentable-chefs"],
    queryFn: async (): Promise<PresentableChef[]> => {
      const { data, error } = await (supabase as any)
        .from("chef_profiles")
        .select("user_id, location, tagline, specialty, price_from")
        .limit(30);
      if (error) throw error;
      const list = (data || []) as Omit<PresentableChef, "full_name" | "avatar_url">[];
      if (!list.length) return [];
      const ids = await fetchPublicChefIdentities(list.map((c) => c.user_id));
      return list
        .map((c) => ({ ...c, full_name: ids.get(c.user_id)?.full_name ?? null, avatar_url: ids.get(c.user_id)?.avatar_url ?? null }))
        .filter(isPresentableChef);
    },
    staleTime: 5 * 60 * 1000,
  });
