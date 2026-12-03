import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import { CalendarDays, UserSearch, Wine, ChefHat, Briefcase, CheckCircle } from "lucide-react";
import Seo from "@/components/Seo";

const clientSteps = [
  { icon: CalendarDays, title: "Choisissez votre date", desc: "Indiquez quand vous recevez, combien vous serez, et vos envies du moment." },
  { icon: UserSearch, title: "Trouvez votre chef", desc: "Parcourez les profils, comparez les menus et les tarifs par personne." },
  { icon: Wine, title: "Profitez à fond", desc: "Votre chef cuisine chez vous selon le menu choisi ; les services inclus sont précisés sur sa fiche. Vous profitez de vos invités." },
];

const chefSteps = [
  { icon: ChefHat, title: "Créez votre profil", desc: "Présentez vos spécialités, vos menus et votre expérience. Montrez qui vous êtes." },
  { icon: CheckCircle, title: "Recevez des demandes", desc: "Les clients vous contactent. Vous acceptez ou déclinez selon vos disponibilités." },
  { icon: Briefcase, title: "Trouvez des extras", desc: "Besoin de renfort ? Publiez une mission et trouvez un extra qualifié en quelques clics." },
];

const HowItWorksPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Seo
        title="Comment ça marche — Réserver un chef à domicile | À Votre Table"
        description="Choisissez votre chef et votre menu, votre carte est simplement bloquée, puis débitée uniquement si le chef accepte. Le fonctionnement d’À Votre Table, étape par étape."
        path="/comment-ca-marche"
      />
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="text-center max-w-2xl mx-auto">
            <p className="eyebrow mb-3">Mode d'emploi</p>
            <h1 className="text-4xl lg:text-5xl font-serif font-bold text-foreground tracking-tight">
              Comment ça marche ?
            </h1>
            <p className="mt-4 text-muted-foreground text-base">
              Que vous soyez client, chef ou extra — c'est simple, rapide et convivial.
            </p>
          </div>

          {/* Client flow */}
          <div className="mt-20 max-w-4xl mx-auto">
            <h2 className="text-2xl font-serif font-bold text-foreground mb-8 text-center">🍽️ Pour les clients</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {clientSteps.map((step, i) => (
                <div key={i} className="bg-card p-7 rounded-2xl shadow-soft text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-accent/10 rounded-xl mb-4 text-accent">
                    <step.icon size={24} strokeWidth={1.5} />
                  </div>
                  <h3 className="text-lg font-serif font-bold text-foreground mb-2">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link
                to="/chefs"
                className="inline-flex items-center justify-center px-8 py-3.5 text-sm font-semibold btn-brand-olive rounded-xl"
              >
                Trouver un chef
              </Link>
            </div>
          </div>

          {/* Chef flow */}
          <div className="mt-20 max-w-4xl mx-auto">
            <h2 className="text-2xl font-serif font-bold text-foreground mb-8 text-center">🍳 Pour les chefs & extras</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {chefSteps.map((step, i) => (
                <div key={i} className="bg-card p-7 rounded-2xl shadow-soft text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-accent/10 rounded-xl mb-4 text-accent">
                    <step.icon size={24} strokeWidth={1.5} />
                  </div>
                  <h3 className="text-lg font-serif font-bold text-foreground mb-2">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link
                to="/auth/signup"
                className="inline-flex items-center justify-center px-8 py-3.5 text-sm font-semibold bg-primary text-primary-foreground hover:bg-charcoal-light rounded-xl transition-colors"
              >
                Rejoindre la plateforme
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default HowItWorksPage;
