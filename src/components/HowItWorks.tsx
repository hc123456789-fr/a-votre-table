import { CalendarDays, UserSearch, Wine } from "lucide-react";
import { Link } from "react-router-dom";

const steps = [
  {
    icon: CalendarDays,
    step: "01",
    title: "Choisissez votre date",
    description: "Sélectionnez une date et indiquez le nombre d'invités pour votre soirée.",
  },
  {
    icon: UserSearch,
    step: "02",
    title: "Sélectionnez votre chef",
    description: "Parcourez les profils, menus et avis. Trouvez le chef parfait pour vous.",
  },
  {
    icon: Wine,
    step: "03",
    title: "Profitez de l'expérience",
    description: "Votre chef s'occupe de tout. Savourez chaque instant.",
  },
];

const HowItWorks = () => {
  return (
    <section id="comment-ca-marche" className="py-24 lg:py-32 bg-secondary">
      <div className="container mx-auto px-6 lg:px-12">
        <h2 className="text-3xl lg:text-5xl font-serif font-bold text-center text-foreground tracking-tight">
          Comment ça marche
        </h2>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((item, index) => (
            <div
              key={index}
              className="relative bg-background p-8 lg:p-10 rounded-xl shadow-soft group hover:shadow-card transition-all duration-300 hover:-translate-y-1"
            >
              <span className="text-6xl font-serif font-black text-accent/15 group-hover:text-accent/25 transition-colors absolute top-4 right-6">
                {item.step}
              </span>
              <div className="mb-4">
                <item.icon size={28} strokeWidth={1.5} className="text-accent" />
              </div>
              <h3 className="text-lg font-serif font-bold text-foreground mb-2">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center">
          <Link
            to="/chefs"
            className="inline-flex items-center justify-center px-10 py-4 text-sm font-semibold tracking-wide uppercase bg-primary text-primary-foreground hover:bg-forest-light rounded-lg transition-colors"
          >
            Réserver maintenant
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
