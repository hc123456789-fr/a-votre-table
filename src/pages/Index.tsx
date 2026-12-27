import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SiteLayout from "@/components/site/SiteLayout";
import PageHero from "@/components/site/PageHero";
import Steps from "@/components/site/Steps";
import RequestForm from "@/components/site/RequestForm";
import Seo from "@/components/Seo";
import type { Profil } from "@/lib/siteRequest";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, OG_IMAGE_PATH, SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";
import brigade from "@/assets/site/brigade.jpg";
import chezSoi from "@/assets/site/chez-soi.jpg";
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
  { to: "/extras", title: "Je cherche des extras", text: "Cuisine, service, bar : du renfort pour vos prestations." },
];

const STEPS = [
  { title: "Vous décrivez", text: "La date, le lieu, le nombre de personnes, le budget." },
  { title: "Nous cherchons", text: "Nous contactons les chefs ou les extras qui correspondent." },
  { title: "Vous choisissez", text: "Vous échangez avec la personne proposée et fixez les détails ensemble." },
];

const Index = () => {
  const [profil, setProfil] = useState<Profil>("particulier");
  return (
    <SiteLayout>
      <Seo title={DEFAULT_TITLE} description={DEFAULT_DESCRIPTION} path="/" jsonLd={ORGANIZATION_JSON_LD} />

      <PageHero
        title={<>Le bon chef,<br />le bon extra,<br /><span className="whitespace-nowrap">trouvé pour vous</span></>}
        text="Un repas à organiser ou une équipe à compléter, à Paris et en Île-de-France : dites-nous ce qu’il vous faut, nous cherchons."
        image={brigade}
        alt="Une brigade en tablier penchée sur le passe pendant un service"
        imagePosition="18% 50%"
      >
        <Link to="/#besoin" className="btn-site btn-creme">Décrire mon besoin</Link>
      </PageHero>

      <section aria-label="Votre situation" className="fond-creme">
        <div className="site-largeur grid lg:grid-cols-3 lg:gap-x-12">
          {DOORS.map((d, i) => (
            <Link key={d.to} to={d.to} className={`group flex items-start justify-between gap-4 py-8 ${i ? "border-t border-foreground/20 lg:border-t-0" : ""}`}>
              <span>
                <span className="site-h3 texte-pourpre block">{d.title}</span>
                <span className="mt-2 block text-[1.0625rem] leading-normal">{d.text}</span>
              </span>
              <ArrowRight aria-hidden="true" strokeWidth={1.5} className="mt-1 shrink-0 text-accent transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </section>

      <section id="particuliers" className="site-largeur site-section grid items-center gap-x-24 gap-y-11 lg:grid-cols-2">
        <img src={chezSoi} alt="Un chef en tablier rayé verse un filet d’huile sur une burrata" loading="lazy" className="aspect-[5/6] w-full object-cover" />
        <div className="flex flex-col items-start gap-6">
          <h2 className="site-h2">Chez vous, vous restez à table</h2>
          <p className="site-texte">Le chef vient cuisiner chez vous un repas décidé ensemble : le nombre de convives, les goûts, les allergies, le budget.</p>
          <p className="site-texte">Vous ne payez aucuns frais de mise en relation.</p>
          <Link to="/#besoin" onClick={() => setProfil("particulier")} className="btn-site btn-pourpre">Organiser un repas</Link>
        </div>
      </section>

      <section className="fond-creme">
        <div className="site-largeur site-section grid items-center gap-x-24 gap-y-11 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-6">
            <h2 className="site-h2">Au bureau, un repas dont on reparle</h2>
            <p className="site-texte">Un déjeuner d’équipe, un dîner avec des clients, un cocktail : nous cherchons le chef ou le traiteur qui correspond à votre lieu, votre date et votre budget.</p>
            <Link to="/entreprises" className="btn-site btn-pourpre">Organiser un repas d’entreprise</Link>
          </div>
          <img src={dressage} alt="Un chef dresse une série d’assiettes de homard" loading="lazy" className="aspect-square w-full object-cover object-[40%_70%]" />
        </div>
      </section>

      <section className="fond-pourpre">
        <div className="site-largeur site-section grid items-center gap-x-24 gap-y-12 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-6">
            <h2 className="site-h2">Il vous manque quelqu’un pour un service ?</h2>
            <p className="site-texte">Chefs, traiteurs : donnez-nous la date, le lieu et le poste. Nous cherchons les profils, vous payez l’extra directement.</p>
            <div className="w-full border-y border-background/35 py-6">
              <p className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                <strong className="whitespace-nowrap font-serif text-[clamp(3.75rem,7vw,5.75rem)] font-medium leading-none lining-nums">39 € HT</strong>
                <span className="text-xl">par extra</span>
              </p>
              <p className="mt-3">Besoins réguliers : pack et abonnement sur demande.</p>
            </div>
            <Link to="/extras" className="btn-site btn-creme">Demander un extra</Link>
          </div>
          <img src={renfort} alt="Un cuisinier tatoué, en bonnet et tablier, travaille sur une planche à découper" loading="lazy" className="aspect-[5/6] w-full object-cover object-[50%_30%]" />
        </div>
      </section>

      <section className="site-largeur site-section grid items-end gap-x-24 gap-y-7 lg:grid-cols-2">
        <div>
          <h2 className="site-h2">Vous cherchez des missions ?</h2>
          <p className="site-texte mt-5">Commis, service, bar, plonge : présentez-vous une fois, nous vous contactons quand une mission peut vous correspondre.</p>
        </div>
        <div className="lg:justify-self-end">
          <Link to="/devenir-extra" className="btn-site btn-pourpre">Devenir extra</Link>
        </div>
      </section>

      <div className="fond-creme"><Steps heading="Un message, et nous cherchons pour vous" steps={STEPS} /></div>

      <section id="besoin">
        <div className="site-largeur site-section grid items-start gap-x-24 gap-y-9 lg:grid-cols-2">
          <div>
            <h2 className="site-h2">Décrivez votre besoin</h2>
            <p className="site-texte mt-5">Quelques lignes suffisent. Vous n’avez pas besoin de créer un compte.</p>
          </div>
          <RequestForm profil={profil} onProfilChange={setProfil} />
        </div>
      </section>
    </SiteLayout>
  );
};

export default Index;
