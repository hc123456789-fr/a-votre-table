import SiteLayout, { TitleBand } from "@/components/site/SiteLayout";
import Steps from "@/components/site/Steps";
import Cta from "@/components/site/Cta";
import { Titre } from "@/components/site/Mots";
import Seo from "@/components/Seo";

const REPAS = [
  { title: "Décrivez votre repas", text: "La date, la ville, le nombre de convives, vos envies, les allergies et votre budget." },
  { title: "Nous cherchons le chef", text: "Nous contactons les chefs et traiteurs qui correspondent à votre demande." },
  { title: "Vous réglez les détails", text: "Menu, courses, service, vaisselle, prix : tout se décide avec le chef retenu." },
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
    <TitleBand title="Comment ça marche" intro="Vous envoyez une demande, nous cherchons la bonne personne." />
    <Steps heading="Pour organiser un repas" steps={REPAS} />
    <div className="fond-creme"><Steps heading="Pour trouver un extra" steps={EXTRAS} /></div>
    <section className="site-largeur site-section flex flex-col items-start gap-7">
      <Titre>Par où commencer&nbsp;?</Titre>
      <div className="flex flex-wrap gap-4">
        <Cta to="/#besoin">Décrire mon besoin</Cta>
        <Cta to="/faq" tone="contour">Lire les questions fréquentes</Cta>
      </div>
    </section>
  </SiteLayout>
);

export default HowItWorksPage;
