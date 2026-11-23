import { useEffect, useRef, useState } from "react";
import { loadStripe, type StripeEmbeddedCheckout } from "@stripe/stripe-js";
import { supabase } from "@/integrations/supabase/client";
import { safeStripeEnvironment } from "@/lib/stripe";
import { Loader2, ShieldCheck } from "lucide-react";

interface BookingPaymentStepProps {
  bookingId: string;
  amount: number;
  returnUrl: string;
}

const publishableKey = import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN as string | undefined;

const BookingPaymentStep = ({ bookingId, amount, returnUrl }: BookingPaymentStepProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let checkout: StripeEmbeddedCheckout | null = null;
    let cancelled = false;

    const init = async () => {
      try {
        if (!publishableKey) throw new Error("Paiement indisponible pour le moment.");

        const { data, error: fnError } = await supabase.functions.invoke("create-booking-payment", {
          body: { bookingId, returnUrl, environment: safeStripeEnvironment() },
        });
        if (fnError) throw fnError;
        if (!data?.clientSecret) throw new Error(data?.error || "Session de paiement introuvable.");

        const stripe = await loadStripe(publishableKey);
        if (!stripe) throw new Error("Paiement indisponible pour le moment.");
        if (cancelled) return;

        checkout = await stripe.createEmbeddedCheckoutPage({ clientSecret: data.clientSecret });
        if (cancelled) { checkout.destroy(); return; }
        if (containerRef.current) checkout.mount(containerRef.current);
        setLoading(false);
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.message || "Le paiement n'a pas pu être initialisé.");
          setLoading(false);
        }
      }
    };

    init();
    return () => {
      cancelled = true;
      checkout?.destroy();
    };
  }, [bookingId, returnUrl]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="font-serif text-xl font-medium text-foreground">Sécuriser votre réservation</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Total : <span className="font-semibold text-foreground">{amount}€</span> — le montant est bloqué
          maintenant et débité uniquement lorsque le chef accepte. En cas de refus ou d'annulation,
          il est libéré ou remboursé.
        </p>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck size={14} className="text-accent" />
        Paiement sécurisé
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading && !error && (
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          <Loader2 className="animate-spin" size={20} />
        </div>
      )}

      <div ref={containerRef} />
    </div>
  );
};

export default BookingPaymentStep;
