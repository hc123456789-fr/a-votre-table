import { CalendarDays, UserSearch, Wine, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";

const steps = [
  {
    icon: CalendarDays,
    step: "01",
    title: "Choisissez votre date",
    description: "Indiquez quand vous recevez et combien vous serez. C'est parti !",
  },
  {
    icon: UserSearch,
    step: "02",
    title: "Trouvez votre chef",
    description: "Parcourez les profils, les menus, les avis. Le coup de cœur, c'est par ici.",
  },
  {
    icon: Wine,
    step: "03",
    title: "Savourez l'instant",
    description: "Votre chef s'occupe de tout. Vous ? Vous profitez, tout simplement.",
  },
];

const HowItWorks = () => {
  const { ref, style, isVisible } = useScrollFadeIn();
  return (
    <section id="comment-ca-marche" className="py-20 lg:py-28 bg-secondary">
      <div ref={ref} style={style} className="container mx-auto px-6 lg:px-12">
        <p className="text-sm font-semibold text-accent uppercase tracking-widest text-center mb-3">
          En 3 étapes
        </p>
        <h2 className="text-3xl lg:text-4xl font-serif font-bold text-center text-foreground tracking-tight">
          Comment ça marche ?
        </h2>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-10">
          {steps.map((item, index) => (
            <div
              key={index}
              className={`relative bg-background p-7 lg:p-8 rounded-2xl shadow-soft hover:shadow-card transition-all duration-500 hover:-translate-y-2 ${isVisible ? 'animate-fade-in-up' : 'opacity-0 translate-y-8'}`}
              style={{ animationDelay: `${index * 120}ms`, animationFillMode: 'both' }}
            >
              <span className="text-5xl font-serif font-black text-accent/12 group-hover:text-accent/20 transition-colors absolute top-4 right-5">
                {item.step}
              </span>
              <div className="mb-4">
                <item.icon size={26} strokeWidth={1.5} className="icon-brand-olive" />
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

        <div className={`mt-12 text-center ${isVisible ? 'animate-fade-in-up' : 'opacity-0 translate-y-8'}`} style={{ animationDelay: '500ms', animationFillMode: 'both' }}>
          <Link
            to="/chefs"
            className="btn-brand-olive inline-flex items-center justify-center px-8 py-3.5 text-sm font-semibold tracking-wide rounded-xl hover:gap-3 btn-icon-slide"
          >
            Trouver un chef
            <ArrowRight size={16} className="slide-icon" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
