import { CalendarDays, UserSearch, Wine } from "lucide-react";

const steps = [
  {
    icon: CalendarDays,
    step: "01",
    title: "Choisissez votre date",
    description: "Sélectionnez une date et indiquez le nombre d'invités.",
  },
  {
    icon: UserSearch,
    step: "02",
    title: "Sélectionnez votre chef",
    description: "Parcourez les profils, menus et avis. Réservez en quelques clics.",
  },
  {
    icon: Wine,
    step: "03",
    title: "Profitez de l'expérience",
    description: "Votre chef s'occupe de tout. Savourez le moment.",
  },
];

const HowItWorks = () => {
  return (
    <section id="comment-ca-marche" className="py-24 lg:py-32 bg-secondary">
      <div className="container mx-auto px-6 lg:px-12">
        <h2 className="text-3xl lg:text-4xl font-serif font-medium text-center text-foreground tracking-tight">
          Comment ça marche
        </h2>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((item, index) => (
            <div
              key={index}
              className="relative bg-background p-8 lg:p-10 shadow-soft group hover:shadow-card transition-shadow duration-300"
            >
              <span className="text-5xl font-serif font-bold text-border group-hover:text-muted-foreground/30 transition-colors">
                {item.step}
              </span>
              <div className="mt-4 mb-3">
                <item.icon size={22} strokeWidth={1.5} className="text-foreground" />
              </div>
              <h3 className="text-lg font-serif font-medium text-foreground mb-2">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center">
          <a
            href="#chefs"
            className="inline-flex items-center justify-center px-8 py-3.5 text-sm font-medium tracking-wide uppercase bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Réserver maintenant
          </a>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
