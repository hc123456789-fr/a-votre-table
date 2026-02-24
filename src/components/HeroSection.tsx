import heroImage from "@/assets/hero-chef.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Chef préparant un plat gastronomique"
          className="w-full h-full object-cover"
          loading="eager"
        />
        <div className="absolute inset-0 bg-foreground/60" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-6 lg:px-12 text-center">
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-serif font-medium text-primary-foreground tracking-tight leading-tight opacity-0 animate-fade-in-up">
          Un chef, chez vous.
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-primary-foreground/80 font-sans font-light max-w-xl mx-auto opacity-0 animate-fade-in-up animate-delay-200">
          Transformez votre dîner en expérience.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 opacity-0 animate-fade-in-up animate-delay-300">
          <a
            href="#chefs"
            className="inline-flex items-center justify-center px-8 py-3.5 text-sm font-medium tracking-wide uppercase bg-primary-foreground text-primary hover:bg-primary-foreground/90 transition-colors min-w-[200px]"
          >
            Trouver un chef
          </a>
          <a
            href="#extras"
            className="inline-flex items-center justify-center px-8 py-3.5 text-sm font-medium tracking-wide uppercase border border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground/10 transition-colors min-w-[200px]"
          >
            Besoin d'extras ?
          </a>
        </div>

        <a
          href="#comment-ca-marche"
          className="inline-block mt-8 text-sm text-primary-foreground/60 hover:text-primary-foreground/90 transition-colors underline underline-offset-4 opacity-0 animate-fade-in-up animate-delay-400"
        >
          Comment ça marche
        </a>
      </div>
    </section>
  );
};

export default HeroSection;
