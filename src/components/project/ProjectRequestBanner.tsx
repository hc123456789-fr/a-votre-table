import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = { className?: string; compact?: boolean };

/** Invitation to describe a project when no listed chef fits. */
const ProjectRequestBanner = ({ className, compact }: Props) => (
  <div className={cn("rounded-2xl border border-border/70 bg-secondary p-6 lg:p-8 flex flex-col sm:flex-row sm:items-center gap-5 text-left", className)}>
    <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
      <Sparkles size={20} className="text-accent" aria-hidden="true" />
    </div>
    <div className="flex-1">
      <p className={cn("font-serif text-foreground", compact ? "text-lg" : "text-xl")}>Vous ne trouvez pas le chef idéal ?</p>
      <p className="text-sm text-muted-foreground mt-1">
        Décrivez votre projet : nous revenons vers vous sous 24 h avec 2 à 3 chefs.
      </p>
    </div>
    <Link
      to="/projet-sur-mesure"
      className="btn-brand-olive inline-flex items-center justify-center gap-2 px-6 min-h-[44px] rounded-full text-sm font-semibold shrink-0"
    >
      Décrire mon projet <ArrowRight size={14} aria-hidden="true" />
    </Link>
  </div>
);

export default ProjectRequestBanner;
