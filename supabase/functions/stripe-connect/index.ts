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
    const action = body?.action;
    const returnUrl = typeof body?.returnUrl === 'string' ? body.returnUrl : null;
    if (!['status', 'onboard', 'dashboard'].includes(action)) {
      return json({ error: 'Invalid action' }, 400);
    }

    const db = serviceClient();
    const { data: roleRow } = await db
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'chef')
      .maybeSingle();
    if (!roleRow) return json({ error: 'Réservé aux chefs' }, 403);

    const { data: chef } = await db
      .from('chef_profiles')
      .select('id, user_id, stripe_account_id')
      .eq('user_id', user.id)
      .maybeSingle();
    if (!chef) return json({ error: 'Profil chef introuvable' }, 404);

    const stripe = createStripeClient(envFromBody(body));
    let accountId: string | null = chef.stripe_account_id ?? null;

    if (action === 'status') {
      if (!accountId) return json({ connected: false });
      const account = await stripe.accounts.retrieve(accountId);
      return json({
        connected: true,
        accountId,
        detailsSubmitted: account.details_submitted,
        chargesEnabled: account.charges_enabled,
        payoutsEnabled: account.payouts_enabled,
        requirements: account.requirements?.currently_due ?? [],
      });
    }

    if (action === 'dashboard') {
      if (!accountId) return json({ error: 'Compte Stripe non connecté' }, 409);
      const link = await stripe.accounts.createLoginLink(accountId);
      return json({ url: link.url });
    }

    // onboard
    if (!accountId) {
      const account = await stripe.accounts.create({
        type: 'express',
        country: 'FR',
        email: user.email ?? undefined,
        business_type: 'individual',
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        metadata: { chef_user_id: user.id },
      });
      accountId = account.id;
      await db.from('chef_profiles').update({ stripe_account_id: accountId }).eq('id', chef.id);
    }

    const base = returnUrl || 'https://a-votre-table.lovable.app/dashboard/chef';
    const link = await stripe.accountLinks.create({
      account: accountId,
      type: 'account_onboarding',
      refresh_url: base,
      return_url: base,
    });
    return json({ url: link.url, accountId });
  } catch (e) {
    console.error('stripe-connect error', e);
    return json({ error: (e as Error).message }, 500);
  }
});
