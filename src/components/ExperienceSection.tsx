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
        <div className="absolute inset-0 bg-foreground/55" />
      </div>

      <div className="relative z-10 container mx-auto px-6 lg:px-12 text-center max-w-2xl py-24">
        <h2 className="text-3xl lg:text-5xl font-serif font-medium text-primary-foreground tracking-tight leading-tight">
          Un dîner qui reste.
        </h2>
        <p className="mt-6 text-primary-foreground/80 text-sm sm:text-base leading-relaxed font-light">
          Parce qu'un repas à la maison peut devenir un souvenir, nous sélectionnons des chefs
          qui transforment chaque occasion en moment d'exception.
        </p>
        <a
          href="#chefs"
          className="inline-flex items-center justify-center mt-10 px-8 py-3.5 text-sm font-medium tracking-wide uppercase bg-primary-foreground text-primary hover:bg-primary-foreground/90 transition-colors"
        >
          Découvrir nos chefs
        </a>
      </div>
    </section>
  );
};

export default ExperienceSection;
