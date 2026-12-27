import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SiteLayout from "@/components/site/SiteLayout";
import PageHero from "@/components/site/PageHero";
import Recit from "@/components/site/Recit";
import type { Step } from "@/components/site/Steps";
import RequestForm from "@/components/site/RequestForm";
import Cadre from "@/components/site/Cadre";
import Cta from "@/components/site/Cta";
import { Phrase, Titre } from "@/components/site/Mots";
import Seo from "@/components/Seo";
import type { Profil } from "@/lib/siteRequest";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, OG_IMAGE_PATH, SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";
import brigade from "@/assets/site/brigade-large.jpg";
import chezSoi from "@/assets/site/chez-soi.jpg";
import commis from "@/assets/site/commis.jpg";
import dressage from "@/assets/site/dressage.jpg";
import renfort from "@/assets/site/renfort.jpg";

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  image: absoluteUrl(OG_IMAGE_PATH),
  email: "avotretable.chefadomicile@gmail.com",
  description: DEFAULT_DESCRIPTION,
  areaServed: [
    { "@type": "City", name: "Paris" },
    { "@type": "AdministrativeArea", name: "Île-de-France" },
  ],
};

const DOORS = [
  { to: "/#particuliers", title: "Je reçois chez moi", text: "Un chef pour un dîner, un anniversaire, une fête." },
  { to: "/entreprises", title: "Je reçois au travail", text: "Déjeuner d’équipe, repas client, cocktail." },
  { to: "/extras", title: "Je cherche des extras", text: "Cuisine, service, bar : du renfort pour vos prestations." },
];

const RECIT: [Step, Step, Step, Step] = [
  { title: "Vous décrivez", text: "La date, le lieu, le nombre de personnes, le budget. Quelques lignes suffisent." },
  { title: "Nous cherchons", text: "Nous contactons les chefs et les traiteurs qui correspondent à votre demande." },
  { title: "Vous choisissez", text: "Vous échangez avec la personne proposée et fixez les détails ensemble." },
  { title: "Vous recevez", text: "Le chef cuisine sur place. Vous profitez de vos invités." },
];

const Index = () => {
  const [profil, setProfil] = useState<Profil>("particulier");
  return (
    <SiteLayout>
      <Seo title={DEFAULT_TITLE} description={DEFAULT_DESCRIPTION} path="/" jsonLd={ORGANIZATION_JSON_LD} />

      <PageHero
        title={["Le bon chef,", "le bon extra,", "trouvé pour vous"]}
        text="Un repas à organiser ou une équipe à compléter, à Paris et en Île-de-France : dites-nous ce qu’il vous faut, nous cherchons."
        image={brigade}
        alt="Une brigade en tablier penchée sur le passe pendant un service"
        framing={["50% 30%", "24% 50%"]}
        placement="releve"
      >
        <Cta to="/#besoin" tone="creme">Décrire mon besoin</Cta>
      </PageHero>

      <section aria-label="Votre situation" className="site-largeur">
        <div className="portes">
          {DOORS.map((d) => (
            <Link key={d.to} to={d.to} className="porte">
              <span>
                <span className="site-h3 block">{d.title}</span>
                <span className="mt-2 block text-[1.0625rem] leading-normal">{d.text}</span>
              </span>
              <ArrowRight aria-hidden="true" strokeWidth={1.5} />
            </Link>
          ))}
        </div>
      </section>

      <section className="site-largeur py-[clamp(6rem,14vw,12rem)]">
        <Phrase>Organiser un repas peut vite devenir compliqué&nbsp;: chercher des idées de menu, passer des heures en cuisine, et ne pas profiter de ses invités. À Votre Table cherche pour vous.</Phrase>
      </section>

      <Recit heading="Un message, et nous cherchons pour vous" steps={RECIT} />

      <section id="particuliers" className="site-largeur site-section grid items-center gap-x-12 gap-y-11 md:grid-cols-2 lg:grid-cols-[1.15fr_1fr] lg:gap-x-24">
        <Cadre src={chezSoi} alt="Un chef en tablier rayé verse un filet d’huile sur une burrata" ratio="aspect-[5/6]" />
        <div className="revele flex flex-col items-start gap-6">
          <Titre>Chez vous, vous restez à table</Titre>
          <p className="site-texte">Le chef vient cuisiner chez vous un repas décidé ensemble&nbsp;: le nombre de convives, les goûts, les allergies, le budget.</p>
          <p className="site-texte">Vous ne payez aucuns frais de mise en relation.</p>
          <Cta to="/#besoin" onClick={() => setProfil("particulier")} className="mt-2">Organiser un repas</Cta>
        </div>
      </section>

      <section className="bande">
        <img src={dressage} alt="Un chef dresse une série d’assiettes de homard" loading="lazy" className="bande-photo -scale-x-100 object-[50%_78%]" />
        <div className="site-largeur flex min-h-[640px] items-end pb-14 pt-72 md:min-h-[620px] md:items-center md:py-24 lg:min-h-[760px]">
          <div className="flex flex-col items-start gap-6 px-5 xl:px-0 md:max-w-[480px] lg:max-w-[540px]">
            <Titre>Au bureau, un repas dont on reparle</Titre>
            <p className="site-texte">Un déjeuner d’équipe, un dîner avec des clients, un cocktail&nbsp;: nous cherchons le chef ou le traiteur qui correspond à votre lieu, votre date et votre budget.</p>
            <Cta to="/entreprises" tone="creme" className="mt-2">Organiser un repas d’entreprise</Cta>
          </div>
        </div>
      </section>

      <section className="fond-creme">
        <div className="site-largeur site-section grid items-center gap-x-12 gap-y-12 md:grid-cols-2 lg:gap-x-24">
          <div className="flex flex-col items-start gap-6">
            <Titre>Il vous manque quelqu’un pour un service&nbsp;?</Titre>
            <p className="site-texte">Chefs, traiteurs&nbsp;: donnez-nous la date, le lieu et le poste. Nous cherchons les profils, vous payez l’extra directement.</p>
            <div className="w-full border-y border-foreground/20 py-6">
              <p className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                <strong className="texte-pourpre whitespace-nowrap font-serif text-[clamp(3.75rem,8vw,7rem)] font-medium leading-none lining-nums">39 € HT</strong>
                <span className="text-xl">par extra</span>
              </p>
              <p className="mt-3">Besoins réguliers&nbsp;: pack et abonnement sur demande.</p>
            </div>
            <Cta to="/extras" className="mt-2">Demander un extra</Cta>
          </div>
          <Cadre src={renfort} alt="Un cuisinier tatoué, en bonnet et tablier, travaille sur une planche à découper" ratio="aspect-[5/6]" position="50% 30%" />
        </div>
      </section>

      <section className="site-largeur site-section">
        <Titre>Travailler avec nous</Titre>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:mt-14">
          <article className="tuile">
            <img src={brigade} alt="" loading="lazy" className="object-[92%_50%]" />
            <h3 className="font-serif text-[2rem] font-medium leading-tight">Vous êtes chef à domicile</h3>
            <p className="max-w-[40ch]">Présentez votre activité, vos spécialités et ce dont vous avez besoin pour avancer.</p>
            <Cta to="/devenir-chef" tone="creme" className="mt-3">Nous rejoindre</Cta>
          </article>
          <article className="tuile">
            <img src={commis} alt="" loading="lazy" className="object-[50%_20%]" />
            <h3 className="font-serif text-[2rem] font-medium leading-tight">Vous cherchez des missions</h3>
            <p className="max-w-[40ch]">Commis, service, bar, plonge&nbsp;: présentez-vous une fois, nous vous contactons quand une mission peut vous correspondre.</p>
            <Cta to="/devenir-extra" tone="creme" className="mt-3">Devenir extra</Cta>
          </article>
        </div>
      </section>

      <section id="besoin" className="fond-creme">
        <div className="site-largeur site-section grid items-start gap-x-16 gap-y-9 lg:grid-cols-[1fr_1.35fr]">
          <div>
            <Titre>Décrivez votre besoin</Titre>
            <p className="site-texte mt-5">Quelques lignes suffisent. Vous n’avez pas besoin de créer un compte.</p>
          </div>
          <div className="carte-form"><RequestForm profil={profil} onProfilChange={setProfil} /></div>
        </div>
      </section>
    </SiteLayout>
  );
};

export default Index;
