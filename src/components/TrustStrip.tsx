import { ShieldCheck, CreditCard, HeartHandshake, FileText } from "lucide-react";

const items = [
  {
    icon: ShieldCheck,
    title: "Profils examinés",
    text: "Les informations des chefs sont examinées avant leur mise en avant.",
  },
  {
    icon: CreditCard,
    title: "Paiement sécurisé",
    text: "Les paiements sont traités par une solution sécurisée.",
  },
  {
    icon: HeartHandshake,
    title: "Accompagnement personnalisé",
    text: "À Votre Table vous accompagne dans l'organisation de votre prestation.",
  },
  {
    icon: FileText,
    title: "Informations transparentes",
    text: "Prix, prestations et conditions sont présentés avant validation.",
  },
];

const TrustStrip = () => {
  return (
    <section aria-label="Nos engagements" className="bg-warm-cream border-y border-border/60">
      <div className="container mx-auto px-6 lg:px-12 py-10 lg:py-12">
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {items.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-4">
              <span className="flex-shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-xl bg-accent/10">
                <Icon size={20} className="text-accent" aria-hidden="true" />
              </span>
              <div>
                <p className="font-serif font-bold text-foreground text-base leading-tight">{title}</p>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default TrustStrip;
