import { Star, MapPin } from "lucide-react";
import chef1 from "@/assets/chef-1.jpg";
import chef2 from "@/assets/chef-2.jpg";
import chef3 from "@/assets/chef-3.jpg";

const chefs = [
  {
    name: "Antoine Moreau",
    tagline: "Cuisine fusion méditerranéenne",
    location: "Paris 11ᵉ",
    price: "65",
    rating: 4.9,
    reviews: 47,
    image: chef1,
  },
  {
    name: "Camille Dubois",
    tagline: "Gastronomie française revisitée",
    location: "Lyon 6ᵉ",
    price: "55",
    rating: 4.8,
    reviews: 32,
    image: chef2,
  },
  {
    name: "Lucas Petit",
    tagline: "Cuisine japonaise & nordique",
    location: "Paris 3ᵉ",
    price: "75",
    rating: 5.0,
    reviews: 28,
    image: chef3,
  },
];

const FeaturedChefs = () => {
  return (
    <section id="chefs" className="py-24 lg:py-32 bg-background">
      <div className="container mx-auto px-6 lg:px-12">
        <h2 className="text-3xl lg:text-4xl font-serif font-medium text-center text-foreground tracking-tight">
          Découvrez nos chefs
        </h2>
        <p className="mt-4 text-center text-muted-foreground text-sm max-w-lg mx-auto">
          Des talents sélectionnés pour sublimer vos moments à table.
        </p>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          {chefs.map((chef, index) => (
            <div
              key={index}
              className="group cursor-pointer"
            >
              <div className="relative overflow-hidden aspect-[3/4] bg-muted">
                <img
                  src={chef.image}
                  alt={chef.name}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="mt-5">
                <h3 className="text-lg font-serif font-medium text-foreground">
                  {chef.name}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">{chef.tagline}</p>
                <div className="flex items-center gap-3 mt-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} strokeWidth={1.5} />
                    {chef.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Star size={14} strokeWidth={1.5} className="fill-foreground text-foreground" />
                    {chef.rating} ({chef.reviews})
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-foreground">
                  À partir de {chef.price}€/personne
                </p>
                <button className="mt-4 text-sm font-medium text-foreground underline underline-offset-4 hover:text-muted-foreground transition-colors">
                  Voir le profil
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center">
          <a
            href="#"
            className="inline-flex items-center justify-center px-8 py-3.5 text-sm font-medium tracking-wide uppercase border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            Tous nos chefs
          </a>
        </div>
      </div>
    </section>
  );
};

export default FeaturedChefs;
