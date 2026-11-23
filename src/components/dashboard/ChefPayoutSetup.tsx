import { safeStripeEnvironment } from "@/lib/stripe";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { AlertCircle, CheckCircle2, ExternalLink, Loader2 } from "lucide-react";

interface ConnectStatus {
  connected: boolean;
  detailsSubmitted?: boolean;
  chargesEnabled?: boolean;
  payoutsEnabled?: boolean;
  requirements?: string[];
}

interface ChefPayoutSetupProps {
  onReadyChange?: (ready: boolean) => void;
}

const ChefPayoutSetup = ({ onReadyChange }: ChefPayoutSetupProps) => {
  const { toast } = useToast();
  const [status, setStatus] = useState<ConnectStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.functions.invoke("stripe-connect", {
      body: { action: "status", environment: safeStripeEnvironment() },
    });
    if (error || data?.error) setStatus({ connected: false });
    else setStatus(data as ConnectStatus);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const ready = status?.payoutsEnabled && status?.chargesEnabled;

  useEffect(() => {
    if (!loading) onReadyChange?.(Boolean(ready));
  }, [loading, onReadyChange, ready]);

  const openLink = async (action: "onboard" | "dashboard") => {
    setWorking(true);
    const { data, error } = await supabase.functions.invoke("stripe-connect", {
      body: { action, returnUrl: `${window.location.origin}/dashboard/chef`, environment: safeStripeEnvironment() },
    });
    setWorking(false);
    if (error || data?.error || !data?.url) {
      toast({
        variant: "destructive",
        title: "Action impossible",
        description: data?.error || "Réessayez dans un instant.",
      });
      return;
    }
    window.location.href = data.url;
  };

  if (loading) {
    return (
      <div className="bg-card rounded-2xl border border-border/70 shadow-soft p-6 flex items-center gap-3 text-muted-foreground">
        <Loader2 className="animate-spin" size={18} /> Vérification de votre compte de paiement…
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border border-border/70 shadow-soft p-6 space-y-4">
      <div className="flex items-start gap-3">
        {ready ? (
          <CheckCircle2 className="text-accent shrink-0 mt-0.5" size={20} />
        ) : (
          <AlertCircle className="text-destructive shrink-0 mt-0.5" size={20} />
        )}
        <div className="space-y-1">
          <h2 className="font-serif text-lg font-medium text-foreground">Compte de paiement</h2>
          {ready ? (
            <p className="text-sm text-muted-foreground">
              Votre compte est actif. Vous recevez automatiquement vos virements après chaque
              prestation, commission de 15 % déduite.
            </p>
          ) : !status?.connected ? (
            <p className="text-sm text-muted-foreground">
              Renseignez votre identité et votre IBAN pour pouvoir recevoir vos paiements. Sans
              cette étape, les clients ne peuvent pas réserver vos prestations.
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Il reste des informations à compléter avant de pouvoir recevoir vos virements.
              {status?.requirements?.length ? ` (${status.requirements.length} élément(s) manquant(s))` : ""}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {!ready && (
          <Button onClick={() => openLink("onboard")} disabled={working} className="btn-brand-olive">
            {working && <Loader2 className="animate-spin mr-2" size={16} />}
            {status?.connected ? "Compléter mes informations" : "Connecter mon compte de paiement"}
          </Button>
        )}
        {status?.connected && (
          <Button variant="outline" onClick={() => openLink("dashboard")} disabled={working}>
            Voir mes virements <ExternalLink size={14} className="ml-2" />
          </Button>
        )}
      </div>
    </div>
  );
};

export default ChefPayoutSetup;
