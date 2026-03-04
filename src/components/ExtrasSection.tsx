import { Users, Briefcase, Clock, Search, Award, CalendarCheck } from "lucide-react";
import { Link } from "react-router-dom";
import extrasImage from "@/assets/extras-kitchen.jpg";

const ExtrasSection = () => {
  return (
    <section id="extras" className="py-24 lg:py-32 bg-secondary">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="relative overflow-hidden mb-16 aspect-[21/9] max-h-[360px] rounded-2xl">
          <img
            src={extrasImage}
            alt="Équipe en cuisine professionnelle"
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[hsl(var(--primary))]/85 to-[hsl(var(--primary))]/60 flex items-center justify-center">
            <div className="text-center px-6">
              <h2 className="text-3xl lg:text-5xl font-serif font-bold text-white tracking-tight">
                Besoin d'aide pour vos prestations ?
              </h2>
              <p className="mt-4 text-white/80 text-base max-w-lg mx-auto">
                Connectez-vous avec des étudiants et professionnels motivés pour vos événements.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          <div className="bg-background p-8 lg:p-10 rounded-xl shadow-soft hover:shadow-card transition-all">
            <h3 className="text-xl font-serif font-bold text-foreground mb-6">
              Vous êtes chef ?
            </h3>
            <ul className="space-y-4">
              {[
                { icon: Users, text: "Accédez à un réseau d'extras qualifiés" },
                { icon: Briefcase, text: "Postez vos besoins en quelques clics" },
                { icon: Search, text: "Sélectionnez les profils adaptés à votre prestation" },
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                    <item.icon size={16} className="text-accent" />
                  </div>
                  <span className="text-sm text-muted-foreground leading-relaxed pt-1">{item.text}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/extras-jobs/post"
              className="inline-flex items-center justify-center w-full mt-8 px-6 py-3.5 text-sm font-semibold tracking-wide uppercase bg-primary text-primary-foreground hover:bg-forest-light rounded-lg transition-colors"
            >
              Publier une demande d'extra
            </Link>
          </div>

          <div className="bg-background p-8 lg:p-10 rounded-xl shadow-soft hover:shadow-card transition-all">
            <h3 className="text-xl font-serif font-bold text-foreground mb-6">
              Vous cherchez des missions ?
            </h3>
            <ul className="space-y-4">
              {[
                { icon: CalendarCheck, text: "Trouvez des missions près de chez vous" },
                { icon: Award, text: "Gagnez de l'expérience auprès de chefs professionnels" },
                { icon: Clock, text: "Flexibilité totale selon vos disponibilités" },
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                    <item.icon size={16} className="text-accent" />
                  </div>
                  <span className="text-sm text-muted-foreground leading-relaxed pt-1">{item.text}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/extras-jobs"
              className="inline-flex items-center justify-center w-full mt-8 px-6 py-3.5 text-sm font-semibold tracking-wide uppercase border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground rounded-lg transition-all"
            >
              Voir les missions disponibles
            </Link>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          {[
            { step: "1", title: "Le chef poste une annonce", desc: "Date, lieu, type de prestation" },
            { step: "2", title: "Les extras postulent", desc: "En quelques clics depuis leur profil" },
            { step: "3", title: "Confirmation", desc: "Le chef sélectionne et confirme" },
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center">
              <span className="w-12 h-12 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-sm font-bold mb-3">
                {item.step}
              </span>
              <h4 className="text-sm font-semibold text-foreground">{item.title}</h4>
              <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ExtrasSection;
