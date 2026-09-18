import { createStripeClient } from "../_shared/stripe.ts";
import { resolveStripeEnv } from "../_shared/auth.ts";

Deno.serve(async () => {
  try {
    const stripe = createStripeClient(resolveStripeEnv());
    const accounts = await stripe.accounts.list({ limit: 1 });
    return new Response(JSON.stringify({ ok: true, count: accounts.data.length }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: (e as Error).message }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
