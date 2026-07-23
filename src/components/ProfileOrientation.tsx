import { Link } from "react-router-dom";
import { ArrowRight, Utensils, ChefHat, Briefcase } from "lucide-react";

const cards = [
  {
    icon: Utensils,
    kicker: "Particulier",
    title: "Organisez un repas qui vous ressemble",
    text: "Découvrez des chefs selon votre ville, votre date, votre budget et vos envies culinaires.",
    cta: "Trouver mon chef",
    to: "/chefs",
    primary: true,
  },
  {
    icon: ChefHat,
    kicker: "Chef",
    title: "Développez votre activité de chef à domicile",
    text: "Présentez vos menus, recevez des demandes qualifiées et gérez vos prestations depuis un espace unique.",
    cta: "Rejoindre la plateforme",
    to: "/auth/signup?role=chef",
    primary: false,
  },
  {
    icon: Briefcase,
    kicker: "Extra",
    title: "Trouvez des missions adaptées à vos disponibilités",
    text: "Consultez les besoins des chefs et professionnels, candidatez rapidement et développez votre réseau.",
    cta: "Voir les missions",
    to: "/extras-jobs",
    primary: false,
  },
];

const ProfileOrientation = () => {
  return (
    <section id="profils" className="bg-background scroll-mt-24">
      <div className="container mx-auto px-6 lg:px-12 py-16 lg:py-24">
        <div className="text-center max-w-2xl mx-auto mb-12 lg:mb-14">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-accent mb-3">
            À Votre Table
          </span>
          <h2 className="font-serif font-bold text-3xl lg:text-4xl text-foreground tracking-tight">
            Quel est votre projet&nbsp;?
          </h2>
          <p className="mt-3 text-muted-foreground text-base lg:text-lg">
            Un espace pensé pour chaque parcours&nbsp;: particuliers, chefs, et professionnels de la restauration.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {cards.map(({ icon: Icon, kicker, title, text, cta, to, primary }) => (
            <article
              key={kicker}
              className="group bg-card border border-border/60 rounded-2xl p-7 lg:p-8 flex flex-col hover-lift"
            >
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-accent/10 mb-5">
                <Icon size={22} className="icon-brand-olive" aria-hidden="true" />
              </span>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground mb-2">
                {kicker}
              </p>
              <h3 className="font-serif font-bold text-xl lg:text-2xl text-foreground leading-snug">
                {title}
              </h3>
              <p className="mt-3 text-sm lg:text-base text-muted-foreground leading-relaxed flex-1">
                {text}
              </p>
              <div className="mt-6">
                <Link
                  to={to}
                  aria-label={cta}
                  className={
                    primary
                      ? "btn-brand-olive inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold"
                      : "btn-outline-olive inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold"
                  }
                >
                  {cta}
                  <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProfileOrientation;
