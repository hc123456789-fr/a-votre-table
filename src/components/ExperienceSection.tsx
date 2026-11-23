import { Link } from "react-router-dom";
import experienceImage from "@/assets/experience-dinner.jpg";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";

const ExperienceSection = () => {
  const { ref, style, isVisible } = useScrollFadeIn(0.1);
  return (
    <section ref={ref} style={style} className="section-dark relative min-h-[60vh] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={experienceImage}
          alt="Table dressée aux chandelles pour un dîner à domicile"
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(var(--overlay))]/70 to-[hsl(var(--overlay))]/40" />
      </div>

      <div className="relative z-10 container mx-auto px-6 lg:px-12 text-center max-w-3xl py-20">
        <h2 className={`text-4xl lg:text-6xl font-serif text-primary-foreground tracking-tight leading-tight ${isVisible ? 'animate-reveal-up' : 'opacity-0 translate-y-10'}`} style={{ animationDelay: '100ms', animationFillMode: 'both' }}>
          Votre prochaine table <span className="italic">commence ici.</span>
        </h2>
        <p className={`mt-6 text-primary-foreground/85 text-base sm:text-lg leading-relaxed font-light max-w-xl mx-auto ${isVisible ? 'animate-reveal-up' : 'opacity-0 translate-y-10'}`} style={{ animationDelay: '250ms', animationFillMode: 'both' }}>
          Dîner entre amis, anniversaire ou repas d'affaires : trouvez le chef et le menu qui vous ressemblent.
        </p>
        <div className={`mt-8 ${isVisible ? 'animate-reveal-up' : 'opacity-0 translate-y-10'}`} style={{ animationDelay: '400ms', animationFillMode: 'both' }}>
          <Link
            to="/chefs"
            className="btn-cream px-8 py-3.5 text-sm font-semibold rounded-full"
          >
            Trouver mon chef
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ExperienceSection;
