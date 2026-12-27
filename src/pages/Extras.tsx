import { useState } from "react";
import { Link } from "react-router-dom";
import SiteLayout from "@/components/site/SiteLayout";
import PageHero from "@/components/site/PageHero";
import Steps from "@/components/site/Steps";
import Questions from "@/components/site/Questions";
import RequestForm from "@/components/site/RequestForm";
import Cta from "@/components/site/Cta";
import Cadre from "@/components/site/Cadre";
import { Titre } from "@/components/site/Mots";
import Seo from "@/components/Seo";
import { extrasPricing } from "@/lib/extrasPricing";
import brigade from "@/assets/site/brigade-large.jpg";
import commis from "@/assets/site/commis.jpg";

const POSTES = [
  { title: "Commis", text: "Préparation et envoi aux côtés du chef." },
  { title: "Mise en place", text: "Préparations en amont et installation du poste." },
  { title: "Service en salle", text: "Accueil, service à table ou au buffet." },
  { title: "Bar", text: "Boissons et cocktails pendant la réception." },
  { title: "Plonge", text: "Vaisselle, matériel et remise en ordre." },
];

const STEPS = [
  { title: "Décrivez la mission", text: "Le poste, la date, les horaires, le lieu et la rémunération que vous proposez." },
  { title: "Nous cherchons les profils", text: "Nous vous présentons des extras disponibles qui correspondent à votre besoin." },
  { title: "Vous choisissez", text: "Vous échangez avec l’extra et vous validez ensemble les conditions de la mission." },
  { title: "La mission a lieu", text: "Vous payez l’extra directement. Nous facturons la mise en relation selon votre formule." },
];

const FORMULES = [
  { title: "À l’unité", price: "39 € HT", unit: "par extra et par mission", text: "Pour un renfort de temps en temps. Vous êtes facturé une fois la mission réalisée." },
  { title: "Pack, sur demande", price: "32 € HT", unit: "par extra", text: "Pour un événement ou une saison qui demande plusieurs extras. Nous fixons la quantité ensemble." },
  { title: "Abonnement, sur demande", price: "19 € HT", unit: "par extra, plus 49 € HT par mois", text: "Pour un besoin régulier. À partir de 3 extras dans le mois, il revient moins cher que le tarif à l’unité." },
];

const QUESTIONS = [
  { q: "Quand suis-je facturé ?", a: "À l’unité, une fois la mission réalisée. Pour un pack ou un abonnement, nous convenons des modalités avec vous." },
  { q: "Qui paie l’extra ?", a: "Vous, directement, au montant convenu ensemble avant la mission." },
  { q: "Dans quelle zone cherchez-vous des extras ?", a: "À Paris et en Île-de-France. Indiquez la ville de la mission dans votre demande." },
];

const euros = (n: number) => `${n.toLocaleString("fr-FR")} € HT`;

const Extras = () => {
  const [n, setN] = useState(1);
  const price = extrasPricing(n);
  return (
    <SiteLayout>
      <Seo
        title="Trouver un extra en cuisine ou en salle à Paris — À Votre Table"
        description="Commis, service, bar ou plonge : décrivez votre mission, nous cherchons l’extra. 39 € HT par extra et par mission, à Paris et en Île-de-France."
        path="/extras"
      />
      <PageHero
        title="Du renfort pour votre prochaine prestation"
        text="Il vous manque un commis, un serveur ou un plongeur ? Dites-nous quand et où, nous cherchons l’extra qu’il vous faut."
        image={brigade}
        alt="Une brigade en tablier penchée sur le passe pendant un service"
        framing={["50% 30%", "24% 50%"]}
        placement="releve"
      >
        <Cta to="/extras#demande" tone="creme">Demander un extra</Cta>
        <Link to="/extras#tarif" className="lien-trace">Voir les tarifs</Link>
      </PageHero>

      <section className="site-largeur site-section grid items-start gap-x-12 gap-y-11 md:grid-cols-2 lg:gap-x-24">
        <Cadre src={commis} alt="Un cuisinier en tablier rayé émince des oignons" ratio="aspect-[5/6]" />
        <div>
          <Titre>En cuisine, en salle ou à la plonge</Titre>
          <ul className="mt-9 border-b border-foreground/25">
            {POSTES.map((p) => (
              <li key={p.title} className="ligne grid gap-x-8 gap-y-1 border-t border-foreground/20 py-5 lg:grid-cols-2">
                <h3 className="site-h3">{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="tarif" className="fond-pourpre">
        <div className="site-largeur site-section">
          <Titre className="max-w-[18ch]">Un besoin ponctuel ou des extras toute l’année</Titre>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {FORMULES.map((f, i) => (
              <div key={f.title} className={`formule ${i ? "" : "formule-principale"}`}>
                <h3 className="text-xl font-semibold !font-sans">{f.title}</h3>
                <p className="mt-5 whitespace-nowrap font-serif text-[clamp(2.5rem,4.6vw,4.25rem)] font-medium leading-none lining-nums">{f.price}</p>
                <p className="mt-3 text-xl">{f.unit}</p>
                <p className="mt-5">{f.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-12 max-w-[62ch]">Ces tarifs couvrent la mise en relation. Vous convenez de la rémunération avec l’extra et vous la lui versez directement.</p>
        </div>
      </section>

      <Steps heading="Vous décrivez la mission, nous cherchons l’extra" steps={STEPS} />

      <section id="demande" className="fond-creme">
        <div className="site-largeur site-section grid items-start gap-x-24 gap-y-9 lg:grid-cols-2">
          <div>
            <Titre>Demandez un extra</Titre>
            <p className="site-texte mt-5">Décrivez votre besoin. Vous n’avez pas besoin de créer un compte.</p>
            <div aria-live="polite" className="mt-9 max-w-[440px] border-b border-foreground/25">
              <p className="pb-4 font-semibold">Pour {n} extra{n > 1 ? "s" : ""} dans le mois</p>
              <p className="flex justify-between gap-6 border-t border-foreground/25 py-4"><span>À l’unité</span><span className="font-semibold tabular-nums">{euros(price.unite)}</span></p>
              <p className="flex justify-between gap-6 border-t border-foreground/25 py-4"><span>Avec l’abonnement</span><span className="font-semibold tabular-nums">{euros(price.abonnement)}</span></p>
            </div>
            <p className="mt-4 max-w-[440px] text-base">Hors rémunération des extras. Le pack se chiffre avec vous.</p>
          </div>
          <div className="carte-form"><RequestForm profil="extra" onExtrasChange={setN} /></div>
        </div>
      </section>

      <section className="site-largeur site-section grid items-start gap-x-24 gap-y-9 lg:grid-cols-2">
        <div>
          <Titre>Vos questions</Titre>
          <p className="site-texte mt-6">Vous êtes extra&nbsp;? <Link to="/devenir-extra" className="font-semibold underline underline-offset-4">Proposez votre candidature</Link> : nous vous contactons quand une mission vous correspond.</p>
        </div>
        <Questions items={QUESTIONS} />
      </section>
    </SiteLayout>
  );
};

export default Extras;
