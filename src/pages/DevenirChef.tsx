import { Link } from "react-router-dom";
import SiteLayout from "@/components/site/SiteLayout";
import PageHero from "@/components/site/PageHero";
import Steps from "@/components/site/Steps";
import Questions from "@/components/site/Questions";
import TallyForm from "@/components/site/TallyForm";
import Cta from "@/components/site/Cta";
import { Titre } from "@/components/site/Mots";
import Seo from "@/components/Seo";
import chezSoi from "@/assets/site/burrata-large.jpg";

const STEPS = [
  { title: "Présentez-vous", text: "Votre activité, vos spécialités, votre ville et ce que vous aimeriez déléguer." },
  { title: "Nous échangeons", text: "Nous lisons vos réponses et nous revenons vers vous pour faire connaissance." },
  { title: "Vous décidez", text: "Quand une demande peut vous correspondre, vous choisissez de l’accepter ou non." },
];

const QUESTIONS = [
  { q: "L’inscription est-elle payante ?", a: "Non. Notre commission s’applique seulement quand nous vous apportons un client." },
  { q: "Suis-je sûr de recevoir des demandes ?", a: "Non. Nous vous contactons quand une demande correspond à votre cuisine, à votre secteur et à vos disponibilités." },
  { q: "Où se passent les prestations ?", a: "À Paris et en Île-de-France." },
];

const DevenirChef = () => (
  <SiteLayout>
    <Seo
      title="Chef à domicile à Paris : rejoignez À Votre Table"
      description="Vous êtes chef à domicile à Paris ou en Île-de-France ? Présentez votre activité et recevez les demandes qui vous correspondent. Inscription gratuite."
      path="/devenir-chef"
    />
    <PageHero
      title="Vous êtes chef à domicile ? Rejoignez-nous"
      text="Nous cherchons des clients et des extras pour les chefs, à Paris et en Île-de-France. Présentez-nous votre activité."
      image={chezSoi}
      alt="Un chef en tablier rayé verse un filet d’huile sur une burrata"
      framing={["50% 38%", "50% 20%"]}
      placement="droite"
    >
      <Cta to="/devenir-chef#candidature" tone="creme">Présenter mon activité</Cta>
    </PageHero>

    <Steps heading="Vous cuisinez, nous cherchons les clients" steps={STEPS} />

    <section id="candidature" className="fond-creme">
      <div className="site-largeur site-section">
        <div className="mx-auto max-w-[860px]">
          <Titre>Votre activité</Titre>
          <p className="site-texte mt-5 !max-w-[62ch]">L’inscription est gratuite et se fait sans créer de compte. N’indiquez ni numéro de sécurité sociale, ni coordonnées bancaires, ni information sur votre santé.</p>
          <p className="mt-3 text-base">Voir la <Link to="/confidentialite" className="underline underline-offset-4">politique de confidentialité</Link>.</p>
          <div className="carte-form mt-10"><TallyForm formId="3EplEA" title="Formulaire d’inscription chef" /></div>
        </div>
      </div>
    </section>

    <section className="site-largeur site-section grid items-start gap-x-24 gap-y-9 lg:grid-cols-2">
      <div>
        <Titre>Vos questions</Titre>
        <p className="site-texte mt-6">Il vous manque quelqu’un pour un service&nbsp;? <Link to="/extras" className="font-semibold underline underline-offset-4">Demandez un extra</Link>.</p>
      </div>
      <Questions items={QUESTIONS} />
    </section>
  </SiteLayout>
);

export default DevenirChef;
