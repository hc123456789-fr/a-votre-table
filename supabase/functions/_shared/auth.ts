import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import type { StripeEnv } from "./stripe.ts";

export function serviceClient() {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );
}

export async function getUser(req: Request) {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return null;
  const client = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false } },
  );
  const { data, error } = await client.auth.getUser();
  if (error) return null;
  return data.user;
}

export function resolveStripeEnv(): StripeEnv {
  return Deno.env.get("STRIPE_LIVE_API_KEY") ? "live" : "sandbox";
}

// Environment chosen by the caller (derived client-side from the publishable token prefix).
// Falls back to server detection only when the caller sent nothing valid.
export function envFromBody(body: any): StripeEnv {
  if (body?.environment === 'sandbox' || body?.environment === 'live') return body.environment;
  return resolveStripeEnv();
}

export async function notify(
  db: ReturnType<typeof serviceClient>,
  userId: string,
  type: string,
  title: string,
  content: string,
  link: string,
) {
  const { error } = await db.from('notifications').insert({ user_id: userId, type, title, content, link });
  if (error) console.error('notification insert failed', error.message);
}
