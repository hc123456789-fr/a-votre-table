import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createStripeClient, type StripeEnv } from "../_shared/stripe.ts";
import { serviceClient, notify } from "../_shared/auth.ts";

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const url = new URL(req.url);
  const envParam = url.searchParams.get('env');
  const env: StripeEnv = envParam === 'live' ? 'live' : 'sandbox';
  const secret = env === 'live'
    ? Deno.env.get('PAYMENTS_LIVE_WEBHOOK_SECRET')
    : Deno.env.get('PAYMENTS_SANDBOX_WEBHOOK_SECRET');

  const signature = req.headers.get('stripe-signature');
  const raw = await req.text();
  if (!signature || !secret) return new Response('Missing signature', { status: 400 });

  const stripe = createStripeClient(env);
  let event;
  try {
    event = await stripe.webhooks.constructEventAsync(raw, signature, secret);
  } catch (e) {
    console.error('webhook signature error', (e as Error).message);
    return new Response('Invalid signature', { status: 400 });
  }

  const db = serviceClient();

  try {
    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
      const session = event.data.object as any;
      const bookingId = session.metadata?.booking_id;
      const paymentIntentId = typeof session.payment_intent === 'string'
        ? session.payment_intent
        : session.payment_intent?.id;

      let authorized = false;
      if (paymentIntentId) {
        const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
        authorized = intent.status === 'requires_capture' || intent.status === 'succeeded';
      }

      if (bookingId && paymentIntentId && authorized) {
        const { data: booking } = await db
          .from('bookings')
          .select('id, client_id, chef_id, amount, commission, chef_payout, status')
          .eq('id', bookingId)
          .maybeSingle();

        if (booking) {
          await db.from('bookings').update({
            stripe_payment_intent_id: paymentIntentId,
            payment_authorized_at: new Date().toISOString(),
          }).eq('id', booking.id);

          const { data: existing } = await db
            .from('transactions')
            .select('id')
            .eq('stripe_payment_id', paymentIntentId)
            .maybeSingle();

          if (!existing) {
            await db.from('transactions').insert({
              booking_id: booking.id,
              payer_id: booking.client_id,
              payee_id: booking.chef_id,
              amount: booking.amount,
              commission: booking.commission ?? 0,
              net_amount: booking.chef_payout ?? 0,
              status: 'pending',
              stripe_payment_id: paymentIntentId,
              description: 'Paiement autorisé — capture à l\'acceptation du chef',
            });
          }

          await db.from('notifications').insert({
            user_id: booking.chef_id,
            type: 'new_booking',
            title: 'Nouvelle demande payée',
            content: 'Un client a sécurisé le paiement de sa demande. Acceptez pour encaisser.',
            link: '/dashboard/chef',
          });
        }
      }
    }

    if (event.type === 'payment_intent.canceled' || event.type === 'payment_intent.payment_failed') {
      const pi = event.data.object as any;
      await db.from('transactions').update({ status: 'failed' }).eq('stripe_payment_id', pi.id);
      if (event.type === 'payment_intent.canceled') {
        // Covers Stripe's automatic release of an expired authorization.
        const { data: b } = await db.from('bookings')
          .select('id, client_id, chef_id, status')
          .eq('stripe_payment_intent_id', pi.id).maybeSingle();
        if (b && b.status === 'pending') {
          await db.from('bookings').update({
            status: 'cancelled',
            cancel_reason: "Demande expirée : le chef n'a pas répondu à temps",
          }).eq('id', b.id);
          await notify(db, b.client_id, 'booking_cancelled', 'Demande expirée',
            "Le chef n'a pas répondu à temps. L'empreinte bancaire a été libérée.", '/dashboard/client');
          await notify(db, b.chef_id, 'booking_cancelled', 'Demande expirée',
            "Une demande a expiré faute de réponse.", '/dashboard/chef');
        }
      }
    }

    if (event.type === 'charge.refunded') {
      const charge = event.data.object as any;
      const piId = typeof charge.payment_intent === 'string' ? charge.payment_intent : charge.payment_intent?.id;
      if (piId) {
        await db.from('transactions').update({ status: 'refunded' }).eq('stripe_payment_id', piId);
        await db.from('bookings')
          .update({ status: 'refunded', payment_refunded_at: new Date().toISOString() })
          .eq('stripe_payment_intent_id', piId);
      }
    }
  } catch (e) {
    console.error('webhook handling error', e);
    return new Response('handler error', { status: 500 });
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
