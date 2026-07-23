import { Link } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import heroParticulier from "@/assets/hero-particulier-dressage.jpg";

const HeroSection = () => {
  return (
    <section className="relative">
      <div className="relative w-full min-h-[70vh] md:min-h-[80vh] overflow-hidden">
        <img
          src={heroParticulier}
          alt="Chef dressant une assiette gastronomique avec précision"
          className="absolute inset-0 w-full h-full object-cover object-[35%_center]"
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/30" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent" aria-hidden="true" />

        <div className="relative z-10 container mx-auto px-6 lg:px-12 min-h-[70vh] md:min-h-[80vh] flex items-center">
          <div className="max-w-2xl text-white py-24 md:py-28">
            <span
              className="inline-flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-[0.22em] text-white/90 mb-5 animate-fade-in-up"
              style={{ animationDelay: "80ms", animationFillMode: "both" }}
            >
              <span className="h-px w-8 bg-white/70" />
              À Votre Table
            </span>

            <h1
              className="font-serif font-bold text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)] animate-fade-in-up"
              style={{ animationDelay: "180ms", animationFillMode: "both" }}
            >
              Un chef à domicile pour transformer votre repas en{" "}
              <span className="italic font-medium">expérience.</span>
            </h1>

            <p
              className="mt-5 text-base sm:text-lg text-white/95 font-sans font-normal max-w-xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)] animate-fade-in-up"
              style={{ animationDelay: "280ms", animationFillMode: "both" }}
            >
              Découvrez des chefs sélectionnés pour vos dîners, anniversaires et événements.
              Comparez leurs univers, choisissez votre menu et organisez simplement une expérience à domicile.
            </p>

            <div
              className="mt-9 flex flex-wrap gap-3 animate-fade-in-up"
              style={{ animationDelay: "380ms", animationFillMode: "both" }}
            >
              <Link
                to="/chefs"
                aria-label="Trouver un chef à domicile"
                className="btn-brand-olive inline-flex items-center gap-2 px-7 py-4 rounded-xl text-base font-semibold shadow-elevated"
              >
                <Search size={18} />
                Trouver un chef
                <ArrowRight size={18} />
              </Link>
              <a
                href="#profils"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-xl border border-white/40 text-white text-sm font-semibold hover:bg-white/10 hover:border-white/60 transition-all"
              >
                Je suis chef ou extra
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
