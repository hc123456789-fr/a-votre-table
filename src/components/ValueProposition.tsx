import { ChefHat, UtensilsCrossed, CircleCheckBig } from "lucide-react";

const values = [
  {
    icon: ChefHat,
    title: "Excellence culinaire",
    description: "Chaque chef est rigoureusement sélectionné pour son talent, sa passion et son professionnalisme.",
  },
  {
    icon: UtensilsCrossed,
    title: "Sur-mesure absolu",
    description: "Menu personnalisé selon vos envies, vos restrictions et le nombre d'invités.",
  },
  {
    icon: CircleCheckBig,
    title: "Zéro contrainte",
    description: "Courses, préparation, service et nettoyage — on s'occupe de tout. Vous profitez pleinement.",
  },
];

const ValueProposition = () => {
  return (
    <section className="py-24 lg:py-32 bg-background">
      <div className="container mx-auto px-6 lg:px-12">
        <h2 className="text-3xl lg:text-5xl font-serif font-bold text-center text-foreground tracking-tight">
          Pourquoi choisir À Votre Table ?
        </h2>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-16">
          {values.map((item, index) => (
            <div key={index} className="text-center group">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-accent/10 rounded-2xl mb-6 group-hover:bg-accent group-hover:text-accent-foreground text-accent transition-all duration-300">
                <item.icon size={28} strokeWidth={1.5} />
              </div>
              <h3 className="text-xl font-serif font-bold text-foreground mb-3">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground max-w-xs mx-auto">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ValueProposition;
