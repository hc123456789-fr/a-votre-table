import { Link } from "react-router-dom";
import SiteLayout from "@/components/site/SiteLayout";
import Steps from "@/components/site/Steps";
import Seo from "@/components/Seo";

const REPAS = [
  { title: "Décrivez votre repas", text: "La date, la ville, le nombre de convives, vos envies, les allergies et votre budget." },
  { title: "Nous cherchons le chef", text: "Nous contactons les chefs et traiteurs qui correspondent à votre demande." },
  { title: "Vous réglez les détails", text: "Menu, courses, service, vaisselle, prix : tout se décide avec le chef retenu." },
  { title: "Vous recevez", text: "Le chef cuisine sur place. Vous profitez de vos invités." },
];
const EXTRAS = [
  { title: "Décrivez la mission", text: "Le poste, la date, les horaires, le lieu et la rémunération que vous proposez." },
  { title: "Nous cherchons les profils", text: "Nous vous présentons des extras disponibles qui correspondent à votre besoin." },
  { title: "Vous choisissez", text: "Vous validez les conditions avec l’extra et vous le payez directement." },
];

const HowItWorksPage = () => (
  <SiteLayout>
    <Seo
      title="Comment ça marche — À Votre Table"
      description="Vous décrivez votre repas ou la mission à pourvoir, nous cherchons le chef, le traiteur ou l’extra qui convient. Le fonctionnement d’À Votre Table, étape par étape."
      path="/comment-ca-marche"
    />
    <div className="fond-pourpre">
      <div className="site-largeur py-16 lg:py-20">
        <h1 className="site-h1">Comment ça marche</h1>
        <p className="site-texte mt-5">Vous envoyez une demande, nous cherchons la bonne personne.</p>
      </div>
    </div>
    <Steps heading="Pour organiser un repas" steps={REPAS} />
    <div className="fond-creme"><Steps heading="Pour trouver un extra" steps={EXTRAS} /></div>
    <section className="site-largeur site-section flex flex-col items-start gap-7">
      <h2 className="site-h2">Par où commencer ?</h2>
      <div className="flex flex-wrap gap-4">
        <Link to="/#besoin" className="btn-site btn-pourpre">Décrire mon besoin</Link>
        <Link to="/faq" className="btn-site border border-accent text-accent">Lire les questions fréquentes</Link>
      </div>
    </section>
  </SiteLayout>
);

export default HowItWorksPage;
