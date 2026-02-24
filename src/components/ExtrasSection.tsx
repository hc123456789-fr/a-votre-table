import { Users, Briefcase, Clock, Search, Award, CalendarCheck } from "lucide-react";
import extrasImage from "@/assets/extras-kitchen.jpg";

const ExtrasSection = () => {
  return (
    <section id="extras" className="py-24 lg:py-32 bg-secondary">
      <div className="container mx-auto px-6 lg:px-12">
        {/* Header with image */}
        <div className="relative overflow-hidden mb-16 aspect-[21/9] max-h-[360px]">
          <img
            src={extrasImage}
            alt="Équipe en cuisine professionnelle"
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-foreground/50 flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-3xl lg:text-4xl font-serif font-medium text-primary-foreground tracking-tight">
                Besoin d'aide pour vos prestations ?
              </h2>
              <p className="mt-3 text-primary-foreground/80 text-sm max-w-lg mx-auto">
                Connectez-vous avec des étudiants et professionnels motivés pour vos événements.
              </p>
            </div>
          </div>
        </div>

        {/* Two columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {/* For Chefs */}
          <div className="bg-background p-8 lg:p-10 shadow-soft">
            <h3 className="text-xl font-serif font-medium text-foreground mb-6">
              Vous êtes chef ?
            </h3>
            <ul className="space-y-4">
              {[
                { icon: Users, text: "Accédez à un réseau d'extras qualifiés" },
                { icon: Briefcase, text: "Postez vos besoins en quelques clics" },
                { icon: Search, text: "Sélectionnez les profils adaptés à votre prestation" },
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <item.icon size={18} strokeWidth={1.5} className="mt-0.5 text-muted-foreground shrink-0" />
                  <span className="text-sm text-muted-foreground">{item.text}</span>
                </li>
              ))}
            </ul>
            <a
              href="#"
              className="inline-flex items-center justify-center w-full mt-8 px-6 py-3 text-sm font-medium tracking-wide uppercase bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Publier une demande d'extra
            </a>
          </div>

          {/* For Extras */}
          <div className="bg-background p-8 lg:p-10 shadow-soft">
            <h3 className="text-xl font-serif font-medium text-foreground mb-6">
              Vous cherchez des extras ?
            </h3>
            <ul className="space-y-4">
              {[
                { icon: CalendarCheck, text: "Trouvez des missions près de chez vous" },
                { icon: Award, text: "Gagnez de l'expérience auprès de chefs professionnels" },
                { icon: Clock, text: "Flexibilité totale selon vos disponibilités" },
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <item.icon size={18} strokeWidth={1.5} className="mt-0.5 text-muted-foreground shrink-0" />
                  <span className="text-sm text-muted-foreground">{item.text}</span>
                </li>
              ))}
            </ul>
            <a
              href="#"
              className="inline-flex items-center justify-center w-full mt-8 px-6 py-3 text-sm font-medium tracking-wide uppercase border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              Créer mon profil extra
            </a>
          </div>
        </div>

        {/* Mini how it works */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          {[
            { step: "1", title: "Le chef poste une annonce", desc: "Date, lieu, type de prestation" },
            { step: "2", title: "Les extras postulent", desc: "En quelques clics depuis leur profil" },
            { step: "3", title: "Confirmation", desc: "Le chef sélectionne et confirme" },
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center">
              <span className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-sm font-medium text-foreground mb-3">
                {item.step}
              </span>
              <h4 className="text-sm font-medium text-foreground">{item.title}</h4>
              <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ExtrasSection;
