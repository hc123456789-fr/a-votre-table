import { ChefHat, UtensilsCrossed, CircleCheckBig } from "lucide-react";

const values = [
  {
    icon: ChefHat,
    title: "Chefs sélectionnés avec soin",
    description: "Chaque chef est rigoureusement sélectionné pour son talent et son professionnalisme.",
  },
  {
    icon: UtensilsCrossed,
    title: "Expérience sur-mesure",
    description: "Menu personnalisé selon vos préférences, allergies et nombre d'invités.",
  },
  {
    icon: CircleCheckBig,
    title: "Aucune contrainte logistique",
    description: "Courses, préparation, service et nettoyage inclus. Vous profitez pleinement.",
  },
];

const ValueProposition = () => {
  return (
    <section className="py-24 lg:py-32 bg-background">
      <div className="container mx-auto px-6 lg:px-12">
        <h2 className="text-3xl lg:text-4xl font-serif font-medium text-center text-foreground tracking-tight">
          Pourquoi choisir À Votre Table ?
        </h2>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16">
          {values.map((item, index) => (
            <div key={index} className="text-center group">
              <div className="inline-flex items-center justify-center w-14 h-14 border border-border rounded-full mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                <item.icon size={24} strokeWidth={1.5} />
              </div>
              <h3 className="text-lg font-serif font-medium text-foreground mb-3">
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
