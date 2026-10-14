const clientToken = import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN as string | undefined;

export function PaymentTestModeBanner() {
  if (!clientToken) {
    return (
      <div className="w-full bg-destructive/10 border-b border-destructive/30 px-4 py-2 text-center text-sm text-destructive">
        Le paiement en ligne n'est pas encore activé sur ce site.
      </div>
    );
  }
  if (clientToken.startsWith("pk_test_")) {
    return (
      <div className="w-full bg-secondary border-b border-border px-4 py-2 text-center text-sm text-foreground">
        Mode test : aucun paiement réel n'est effectué dans l'aperçu.{" "}
        <a href="https://docs.lovable.dev/features/payments#test-and-live-environments" target="_blank" rel="noopener noreferrer" className="underline font-medium">En savoir plus</a>
      </div>
    );
  }
  return null;
}
