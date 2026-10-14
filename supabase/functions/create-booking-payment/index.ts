import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createStripeClient } from "../_shared/stripe.ts";
import { getUser, serviceClient, envFromBody, notify } from "../_shared/auth.ts";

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
    const returnUrl = typeof body?.returnUrl === 'string' ? body.returnUrl : null;
    if (!bookingId || !returnUrl) return json({ error: 'bookingId and returnUrl are required' }, 400);

    const db = serviceClient();
    const { data: booking, error } = await db
      .from('bookings')
      .select('id, client_id, chef_id, status, amount, commission, chef_payout, guests, event_date, menu_id, stripe_payment_intent_id, payment_captured_at')
      .eq('id', bookingId)
      .maybeSingle();

    if (error || !booking) return json({ error: 'Booking not found' }, 404);
    if (booking.client_id !== user.id) return json({ error: 'Forbidden' }, 403);
    if (booking.status !== 'pending') return json({ error: 'Booking is not awaiting payment' }, 409);
    if (booking.payment_captured_at) return json({ error: 'Booking already paid' }, 409);
    if (!booking.amount || Number(booking.amount) <= 0) return json({ error: 'Booking amount not computed' }, 409);

    const stripe = createStripeClient(envFromBody(body));
    const amountCents = Math.round(Number(booking.amount) * 100);
    const feeCents = Math.round(amountCents * 0.15);

    // Stripe Connect: the chef must have an onboarded Express account to receive the payout.
    const { data: chef } = await db
      .from('chef_profiles')
      .select('stripe_account_id')
      .eq('user_id', booking.chef_id)
      .maybeSingle();

    const chefAccountId = chef?.stripe_account_id ?? null;
    if (!chefAccountId) {
      return json({ error: "Ce chef n'a pas encore finalisé son compte de paiement." }, 409);
    }
    const account = await stripe.accounts.retrieve(chefAccountId);
    if (!account.charges_enabled || !account.payouts_enabled) {
      return json({ error: "Ce chef doit finaliser la vérification de son compte de paiement." }, 409);
    }


    // Release any previous uncaptured authorization for this booking.
    if (booking.stripe_payment_intent_id) {
      try {
        const previous = await stripe.paymentIntents.retrieve(booking.stripe_payment_intent_id);
        if (previous.status === 'requires_capture') {
          await stripe.paymentIntents.cancel(booking.stripe_payment_intent_id);
        }
      } catch (_) { /* ignore stale intents */ }
    }

    let menuTitle = 'Prestation chef à domicile';
    if (booking.menu_id) {
      const { data: menu } = await db.from('menus').select('title').eq('id', booking.menu_id).maybeSingle();
      if (menu?.title) menuTitle = menu.title;
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      ui_mode: 'embedded_page',
      return_url: returnUrl,
      line_items: [{
        quantity: 1,
        price_data: {
          currency: 'eur',
          unit_amount: amountCents,
          product_data: {
            name: menuTitle,
            description: `${booking.guests} convives — ${booking.event_date}`,
          },
        },
      }],
      payment_intent_data: {
        capture_method: 'manual',
        application_fee_amount: feeCents,
        transfer_data: { destination: chefAccountId },
        metadata: {
          booking_id: booking.id,
          client_id: booking.client_id,
          chef_id: booking.chef_id,
          commission: String(booking.commission ?? ''),
          chef_payout: String(booking.chef_payout ?? ''),
        },
      },

      metadata: {
        booking_id: booking.id,
        client_id: booking.client_id,
        chef_id: booking.chef_id,
      },
    });

    await db.from('bookings').update({ stripe_session_id: session.id }).eq('id', booking.id);

    return json({ clientSecret: session.client_secret, sessionId: session.id });
  } catch (e) {
    console.error('create-booking-payment error', e);
    return json({ error: (e as Error).message }, 500);
  }
});
