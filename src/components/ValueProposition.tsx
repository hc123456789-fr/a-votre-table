import { ChefHat, UtensilsCrossed, ShieldCheck } from "lucide-react";

const values = [
  { icon: ChefHat, title: "De vrais chefs, près de chez vous", description: "Chaque chef présente son parcours, sa cuisine, sa zone de déplacement et ses menus." },
  { icon: UtensilsCrossed, title: "Un menu choisi à l'avance", description: "Prix par personne et nombre de convives affichés. Courses, service ou vaisselle : les options incluses sont indiquées par chaque chef." },
  { icon: ShieldCheck, title: "Un paiement rassurant", description: "Paiement sécurisé par Stripe. Rien n'est débité tant que le chef n'a pas accepté votre demande." },
];

const ValueProposition = () => (
  <section className="py-20 lg:py-28 bg-background">
    <div className="container mx-auto px-6 lg:px-12">
      <p className="eyebrow text-center mb-4">L'expérience</p>
      <h2 className="text-3xl lg:text-5xl font-serif text-center text-foreground tracking-tight max-w-3xl mx-auto">
        Un chef à la maison, <span className="italic">sans les contraintes</span>
      </h2>
      <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-14">
        {values.map((item) => (
          <div key={item.title} className="text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full border border-accent/30 text-accent mb-5">
              <item.icon size={24} strokeWidth={1.4} aria-hidden="true" />
            </div>
            <h3 className="text-xl font-serif text-foreground mb-2">{item.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground max-w-xs mx-auto">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default ValueProposition;
