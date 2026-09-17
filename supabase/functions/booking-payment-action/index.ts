import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createStripeClient } from "../_shared/stripe.ts";
import { getUser, serviceClient, resolveStripeEnv } from "../_shared/auth.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const user = await getUser(req);
    if (!user) return json({ error: 'Unauthorized' }, 401);

    const body = await req.json().catch(() => ({}));
    const bookingId = typeof body?.bookingId === 'string' ? body.bookingId : null;
    const action = body?.action;
    const reason = typeof body?.reason === 'string' ? body.reason.slice(0, 500) : null;
    if (!bookingId || !['accept', 'decline', 'cancel'].includes(action)) {
      return json({ error: 'bookingId and a valid action are required' }, 400);
    }

    const db = serviceClient();
    const { data: booking } = await db
      .from('bookings')
      .select('id, client_id, chef_id, status, amount, commission, chef_payout, stripe_payment_intent_id, payment_captured_at, payment_refunded_at')
      .eq('id', bookingId)
      .maybeSingle();

    if (!booking) return json({ error: 'Booking not found' }, 404);

    const isChef = booking.chef_id === user.id;
    const isClient = booking.client_id === user.id;
    if (action === 'accept' || action === 'decline') {
      if (!isChef) return json({ error: 'Forbidden' }, 403);
      if (booking.status !== 'pending') return json({ error: 'Booking already processed' }, 409);
    } else if (!isChef && !isClient) {
      return json({ error: 'Forbidden' }, 403);
    }

    const stripe = createStripeClient(resolveStripeEnv());
    const pi = booking.stripe_payment_intent_id;
    const now = new Date().toISOString();

    if (action === 'accept') {
      if (!pi) return json({ error: 'Aucun paiement autorisé pour cette réservation' }, 409);
      const intent = await stripe.paymentIntents.retrieve(pi);
      if (intent.status === 'requires_capture') {
        await stripe.paymentIntents.capture(pi);
      } else if (intent.status !== 'succeeded') {
        return json({ error: `Paiement non capturable (${intent.status})` }, 409);
      }
      await db.from('bookings').update({ status: 'paid', payment_captured_at: now }).eq('id', booking.id);
      await db.from('transactions').update({ status: 'completed' }).eq('stripe_payment_id', pi);
      return json({ ok: true, status: 'paid' });
    }

    // decline or cancel: release or refund the funds
    let refunded = false;
    if (pi) {
      const intent = await stripe.paymentIntents.retrieve(pi);
      if (intent.status === 'requires_capture') {
        await stripe.paymentIntents.cancel(pi);
      } else if (intent.status === 'succeeded') {
        await stripe.refunds.create({ payment_intent: pi });
        refunded = true;
      }
      await db.from('transactions').update({ status: refunded ? 'refunded' : 'failed' }).eq('stripe_payment_id', pi);
    }

    const status = action === 'decline' ? 'declined' : (refunded ? 'refunded' : 'cancelled');
    await db.from('bookings').update({
      status,
      ...(action === 'cancel' ? { cancelled_by: user.id, cancel_reason: reason } : {}),
      ...(refunded ? { payment_refunded_at: now } : {}),
    }).eq('id', booking.id);

    return json({ ok: true, status, refunded });
  } catch (e) {
    console.error('booking-payment-action error', e);
    return json({ error: (e as Error).message }, 500);
  }
});
