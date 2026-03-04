import { supabase } from "@/integrations/supabase/client";

// Helper to access tables not yet in generated types
export const db = supabase as any;
