import { ChefHat, UtensilsCrossed, CircleCheckBig } from "lucide-react";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";

const values = [
  {
    icon: ChefHat,
    title: "Des chefs passionnés",
    description: "Chaque chef est sélectionné pour son talent, sa créativité et son envie de partager.",
  },
  {
    icon: UtensilsCrossed,
    title: "Tout est sur-mesure",
    description: "Menu personnalisé, adapté à vos goûts, vos restrictions et vos envies du moment.",
  },
  {
    icon: CircleCheckBig,
    title: "Vous ne faites rien",
    description: "Courses, préparation, service, vaisselle — votre chef gère tout. Vous profitez, c'est tout.",
  },
];

const ValueProposition = () => {
  const { ref, style, isVisible } = useScrollFadeIn();
  return (
    <section className="py-20 lg:py-28 bg-background">
      <div ref={ref} style={style} className="container mx-auto px-6 lg:px-12">
        <p className="text-sm font-semibold text-accent uppercase tracking-widest text-center mb-3">
          Pourquoi nous ?
        </p>
        <h2 className="text-3xl lg:text-4xl font-serif font-bold text-center text-foreground tracking-tight">
          Simple, généreux, sans prise de tête
        </h2>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {values.map((item, index) => (
            <div key={index} className={`text-center group ${isVisible ? 'animate-fade-in-up' : 'opacity-0 translate-y-8'}`} style={{ animationDelay: `${index * 120}ms`, animationFillMode: 'both' }}>
              <div className="inline-flex items-center justify-center w-14 h-14 bg-accent/10 rounded-2xl mb-5 group-hover:bg-accent group-hover:text-accent-foreground text-accent transition-all duration-300 rotate-on-hover">
                <item.icon size={26} strokeWidth={1.5} />
              </div>
              <h3 className="text-lg font-serif font-bold text-foreground mb-2">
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
