import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import heroParticulier from "@/assets/hero-particulier-dressage.jpg";

const HeroSection = () => {
  return (
    <section className="relative section-dark">
      <div className="relative w-full min-h-[78vh] md:min-h-[86vh] overflow-hidden">
        <img
          src={heroParticulier}
          alt="Chef dressant une assiette gastronomique avec précision"
          className="absolute inset-0 w-full h-full object-cover object-[35%_center]"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[hsl(var(--overlay))]/90 via-[hsl(var(--overlay))]/55 to-[hsl(var(--overlay))]/25" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(var(--bordeaux))]/45 via-transparent to-transparent" aria-hidden="true" />

        <div className="relative z-10 container mx-auto px-6 lg:px-12 min-h-[78vh] md:min-h-[86vh] flex items-end md:items-center">
          <div className="max-w-2xl py-24 md:py-28">
            <p className="eyebrow mb-6 animate-fade-in-up" style={{ animationDelay: "80ms", animationFillMode: "both" }}>
              Chefs à domicile · Paris &amp; Île-de-France
            </p>
            <h1
              className="font-serif text-[2.5rem] sm:text-6xl lg:text-7xl leading-[1.02] tracking-tight animate-fade-in-up"
              style={{ animationDelay: "180ms", animationFillMode: "both" }}
            >
              Recevez chez vous.{" "}
              <span className="italic font-normal block">Profitez de chaque instant.</span>
            </h1>
            <p
              className="mt-6 text-base sm:text-lg text-primary-foreground/90 max-w-xl leading-relaxed animate-fade-in-up"
              style={{ animationDelay: "280ms", animationFillMode: "both" }}
            >
              Choisissez un chef près de chez vous, consultez ses menus et ses tarifs, puis envoyez votre demande.
              Votre carte n'est débitée que lorsque le chef accepte.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row gap-3 animate-fade-in-up" style={{ animationDelay: "380ms", animationFillMode: "both" }}>
              <Link to="/chefs" className="btn-cream px-7 py-3.5 rounded-full text-base font-semibold">
                Trouver mon chef
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <a href="#profils" className="btn-ghost-cream px-6 py-3.5 rounded-full text-sm font-medium">
                Vous êtes chef ou extra ?
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
