import { Link } from "react-router-dom";
import experienceImage from "@/assets/experience-dinner.jpg";

const ExperienceSection = () => {
  return (
    <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={experienceImage}
          alt="Table intime aux chandelles"
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(var(--overlay))]/75 to-[hsl(var(--overlay))]/50" />
      </div>

      <div className="relative z-10 container mx-auto px-6 lg:px-12 text-center max-w-3xl py-24">
        <h2 className="text-4xl lg:text-6xl font-serif font-black text-white tracking-tight leading-tight">
          Un dîner qui reste.
        </h2>
        <p className="mt-8 text-white/80 text-base sm:text-lg leading-relaxed font-light max-w-xl mx-auto">
          Parce qu'un repas à la maison peut devenir un souvenir impérissable, nous sélectionnons des chefs
          qui transforment chaque occasion en moment d'exception.
        </p>
        <Link
          to="/chefs"
          className="inline-flex items-center justify-center mt-10 px-10 py-4 text-sm font-semibold tracking-wide uppercase bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg transition-all shadow-elevated"
        >
          Découvrir nos chefs
        </Link>
      </div>
    </section>
  );
};

export default ExperienceSection;
