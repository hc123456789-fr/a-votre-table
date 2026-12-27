import { Link } from "react-router-dom";
import SiteLayout from "@/components/site/SiteLayout";
import PageHero from "@/components/site/PageHero";
import Steps from "@/components/site/Steps";
import Questions from "@/components/site/Questions";
import TallyForm from "@/components/site/TallyForm";
import Cta from "@/components/site/Cta";
import { Titre } from "@/components/site/Mots";
import Seo from "@/components/Seo";
import renfort from "@/assets/site/renfort-large.jpg";

const STEPS = [
  { title: "Présentez-vous", text: "Vos métiers, votre expérience, vos disponibilités et le secteur où vous pouvez travailler." },
  { title: "Nous vous contactons", text: "Quand une mission peut vous correspondre, nous vous donnons la date, le lieu et le poste." },
  { title: "Vous décidez", text: "Vous échangez avec le chef ou le traiteur, puis vous acceptez ou non ses conditions." },
];

const QUESTIONS = [
  { q: "L’inscription est-elle payante ?", a: "Non. La mise en relation est facturée au chef ou au traiteur, jamais à l’extra." },
  { q: "Qui me paie ?", a: "Le chef ou le traiteur, directement, au montant convenu avec vous avant la mission." },
  { q: "Suis-je sûr d’avoir une mission ?", a: "Non. Nous vous contactons quand une demande correspond à vos métiers, à votre secteur et à vos disponibilités." },
  { q: "Dois-je envoyer un CV ?", a: "Oui, le formulaire vous le demande (10 Mo maximum)." },
];

const DevenirExtra = () => (
  <SiteLayout>
    <Seo
      title="Devenir extra en cuisine ou en salle à Paris — À Votre Table"
      description="Commis, service, bar ou plonge : présentez-vous et recevez des propositions de missions d’extra à Paris et en Île-de-France. Inscription gratuite."
      path="/devenir-extra"
    />
    <PageHero
      title="Envie de missions en cuisine ou en salle ?"
      text="Rejoignez les équipes de chefs et de traiteurs pour des dîners privés, des réceptions et des événements, à Paris et en Île-de-France."
      image={renfort}
      alt="Un cuisinier tatoué, en bonnet et tablier, travaille sur une planche à découper"
      framing={["50% 22%", "50% 28%"]}
    >
      <Cta to="/devenir-extra#candidature" tone="creme">Proposer ma candidature</Cta>
    </PageHero>

    <Steps heading="Vous vous présentez une fois, nous pensons à vous" steps={STEPS} />

    <section id="candidature" className="fond-creme">
      <div className="site-largeur site-section">
        <div className="mx-auto max-w-[860px]">
          <Titre>Votre candidature</Titre>
          <p className="site-texte mt-5 !max-w-[62ch]">L’inscription est gratuite et se fait sans créer de compte. N’indiquez ni numéro de sécurité sociale, ni coordonnées bancaires, ni information sur votre santé, dans le formulaire comme dans votre CV.</p>
          <p className="mt-3 text-base">Voir la <Link to="/confidentialite" className="underline underline-offset-4">politique de confidentialité</Link>.</p>
          <div className="carte-form mt-10"><TallyForm formId="nGMLJp" title="Formulaire de candidature extra" /></div>
        </div>
      </div>
    </section>

    <section className="site-largeur site-section grid items-start gap-x-24 gap-y-9 lg:grid-cols-2">
      <div>
        <Titre>Vos questions</Titre>
        <p className="site-texte mt-6">Vous êtes chef ou traiteur et vous cherchez du renfort&nbsp;? <Link to="/extras" className="font-semibold underline underline-offset-4">Demandez un extra</Link>.</p>
      </div>
      <Questions items={QUESTIONS} />
    </section>
  </SiteLayout>
);

export default DevenirExtra;
