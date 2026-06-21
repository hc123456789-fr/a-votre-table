import { Star } from "lucide-react";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";

const testimonials = [
  {
    quote: "On a passé une soirée incroyable. Le chef était aux petits soins, les plats étaient dingues. On en reparle encore !",
    name: "Marie L.",
    location: "Paris 10ᵉ",
    rating: 5,
  },
  {
    quote: "Mes invités n'en revenaient pas. Simple, raffiné, et tellement convivial. Une vraie claque.",
    name: "Thomas R.",
    location: "Lyon 2ᵉ",
    rating: 5,
  },
  {
    quote: "Pour l'anniversaire de ma femme, c'était juste parfait. Le chef a tout géré de A à Z.",
    name: "Sophie M.",
    location: "Bordeaux",
    rating: 5,
  },
];

const stats = [
  { value: "+500", label: "repas servis" },
  { value: "4.9/5", label: "note moyenne" },
  { value: "+50", label: "chefs partenaires" },
];

const Testimonials = () => {
  const { ref, style, isVisible } = useScrollFadeIn();
  return (
    <section id="temoignages" className="py-20 lg:py-28 bg-background">
      <div ref={ref} style={style} className="container mx-auto px-6 lg:px-12">
        <p className="text-sm font-semibold text-accent uppercase tracking-widest text-center mb-3">
          Ils en parlent
        </p>
        <h2 className="text-3xl lg:text-4xl font-serif font-bold text-center text-foreground tracking-tight">
          Ceux qui ont testé, adorent
        </h2>

        {/* Stats */}
        <div className="mt-10 flex justify-center gap-10 lg:gap-14">
          {stats.map((stat, index) => (
            <div key={index} className={`text-center ${isVisible ? 'animate-fade-in-up' : 'opacity-0 translate-y-8'}`} style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'both' }}>
              <p className="text-3xl lg:text-4xl font-serif font-black text-accent">
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider font-medium">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((item, index) => (
            <div
              key={index}
              className={`p-7 bg-card rounded-2xl shadow-soft hover:shadow-card transition-all duration-500 hover:-translate-y-2 ${isVisible ? 'animate-fade-in-up' : 'opacity-0 translate-y-8'}`}
              style={{ animationDelay: `${300 + index * 120}ms`, animationFillMode: 'both' }}
            >
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: item.rating }).map((_, i) => (
                  <Star key={i} size={15} className="fill-accent text-accent" />
                ))}
              </div>
              <blockquote className="text-base leading-relaxed text-foreground font-serif italic">
                « {item.quote} »
              </blockquote>
              <div className="mt-5 pt-4 border-t border-border">
                <p className="text-sm font-semibold text-foreground">{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.location}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
