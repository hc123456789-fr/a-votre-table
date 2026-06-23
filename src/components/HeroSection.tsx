import { Link } from "react-router-dom";
import { ArrowRight, Search, ChefHat, Briefcase } from "lucide-react";
import heroParticulier from "@/assets/hero-particulier-dressage.jpg";
import heroPro from "@/assets/hero-pro-brigade-service.jpg";

const HeroSection = () => {
  return (
    <section className="relative">
      {/* Split-screen hero */}
      <div className="relative w-full min-h-[88vh] grid grid-cols-1 md:grid-cols-2">
        {/* LEFT — Particulier */}
        <div className="group relative overflow-hidden min-h-[55vh] md:min-h-[88vh]">
          <img
            src={heroParticulier}
            alt="Chef dressant une assiette gastronomique avec précision"
            className="absolute inset-0 w-full h-full object-cover object-[35%_center] transition-transform duration-[1200ms] ease-out group-hover:scale-105"
            loading="eager"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/60 to-black/35 transition-opacity duration-500 group-hover:from-black/80 group-hover:via-black/55 group-hover:to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-transparent md:from-black/30" aria-hidden="true" />

          <div className="relative z-10 flex flex-col justify-end h-full p-8 sm:p-12 lg:p-16 text-white">
            <span className="inline-flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-[0.2em] text-white mb-4 animate-fade-in-up" style={{ animationDelay: '100ms', animationFillMode: 'both' }}>
              <span className="h-px w-8 bg-white/80" />
              Particulier
            </span>
            <h2 className="font-serif font-bold text-4xl sm:text-5xl lg:text-6xl leading-[0.95] tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)] animate-fade-in-up" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
              La maison
              <br />
              <span className="italic font-medium text-white">sait recevoir.</span>
            </h2>
            <p className="mt-5 text-base sm:text-lg text-white font-sans font-normal max-w-md drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)] animate-fade-in-up" style={{ animationDelay: '300ms', animationFillMode: 'both' }}>
              Un chef privé chez vous. Transformez votre dîner en expérience inoubliable.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 animate-fade-in-up" style={{ animationDelay: '400ms', animationFillMode: 'both' }}>
              <Link
                to="/chefs"
                className="btn-brand-olive inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold shadow-elevated hover:gap-3"
              >
                <Search size={16} />
                Trouver un chef
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/comment-ca-marche"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/40 text-white text-sm font-semibold hover:bg-white/10 hover:border-white/60 transition-all hover:-translate-y-0.5"
              >
                Comment ça marche
              </Link>
            </div>
          </div>
        </div>

        {/* RIGHT — Professionnel */}
        <div className="group relative overflow-hidden min-h-[55vh] md:min-h-[88vh] border-t md:border-t-0 md:border-l border-white/10">
          <img
            src={heroPro}
            alt="Brigade de chefs professionnels en plein service dans une cuisine de restaurant"
            className="absolute inset-0 w-full h-full object-cover object-[50%_30%] sm:object-[55%_center] md:object-[60%_center] transition-transform duration-[1200ms] ease-out group-hover:scale-105"
            loading="eager"
            decoding="async"
          />
          {/* Dégradé renforcé : couvre toute la hauteur pour garantir lisibilité quelle que soit la luminosité de l'image */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/60 to-black/35 transition-opacity duration-500 group-hover:from-black/80 group-hover:via-black/55 group-hover:to-black/30" />
          {/* Voile latéral pour renforcer la zone de lecture du texte */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-transparent md:from-black/30" aria-hidden="true" />

          <div className="relative z-10 flex flex-col justify-end h-full p-8 sm:p-12 lg:p-16 text-white">
            <span className="inline-flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-[0.2em] text-white mb-4 animate-fade-in-up" style={{ animationDelay: '500ms', animationFillMode: 'both' }}>
              <span className="h-px w-8 bg-white/80" />
              Professionnel
            </span>
            <h2 className="font-serif font-bold text-4xl sm:text-5xl lg:text-6xl leading-[0.95] tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)] animate-fade-in-up" style={{ animationDelay: '600ms', animationFillMode: 'both' }}>
              Le métier
              <br />
              <span className="italic font-medium text-white">à votre table.</span>
            </h2>
            <p className="mt-5 text-base sm:text-lg text-white font-sans font-normal max-w-md drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)] animate-fade-in-up" style={{ animationDelay: '700ms', animationFillMode: 'both' }}>
              Chefs et extras, développez votre activité, trouvez des missions, et gérez vos prestations.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 animate-fade-in-up" style={{ animationDelay: '800ms', animationFillMode: 'both' }}>
              <Link
                to="/auth/login?role=chef"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-foreground text-sm font-semibold shadow-elevated hover:bg-white/95 hover:gap-3 transition-all duration-300"
              >
                <ChefHat size={16} />
                Espace chef
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/extras-jobs"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/40 text-white text-sm font-semibold hover:bg-white/10 hover:border-white/60 transition-all hover:-translate-y-0.5"
              >
                <Briefcase size={16} />
                Espace extra
              </Link>
            </div>
          </div>
        </div>

        {/* Center divider badge (desktop only) */}
        <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
          <div className="w-14 h-14 rounded-full bg-white/95 backdrop-blur-sm shadow-elevated flex items-center justify-center">
            <span className="font-serif italic text-foreground text-lg">ou</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
