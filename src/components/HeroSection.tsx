import { Link } from "react-router-dom";
import { ChefHat, Search, Briefcase, ArrowRight } from "lucide-react";
import heroImage from "@/assets/hero-chef.jpg";

const spaces = [
  {
    icon: Search,
    title: "Je cherche un chef",
    desc: "Trouvez le chef parfait pour une soirée inoubliable chez vous.",
    cta: "Voir les chefs",
    to: "/chefs",
    accent: true,
  },
  {
    icon: ChefHat,
    title: "Je suis chef",
    desc: "Gérez vos prestations, publiez des offres d'extra et développez votre activité.",
    cta: "Mon espace chef",
    to: "/auth/login?role=chef",
    accent: false,
  },
  {
    icon: Briefcase,
    title: "Je suis extra",
    desc: "Trouvez des missions en cuisine près de chez vous, postulez en quelques clics.",
    cta: "Voir les missions",
    to: "/extras-jobs",
    accent: false,
  },
];

const HeroSection = () => {
  return (
    <section className="relative">
      {/* Hero visual */}
      <div className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Chef préparant un plat gastronomique"
            className="w-full h-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[hsl(var(--overlay))]/60 via-[hsl(var(--overlay))]/40 to-[hsl(var(--overlay))]/70" />
        </div>

        <div className="relative z-10 container mx-auto px-6 lg:px-12 text-center py-24">
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-serif font-bold text-white tracking-tight leading-[0.95] opacity-0 animate-fade-in-up drop-shadow-lg">
            La maison
            <br />
            <span className="italic font-medium">sait recevoir.</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-white/80 font-sans font-light max-w-lg mx-auto opacity-0 animate-fade-in-up animate-delay-200">
            Transformez votre dîner en expérience.
            <br className="hidden sm:block" />
            Trouvez un chef, proposez vos services, ou décrochez une mission.
          </p>
        </div>
      </div>

      {/* 3 espaces — overlapping cards */}
      <div className="container mx-auto px-6 lg:px-12 -mt-24 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {spaces.map((space, i) => (
            <Link
              key={i}
              to={space.to}
              className={`group relative p-8 rounded-2xl transition-all duration-300 hover:-translate-y-1 ${
                space.accent
                  ? "bg-accent text-accent-foreground shadow-elevated hover:shadow-elevated"
                  : "bg-card text-card-foreground shadow-card hover:shadow-elevated border border-border"
              }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 ${
                space.accent
                  ? "bg-white/20"
                  : "bg-accent/10"
              }`}>
                <space.icon size={24} className={space.accent ? "text-white" : "text-accent"} />
              </div>
              <h3 className="text-xl font-serif font-bold mb-2">
                {space.title}
              </h3>
              <p className={`text-sm leading-relaxed mb-6 ${
                space.accent ? "text-white/80" : "text-muted-foreground"
              }`}>
                {space.desc}
              </p>
              <span className={`inline-flex items-center gap-2 text-sm font-semibold group-hover:gap-3 transition-all ${
                space.accent ? "text-white" : "text-accent"
              }`}>
                {space.cta}
                <ArrowRight size={16} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
