import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createStripeClient } from "../_shared/stripe.ts";
import { getUser, serviceClient, envFromBody, notify } from "../_shared/auth.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const COMMISSION_RATE = 0.15;
const DEPOSIT_RATE = 0.3; // caution retenue si le client annule moins de 24h avant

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
      .select('id, client_id, chef_id, status, amount, commission, chef_payout, event_date, event_time, stripe_payment_intent_id, payment_captured_at, payment_refunded_at')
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

    const stripe = createStripeClient(envFromBody(body));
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
      await notify(db, booking.client_id, 'booking_accepted', 'Réservation confirmée',
        'Le chef a accepté votre demande. Votre paiement a été débité.', '/dashboard/client');
      return json({ ok: true, status: 'paid' });
    }

    // Annulation client tardive (< 24h avant la prestation) : la caution reste acquise.
    const eventAt = new Date(`${booking.event_date}T${booking.event_time ?? '12:00:00'}`);
    const hoursUntilEvent = (eventAt.getTime() - Date.now()) / 36e5;
    const lateClientCancel = action === 'cancel' && isClient && hoursUntilEvent < 24;

    const amountCents = Math.round(Number(booking.amount ?? 0) * 100);
    const depositCents = Math.round(amountCents * DEPOSIT_RATE);

    let refunded = false;
    let depositKept = 0;

    if (pi) {
      const intent = await stripe.paymentIntents.retrieve(pi);

      if (lateClientCancel && depositCents > 0) {
        if (intent.status === 'requires_capture') {
          // On ne capture que la caution, le reste de l'autorisation est libéré.
          await stripe.paymentIntents.capture(pi, {
            amount_to_capture: depositCents,
            application_fee_amount: Math.round(depositCents * COMMISSION_RATE),
          });
          depositKept = depositCents;
        } else if (intent.status === 'succeeded') {
          const refundCents = Math.max(0, amountCents - depositCents);
          if (refundCents > 0) {
            await stripe.refunds.create({
              payment_intent: pi,
              amount: refundCents,
              refund_application_fee: true,
            });
          }
          depositKept = depositCents;
          refunded = refundCents > 0;
        }
        await db.from('transactions').update({
          status: 'completed',
          description: 'Annulation tardive — caution conservée',
        }).eq('stripe_payment_id', pi);
      } else {
        if (intent.status === 'requires_capture') {
          await stripe.paymentIntents.cancel(pi);
        } else if (intent.status === 'succeeded') {
          await stripe.refunds.create({ payment_intent: pi, refund_application_fee: true });
          refunded = true;
        }
        await db.from('transactions')
          .update({ status: refunded ? 'refunded' : 'failed' })
          .eq('stripe_payment_id', pi);
      }
    }

    const status = action === 'decline'
      ? 'declined'
      : (refunded && depositKept === 0 ? 'refunded' : 'cancelled');

    await db.from('bookings').update({
      status,
      ...(action === 'cancel'
        ? {
            cancelled_by: user.id,
            cancel_reason: depositKept > 0
              ? `${reason ?? 'Annulation client'} — caution de ${(depositKept / 100).toFixed(2)}€ conservée`
              : reason,
          }
        : {}),
      ...(refunded ? { payment_refunded_at: now } : {}),
    }).eq('id', booking.id);

    if (action === 'decline') {
      await notify(db, booking.client_id, 'booking_declined', 'Demande refusée',
        refunded ? 'Le chef a refusé votre demande. Vous avez été remboursé.' : "Le chef a refusé votre demande. L'empreinte bancaire a été libérée.",
        '/dashboard/client');
    } else {
      const other = isClient ? booking.chef_id : booking.client_id;
      await notify(db, other, 'booking_cancelled', 'Réservation annulée',
        depositKept > 0
          ? `Annulation tardive : une caution de ${(depositKept / 100).toFixed(2)}€ est conservée.`
          : (isClient ? 'Le client a annulé sa réservation.' : 'Le chef a annulé la réservation. Votre paiement a été libéré ou remboursé.'),
        isClient ? '/dashboard/chef' : '/dashboard/client');
      if (isChef && pi) {
        await notify(db, booking.client_id, 'payment_received', 'Remboursement',
          refunded ? 'Votre paiement a été remboursé.' : "L'empreinte bancaire a été libérée.", '/dashboard/client');
      }
    }

    return json({
      ok: true,
      status,
      refunded,
      depositKept: depositKept / 100,
    });
  } catch (e) {
    console.error('booking-payment-action error', e);
    return json({ error: (e as Error).message }, 500);
  }
});
