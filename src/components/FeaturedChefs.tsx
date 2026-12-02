import { MapPin, ArrowRight, ChefHat } from "lucide-react";
import { Link } from "react-router-dom";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";
import { isPresentableChef } from "@/lib/chefPresentation";
import { usePresentableChefs } from "@/hooks/usePresentableChefs";
import ProjectRequestBanner from "@/components/project/ProjectRequestBanner";

export { isPresentableChef };

const MAX_CHEFS = 3;

const FeaturedChefs = () => {
  const { ref, style, isVisible } = useScrollFadeIn();
  const { data, isError } = usePresentableChefs();
  const chefs = isError ? [] : data ? data.slice(0, MAX_CHEFS) : null;

  return (
    <section id="chefs" className="py-20 lg:py-28 bg-background">
      <div ref={ref} style={style} className="container mx-auto px-6 lg:px-12">
        <p className="eyebrow text-center mb-4">Les chefs</p>
        <h2 className="text-3xl lg:text-5xl font-serif text-center text-foreground tracking-tight">
          Rencontrez <span className="italic">nos chefs</span>
        </h2>
        <p className="mt-4 text-center text-muted-foreground text-base max-w-lg mx-auto">
          Des profils réels, inscrits sur la plateforme. Consultez leurs menus et tarifs avant de réserver.
        </p>

        {chefs === null ? (
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6" aria-busy="true" aria-label="Chargement des chefs">
            {[0, 1, 2].map((i) => <div key={i} className="aspect-[3/4] rounded-2xl bg-muted animate-pulse" />)}
          </div>
        ) : chefs.length === 0 ? (
          <div className="mt-14 mx-auto max-w-xl text-center bg-card border border-border rounded-2xl p-10 shadow-soft">
            <ChefHat size={32} strokeWidth={1.3} className="mx-auto text-accent" aria-hidden="true" />
            <h3 className="mt-4 text-xl font-serif text-foreground">Les premiers profils arrivent</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Les chefs complètent actuellement leurs profils. Parcourez le catalogue pour voir ceux déjà disponibles près de chez vous.
            </p>
            <Link to="/chefs" className="btn-brand-olive mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold">
              Voir le catalogue <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <ProjectRequestBanner compact className="mt-8" />
          </div>
        ) : (
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
            {chefs.map((chef, index) => (
              <Link
                key={chef.user_id}
                to={`/chefs/${chef.user_id}`}
                className={`group bg-card rounded-2xl overflow-hidden border border-border/70 shadow-soft hover:shadow-card transition-all duration-500 hover:-translate-y-1 ${isVisible ? "animate-fade-in-up" : "opacity-0"}`}
                style={{ animationDelay: `${index * 150}ms`, animationFillMode: "both" }}
              >
                <div className="relative overflow-hidden aspect-[4/5]">
                  <img
                    src={chef.avatar_url!}
                    alt={`Portrait de ${chef.full_name}`}
                    className="w-full h-full object-cover object-[center_25%] transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-serif text-foreground">{chef.full_name}</h3>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{chef.tagline || chef.specialty}</p>
                  <p className="flex items-center gap-1.5 mt-2 text-sm text-muted-foreground">
                    <MapPin size={13} strokeWidth={1.5} aria-hidden="true" /> {chef.location}
                  </p>
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                    <p className="text-sm font-semibold text-foreground">
                      {chef.price_from ? <>Dès {chef.price_from}€<span className="font-normal text-muted-foreground">/pers.</span></> : <span className="font-normal text-muted-foreground">Tarifs sur la fiche</span>}
                    </p>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-accent">
                      Voir le profil <ArrowRight size={14} aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {chefs && chefs.length > 0 && (
          <div className="mt-12 text-center">
            <Link to="/chefs" className="btn-outline-olive inline-flex items-center gap-2 px-7 py-3 text-sm font-semibold rounded-full min-h-[44px]">
              Voir tous les chefs <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedChefs;
