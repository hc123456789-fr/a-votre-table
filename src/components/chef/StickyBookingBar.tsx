import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CHEF_RESPONSE_DELAY } from "@/lib/services";

interface StickyBookingBarProps {
  chefId: string;
  priceFrom?: number | null;
}

const StickyBookingBar = ({ chefId, priceFrom }: StickyBookingBarProps) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 300);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`lg:hidden fixed left-0 right-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur shadow-[0_-4px_16px_rgba(0,0,0,0.06)] transition-transform duration-300 ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      role="region"
      aria-label="Réserver ce chef"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          {priceFrom ? (
            <p className="text-sm font-semibold text-foreground truncate">
              Dès {Number(priceFrom)}€<span className="font-normal text-muted-foreground">/pers.</span>
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Sur devis</p>
          )}
          <p className="text-xs text-muted-foreground">Selon menu et convives</p>
          <p className="text-xs text-muted-foreground">Réponse sous {CHEF_RESPONSE_DELAY} en général</p>
        </div>
        <Link
          to={`/booking/${chefId}`}
          className="inline-flex items-center justify-center px-4 py-3 text-sm font-semibold btn-brand-olive rounded-lg whitespace-nowrap"
        >
          Vérifier les disponibilités
        </Link>
      </div>
    </div>
  );
};

export default StickyBookingBar;
