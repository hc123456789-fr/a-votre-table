import { Users, Briefcase, Clock, Search, Award, CalendarCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";
import extrasImage from "@/assets/extras-kitchen.jpg";

const ExtrasSection = () => {
  const { ref, style } = useScrollFadeIn();
  return (
    <section id="extras" className="py-20 lg:py-28 bg-secondary">
      <div ref={ref} style={style} className="container mx-auto px-6 lg:px-12">
        <div className="relative overflow-hidden mb-14 aspect-[21/9] max-h-[320px] rounded-2xl">
          <img
            src={extrasImage}
            alt="Équipe en cuisine professionnelle"
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[hsl(var(--primary))]/85 to-[hsl(var(--primary))]/50 flex items-center justify-center">
            <div className="text-center px-6">
              <h2 className="text-3xl lg:text-4xl font-serif font-bold text-white tracking-tight">
                Le coin des pros
              </h2>
              <p className="mt-3 text-white/80 text-sm sm:text-base max-w-lg mx-auto">
                Chefs, trouvez du renfort. Extras, trouvez des missions. Simple comme bonjour.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          <div className="bg-background p-7 lg:p-8 rounded-2xl shadow-soft hover:shadow-card transition-all">
            <h3 className="text-xl font-serif font-bold text-foreground mb-5">
              🍳 Vous êtes chef ?
            </h3>
            <ul className="space-y-3">
              {[
                { icon: Users, text: "Un réseau d'extras qualifiés et motivés" },
                { icon: Briefcase, text: "Publiez vos besoins en quelques clics" },
                { icon: Search, text: "Choisissez les profils qui vous correspondent" },
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                    <item.icon size={15} className="text-accent" />
                  </div>
                  <span className="text-sm text-muted-foreground leading-relaxed pt-1">{item.text}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/auth/login?role=chef"
              className="inline-flex items-center justify-center w-full mt-7 px-6 py-3 text-sm font-semibold bg-primary text-primary-foreground hover:bg-charcoal-light rounded-xl transition-colors"
            >
              Accéder à mon espace chef
            </Link>
          </div>

          <div className="bg-background p-7 lg:p-8 rounded-2xl shadow-soft hover:shadow-card transition-all">
            <h3 className="text-xl font-serif font-bold text-foreground mb-5">
              🎓 Vous cherchez des missions ?
            </h3>
            <ul className="space-y-3">
              {[
                { icon: CalendarCheck, text: "Des missions près de chez vous, quand ça vous arrange" },
                { icon: Award, text: "Gagnez de l'expérience avec des chefs pros" },
                { icon: Clock, text: "Flexibilité totale — vous choisissez vos dispo" },
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                    <item.icon size={15} className="text-accent" />
                  </div>
                  <span className="text-sm text-muted-foreground leading-relaxed pt-1">{item.text}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/extras-jobs"
              className="inline-flex items-center justify-center w-full mt-7 px-6 py-3 text-sm font-semibold border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground rounded-xl transition-all"
            >
              Voir les missions disponibles
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ExtrasSection;
