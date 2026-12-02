import { Search, Send, CheckCircle2, UtensilsCrossed, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { CHEF_RESPONSE_DELAY } from "@/lib/services";

const steps = [
  { icon: Search, title: "Choisissez votre chef", description: "Filtrez par ville et prestation, puis comparez les menus, les tarifs par personne et le nombre de convives accepté." },
  { icon: Send, title: "Envoyez votre demande", description: "Indiquez la date, l'adresse et le nombre de convives. Le montant est seulement bloqué sur votre carte." },
  { icon: CheckCircle2, title: "Le chef confirme", description: `Le chef vous répond généralement sous ${CHEF_RESPONSE_DELAY}. Le paiement n'est débité que s'il accepte. En cas de refus ou sans réponse, le montant bloqué est libéré.` },
  { icon: UtensilsCrossed, title: "Profitez du repas", description: "Le chef cuisine chez vous selon le menu choisi. Les services inclus sont précisés sur chaque fiche." },
];

const HowItWorks = () => (
  <section id="comment-ca-marche" className="py-20 lg:py-28 bg-secondary">
    <div className="container mx-auto px-6 lg:px-12">
      <p className="eyebrow text-center mb-4">Réserver, simplement</p>
      <h2 className="text-3xl lg:text-5xl font-serif text-center text-foreground tracking-tight">
        Comment ça <span className="italic">marche</span>
      </h2>
      <ol className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {steps.map((item, index) => (
          <li key={item.title} className="relative bg-card p-7 rounded-2xl border border-border/70 shadow-soft">
            <span className="font-serif italic text-3xl text-accent/40 absolute top-5 right-6" aria-hidden="true">0{index + 1}</span>
            <item.icon size={24} strokeWidth={1.5} className="text-accent" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-serif text-foreground">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
          </li>
        ))}
      </ol>
      <div className="mt-12 text-center">
        <Link to="/comment-ca-marche" className="link-brand-olive text-sm font-semibold inline-flex items-center gap-2 min-h-[44px]">
          Tout savoir sur le fonctionnement <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  </section>
);

export default HowItWorks;
