import { Link } from "react-router-dom";
import heroImage from "@/assets/hero-chef.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Chef préparant un plat gastronomique"
          className="w-full h-full object-cover"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[hsl(var(--overlay))]/70 via-[hsl(var(--overlay))]/50 to-[hsl(var(--overlay))]/80" />
      </div>

      <div className="relative z-10 container mx-auto px-6 lg:px-12 text-center">
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-serif font-bold text-white tracking-tight leading-[0.95] opacity-0 animate-fade-in-up">
          Un chef,
          <br />
          <span className="italic font-medium">chez vous.</span>
        </h1>
        <p className="mt-8 text-lg sm:text-xl text-white/80 font-sans font-light max-w-xl mx-auto opacity-0 animate-fade-in-up animate-delay-200">
          Transformez votre dîner en expérience.
        </p>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 opacity-0 animate-fade-in-up animate-delay-300">
          <Link
            to="/chefs"
            className="inline-flex items-center justify-center px-10 py-4 text-sm font-semibold tracking-wide uppercase bg-accent text-accent-foreground hover:bg-terracotta-dark transition-all rounded-lg min-w-[220px] shadow-elevated"
          >
            Trouver un chef
          </Link>
          <Link
            to="/extras-jobs"
            className="inline-flex items-center justify-center px-10 py-4 text-sm font-semibold tracking-wide uppercase border-2 border-white/40 text-white hover:bg-white/10 transition-all rounded-lg min-w-[220px]"
          >
            Besoin d'extras ?
          </Link>
        </div>

        <a
          href="#comment-ca-marche"
          className="inline-block mt-10 text-sm text-white/50 hover:text-white/80 transition-colors underline underline-offset-4 opacity-0 animate-fade-in-up animate-delay-400"
        >
          Comment ça marche
        </a>
      </div>
    </section>
  );
};

export default HeroSection;
