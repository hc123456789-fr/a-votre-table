import { Star } from "lucide-react";

const testimonials = [
  {
    quote: "Une soirée inoubliable. Le chef a su sublimer chaque plat avec une élégance rare. On en reparle encore.",
    name: "Marie L.",
    location: "Paris 10ᵉ",
    rating: 5,
  },
  {
    quote: "Mes invités parlent encore de ce dîner. Simple, raffiné, parfait. Une vraie expérience.",
    name: "Thomas R.",
    location: "Lyon 2ᵉ",
    rating: 5,
  },
  {
    quote: "Un anniversaire transformé en expérience gastronomique inoubliable. Merci infiniment.",
    name: "Sophie M.",
    location: "Bordeaux",
    rating: 5,
  },
];

const stats = [
  { value: "+500", label: "expériences" },
  { value: "4.9/5", label: "note moyenne" },
  { value: "+50", label: "chefs" },
];

const Testimonials = () => {
  return (
    <section id="temoignages" className="py-24 lg:py-32 bg-background">
      <div className="container mx-auto px-6 lg:px-12">
        <h2 className="text-3xl lg:text-5xl font-serif font-bold text-center text-foreground tracking-tight">
          Ils ont vécu l'expérience
        </h2>

        {/* Stats */}
        <div className="mt-12 flex justify-center gap-12 lg:gap-16">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <p className="text-3xl lg:text-4xl font-serif font-black text-accent">
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider font-medium">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((item, index) => (
            <div
              key={index}
              className="p-8 bg-card rounded-xl shadow-soft hover:shadow-card transition-all duration-300"
            >
              <div className="flex gap-1 mb-4">
                {Array.from({ length: item.rating }).map((_, i) => (
                  <Star key={i} size={16} className="fill-accent text-accent" />
                ))}
              </div>
              <blockquote className="text-base leading-relaxed text-foreground font-serif italic">
                "{item.quote}"
              </blockquote>
              <div className="mt-6 pt-4 border-t border-border">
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
