import SiteLayout from "@/components/site/SiteLayout";
import PageHero from "@/components/site/PageHero";
import Steps from "@/components/site/Steps";
import Questions from "@/components/site/Questions";
import TallyForm from "@/components/site/TallyForm";
import Cta from "@/components/site/Cta";
import Cadre from "@/components/site/Cadre";
import { Titre } from "@/components/site/Mots";
import Seo from "@/components/Seo";
import dressage from "@/assets/site/dressage.jpg";
import assiettes from "@/assets/site/assiettes.jpg";

const FORMATS = [
  { title: "Déjeuner d’équipe ou de direction", text: "Un repas servi sur votre lieu de travail, à l’heure qui convient à votre réunion." },
  { title: "Cocktail et soirée d’entreprise", text: "Pièces salées et sucrées, buffet ou animation culinaire devant vos invités." },
  { title: "Séminaire et journée de travail", text: "Petit-déjeuner, déjeuner et pauses pensés comme un ensemble." },
  { title: "Atelier de cuisine en équipe", text: "Vos collaborateurs cuisinent avec un chef, puis partagent le repas." },
  { title: "Réception de clients ou de partenaires", text: "Un repas servi à table, avec un menu choisi pour vos invités." },
];

const STEPS = [
  { title: "Décrivez votre événement", text: "Date, lieu, nombre de convives, budget et contraintes alimentaires. Le formulaire suffit pour commencer." },
  { title: "Nous cherchons pour vous", text: "Nous contactons les chefs et traiteurs qui conviennent à votre événement." },
  { title: "Vous validez", text: "Vous retenez un chef, puis vous réglez ensemble le menu, le service et le prix." },
  { title: "Recevez vos invités", text: "Le chef prépare et réalise la prestation sur place, selon ce qui a été convenu." },
];

const QUESTIONS = [
  { q: "Mon entreprise paie-t-elle des frais à À Votre Table ?", a: "Non. La mise en relation est sans frais pour vous. Notre commission est facturée au chef ou au traiteur." },
  { q: "Où intervenez-vous ?", a: "À Paris et en Île-de-France." },
  { q: "Nos bureaux n’ont pas de cuisine. Est-ce possible ?", a: "Précisez-le dans votre demande. Nous en tenons compte dans le choix des chefs et du format de repas." },
  { q: "Pouvez-vous tenir compte des régimes alimentaires ?", a: "Oui, indiquez-les dès la demande pour que le chef les intègre à son menu : végétarien, vegan, sans gluten, sans lactose, halal ou casher." },
];

const Entreprises = () => (
  <SiteLayout>
    <Seo
      title="Chef et traiteur pour entreprises à Paris — À Votre Table"
      description="Déjeuner d’équipe, cocktail, séminaire ou réception de clients : décrivez votre événement, nous cherchons le chef ou le traiteur qui convient, à Paris et en Île-de-France."
      path="/entreprises"
    />
    <PageHero
      title="Un chef pour vos événements professionnels"
      text="Déjeuner de direction, cocktail ou séminaire : décrivez-nous votre événement. Nous cherchons le chef ou le traiteur qui convient."
      image={dressage}
      alt="Un chef dresse une série d’assiettes de homard"
      framing={["50% 60%", "40% 65%"]}
    >
      <Cta to="/entreprises#demande" tone="creme">Décrire mon événement</Cta>
    </PageHero>

    <section className="site-largeur site-section grid items-start gap-x-12 gap-y-11 md:grid-cols-2 lg:gap-x-24">
      <div>
        <Titre>Du déjeuner d’équipe à la réception de clients</Titre>
        <ul className="mt-9 border-b border-foreground/25">
          {FORMATS.map((f) => (
            <li key={f.title} className="ligne border-t border-foreground/20 py-5">
              <h3 className="site-h3">{f.title}</h3>
              <p className="mt-1">{f.text}</p>
            </li>
          ))}
        </ul>
      </div>
      <Cadre src={assiettes} alt="Une main gantée termine le dressage d’une assiette" ratio="aspect-[5/6]" className="lg:sticky lg:top-24" />
    </section>

    <section className="fond-pourpre">
      <div className="site-largeur site-section grid items-center gap-x-24 gap-y-6 lg:grid-cols-[auto_1fr]">
        <p className="whitespace-nowrap font-serif text-[clamp(6rem,14vw,11rem)] font-medium leading-none lining-nums">0 €</p>
        <div>
          <Titre>de frais de mise en relation pour votre entreprise</Titre>
          <p className="site-texte mt-5">Vous payez la prestation du chef ou du traiteur. Notre commission est à la charge du chef&nbsp;: elle ne s’ajoute pas à votre facture.</p>
        </div>
      </div>
    </section>

    <Steps heading="Vous nous parlez du projet, nous trouvons le chef" steps={STEPS} />

    <section id="demande" className="fond-creme">
      <div className="site-largeur site-section grid items-start gap-x-24 gap-y-9 lg:grid-cols-2">
        <div>
          <Titre>Parlez-nous de votre événement</Titre>
          <p className="site-texte mt-5">Plus votre demande est précise, plus les chefs proposés seront adaptés.</p>
          <h3 className="mt-8 font-sans text-lg font-semibold">À préparer si vous le pouvez</h3>
          <ul className="mt-3 max-w-[46ch] list-disc space-y-2 pl-5">
            <li>Une cuisine ou un point d’eau est-il disponible sur place&nbsp;?</li>
            <li>Faut-il prévoir le service, la vaisselle ou les boissons&nbsp;?</li>
            <li>Y a-t-il des horaires ou des règles d’accès au bâtiment&nbsp;?</li>
          </ul>
        </div>
        <div className="carte-form"><TallyForm formId="e5Lqgx" title="Formulaire de demande" profil="Entreprise" /></div>
      </div>
    </section>

    <section className="site-largeur site-section grid items-start gap-x-24 gap-y-9 lg:grid-cols-2">
      <Titre>Vos questions</Titre>
      <Questions items={QUESTIONS} />
    </section>
  </SiteLayout>
);

export default Entreprises;
