import { Star } from "lucide-react";

const testimonials = [
  {
    quote: "Une soirée inoubliable. Le chef a su sublimer chaque plat avec une élégance rare.",
    name: "Marie L.",
    location: "Paris 10ᵉ",
    rating: 5,
  },
  {
    quote: "Mes invités parlent encore de ce dîner. Simple, raffiné, parfait.",
    name: "Thomas R.",
    location: "Lyon 2ᵉ",
    rating: 5,
  },
  {
    quote: "Un anniversaire transformé en expérience gastronomique. Merci infiniment.",
    name: "Sophie M.",
    location: "Bordeaux",
    rating: 5,
  },
];

const stats = [
  { value: "+500", label: "expériences réalisées" },
  { value: "4.9/5", label: "note moyenne" },
  { value: "+50", label: "chefs partenaires" },
];

const Testimonials = () => {
  return (
    <section id="temoignages" className="py-24 lg:py-32 bg-background">
      <div className="container mx-auto px-6 lg:px-12">
        <h2 className="text-3xl lg:text-4xl font-serif font-medium text-center text-foreground tracking-tight">
          Ils ont vécu l'expérience
        </h2>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((item, index) => (
            <div
              key={index}
              className="p-8 border border-border bg-background hover:shadow-card transition-shadow duration-300"
            >
              <div className="flex gap-1 mb-4">
                {Array.from({ length: item.rating }).map((_, i) => (
                  <Star key={i} size={14} className="fill-foreground text-foreground" />
                ))}
              </div>
              <blockquote className="text-sm leading-relaxed text-foreground italic font-serif">
                "{item.quote}"
              </blockquote>
              <div className="mt-6 pt-4 border-t border-border">
                <p className="text-sm font-medium text-foreground">{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.location}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-3 gap-4 max-w-2xl mx-auto">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <p className="text-2xl lg:text-3xl font-serif font-semibold text-foreground">
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
