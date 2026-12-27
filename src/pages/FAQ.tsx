import { TextPage } from "@/components/site/SiteLayout";
import Questions from "@/components/site/Questions";
import Seo from "@/components/Seo";

const QUESTIONS = [
  { q: "Comment ça marche ?", a: "Vous décrivez votre projet dans le formulaire : date, lieu, nombre de convives, envies et budget. Nous cherchons un chef ou un traiteur adapté et revenons vers vous." },
  { q: "Combien ça coûte ?", a: "Le prix dépend du menu, du nombre de convives et du service souhaité. La mise en relation est gratuite pour vous." },
  { q: "Comment se passe le paiement ?", a: "Aucun paiement ne se fait sur ce site." },
  { q: "Puis-je annuler ?", a: "Oui. L’annulation est gratuite jusqu’à 48 h avant la prestation. À moins de 48 h, 30 % du montant reste dû. Pour annuler, écrivez-nous à avotretable.chefadomicile@gmail.com." },
  { q: "Intervenez-vous pour les entreprises ?", a: "Oui, à Paris et en Île-de-France, pour vos repas, cocktails et réceptions. Décrivez votre besoin dans le formulaire." },
  { q: "Je suis chef ou traiteur : comment trouver un extra ?", a: "Indiquez-nous la date, le lieu, les horaires et le métier recherché. Nous cherchons les profils. La mise en relation coûte 39 € HT par extra, pour chaque mission réalisée. La rémunération de l’extra s’y ajoute." },
  { q: "Je suis chef : quelle est votre commission ?", a: "15 % HT du montant de la prestation, quand nous vous apportons un client. Elle vous est facturée. Le client ne paie aucuns frais de mise en relation." },
  { q: "Je veux travailler comme extra : comment faire ?", a: "Remplissez le formulaire de la page « Devenir extra » : métiers, expérience, disponibilités et secteur où vous pouvez travailler. Nous vous contactons quand une mission peut vous correspondre. L’inscription est gratuite et ne garantit pas une mission." },
];

const FAQ = () => (
  <TextPage title="Questions fréquentes">
    <Seo
      title="Questions fréquentes — À Votre Table"
      description="Prix, annulation, entreprises, extras, commission : les réponses aux questions les plus fréquentes sur À Votre Table."
      path="/faq"
    />
    <div className="max-w-[860px]"><Questions items={QUESTIONS} /></div>
  </TextPage>
);

export default FAQ;
