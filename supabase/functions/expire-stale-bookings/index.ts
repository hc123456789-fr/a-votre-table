import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createStripeClient, type StripeEnv } from "../_shared/stripe.ts";
import { serviceClient, resolveStripeEnv, notify } from "../_shared/auth.ts";

// Runs on a schedule. Cancels paid-but-unanswered requests 6 days after the card hold,
// before Stripe's 7-day authorization expiry. Idempotent: only touches stale pending bookings.
const EXPIRY_DAYS = 6;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const json = (b: unknown, status = 200) =>
    new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  try {
    const db = serviceClient();
    const cutoff = new Date(Date.now() - EXPIRY_DAYS * 864e5).toISOString();
    const { data: stale, error } = await db.from('bookings')
      .select('id, client_id, chef_id, stripe_payment_intent_id')
      .eq('status', 'pending')
      .not('payment_authorized_at', 'is', null)
      .lt('payment_authorized_at', cutoff)
      .limit(50);
    if (error) throw error;

    const envs: StripeEnv[] = resolveStripeEnv() === 'live' ? ['live', 'sandbox'] : ['sandbox'];
    let expired = 0;

    for (const b of stale ?? []) {
      const pi = b.stripe_payment_intent_id;
      let released = !pi;
      for (const env of envs) {
        if (released) break;
        try {
          const stripe = createStripeClient(env);
          const intent = await stripe.paymentIntents.retrieve(pi!);
          if (intent.status === 'requires_capture') await stripe.paymentIntents.cancel(pi!);
          released = true;
        } catch (_) { /* try next environment */ }
      }
      if (!released) continue;

      await db.from('bookings').update({
        status: 'cancelled',
        cancel_reason: "Demande expirée : le chef n'a pas répondu sous 6 jours",
      }).eq('id', b.id).eq('status', 'pending');
      if (pi) await db.from('transactions').update({ status: 'failed' }).eq('stripe_payment_id', pi);
      await notify(db, b.client_id, 'booking_cancelled', 'Demande expirée',
        "Le chef n'a pas répondu sous 6 jours. L'empreinte bancaire a été libérée.", '/dashboard/client');
      await notify(db, b.chef_id, 'booking_cancelled', 'Demande expirée',
        "Une demande a expiré faute de réponse sous 6 jours.", '/dashboard/chef');
      expired++;
    }
    return json({ ok: true, expired });
  } catch (e) {
    console.error('expire-stale-bookings error', e);
    return json({ error: (e as Error).message }, 500);
  }
});
