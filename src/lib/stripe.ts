type StripeEnv = "sandbox" | "live";

const clientToken = import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN as string | undefined;

// Derived from the publishable token prefix; never silently defaults to live.
export function getStripeEnvironment(): StripeEnv {
  if (clientToken?.startsWith("pk_test_")) return "sandbox";
  if (clientToken?.startsWith("pk_live_")) return "live";
  throw new Error("Le paiement n'est pas encore activé sur ce site.");
}

export function safeStripeEnvironment(): StripeEnv | undefined {
  try { return getStripeEnvironment(); } catch { return undefined; }
}

// A chef only sees a request once the client's card hold is confirmed.
export function isVisibleToChef(b: { status: string; payment_authorized_at?: string | null }) {
  return b.status !== "pending" || Boolean(b.payment_authorized_at);
}

export function needsClientPayment(b: { status: string; payment_authorized_at?: string | null }) {
  return b.status === "pending" && !b.payment_authorized_at;
}
