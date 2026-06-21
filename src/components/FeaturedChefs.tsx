import { Star, MapPin, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";
import chef1 from "@/assets/chef-tatoue.jpg";
import chef2 from "@/assets/chef-burrata.jpg";
import chef3 from "@/assets/chef-oignons.jpg";

const chefs = [
  {
    name: "Antoine Moreau",
    tagline: "Cuisine fusion méditerranéenne",
    location: "Paris 11ᵉ",
    price: "65",
    rating: 4.9,
    reviews: 47,
    image: chef1,
    objectPosition: "center 25%",
  },
  {
    name: "Julien Dubois",
    tagline: "Gastronomie française revisitée",
    location: "Lyon 6ᵉ",
    price: "55",
    rating: 4.8,
    reviews: 32,
    image: chef2,
    objectPosition: "center 30%",
  },
  {
    name: "Lucas Petit",
    tagline: "Cuisine japonaise & nordique",
    location: "Paris 3ᵉ",
    price: "75",
    rating: 5.0,
    reviews: 28,
    image: chef3,
    objectPosition: "center 20%",
  },
];

const FeaturedChefs = () => {
  const { ref, style, isVisible } = useScrollFadeIn();
  return (
    <section id="chefs" className="py-20 lg:py-28 bg-background">
      <div ref={ref} style={style} className="container mx-auto px-6 lg:px-12">
        <p className="text-sm font-semibold text-accent uppercase tracking-widest text-center mb-3">
          Nos talents
        </p>
        <h2 className="text-3xl lg:text-4xl font-serif font-bold text-center text-foreground tracking-tight">
          Des chefs qui font la différence
        </h2>
        <p className="mt-3 text-center text-muted-foreground text-base max-w-lg mx-auto">
          Passionnés, créatifs, généreux. Trouvez celui qui fera de votre soirée un moment unique.
        </p>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
          {chefs.map((chef, index) => (
            <Link
              key={index}
              to="/chefs"
              className={`group bg-card rounded-2xl overflow-hidden shadow-soft hover:shadow-card transition-all duration-500 hover:-translate-y-2 ${isVisible ? 'animate-fade-in-up' : 'opacity-0 translate-y-8'}`}
              style={{ animationDelay: `${index * 150}ms`, animationFillMode: 'both' }}
            >
              <div className="relative overflow-hidden aspect-[3/4] img-zoom">
                <img
                  src={chef.image}
                  alt={chef.name}
                  className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110`}
                  style={{ objectPosition: chef.objectPosition }}
                  loading="lazy"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[hsl(var(--overlay))]/60 to-transparent p-5">
                  <div className="flex items-center gap-1.5 text-white">
                    <Star size={14} className="fill-accent text-accent" />
                    <span className="text-sm font-semibold">{chef.rating}</span>
                    <span className="text-white/60 text-sm">({chef.reviews} avis)</span>
                  </div>
                </div>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-serif font-bold text-foreground group-hover:text-accent transition-colors">
                  {chef.name}
                </h3>
                <p className="text-sm text-muted-foreground mt-0.5">{chef.tagline}</p>
                <div className="flex items-center gap-1.5 mt-2 text-sm text-muted-foreground">
                  <MapPin size={13} strokeWidth={1.5} />
                  {chef.location}
                </div>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                  <p className="text-sm font-semibold text-foreground">
                    Dès {chef.price}€<span className="font-normal text-muted-foreground">/pers.</span>
                  </p>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-accent group-hover:gap-2 transition-all">
                    Découvrir <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className={`mt-12 text-center ${isVisible ? 'animate-fade-in-up' : 'opacity-0 translate-y-8'}`} style={{ animationDelay: '600ms', animationFillMode: 'both' }}>
          <Link
            to="/chefs"
            className="btn-brand-olive inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-semibold rounded-xl hover:gap-3 btn-icon-slide"
          >
            Tous nos chefs
            <ArrowRight size={16} className="slide-icon" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedChefs;
