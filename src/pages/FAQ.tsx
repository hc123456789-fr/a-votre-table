import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import Seo from "@/components/Seo";

const clientFaqs = [
  {
    q: "Comment ça marche exactement ?",
    a: "Vous choisissez un chef, indiquez votre date et vos préférences, et envoyez une demande. Le chef accepte, vous payez, et il vient chez vous tout préparer. Vous n'avez rien à faire !",
  },
  {
    q: "Combien ça coûte ?",
    a: "Les tarifs varient selon le chef et le menu choisi ; le prix par personne est affiché sur chaque menu. Ce qui est inclus (courses, service, vaisselle…) dépend de chaque chef et est indiqué sur sa fiche.",
  },
  {
    q: "Je peux annuler une réservation ?",
    a: "Oui, chaque chef définit sa politique d'annulation. En général, une annulation plus de 48h avant la prestation est gratuite. Consultez les conditions sur le profil du chef.",
  },
  {
    q: "Le chef fait-il aussi les courses ?",
    a: "Cela dépend du chef : les services complémentaires proposés (courses incluses, service à table, vaisselle…) sont précisés sur sa fiche avant votre demande.",
  },
  {
    q: "Pour combien de personnes ?",
    a: "En général de 2 à 20 personnes, selon le chef. Certains acceptent des groupes plus grands. Précisez le nombre lors de votre demande.",
  },
];

const chefFaqs = [
  {
    q: "Comment devenir chef partenaire ?",
    a: "Créez un compte, sélectionnez le profil « Chef », complétez votre profil avec vos menus et vos documents. Notre équipe vérifie votre profil et vous êtes prêt à recevoir des demandes.",
  },
  {
    q: "Comment trouver des extras ?",
    a: "Depuis votre espace chef, publiez une offre de mission en précisant la date, le lieu, le type de prestation et la rémunération. Les extras postulent et vous choisissez.",
  },
  {
    q: "Quelle commission prend la plateforme ?",
    a: "La commission est transparente et fixée à un pourcentage du montant de chaque prestation. Vous connaissez toujours le montant exact que vous recevrez.",
  },
];

const extraFaqs = [
  {
    q: "C'est quoi un extra ?",
    a: "Un extra, c'est une personne (souvent étudiant ou jeune pro) qui aide un chef lors d'une prestation : mise en place, service, plonge… C'est un super moyen de gagner de l'expérience et de l'argent.",
  },
  {
    q: "Comment postuler à une mission ?",
    a: "Parcourez les offres disponibles, cliquez sur celles qui vous intéressent et postulez en un clic. Le chef vous contactera s'il retient votre profil.",
  },
  {
    q: "Faut-il un diplôme pour être extra ?",
    a: "Non, pas forcément. Certaines missions demandent de l'expérience, d'autres sont ouvertes aux débutants. Chaque annonce précise le niveau requis.",
  },
];

const FAQ = () => {
  return (
    <div className="min-h-screen bg-background">
      <Seo
        title="Questions fréquentes — À Votre Table"
        description="Réservation, paiement, annulation, allergies, déroulé de la soirée : toutes les réponses pour recevoir un chef privé à domicile avec À Votre Table."
        path="/faq"
      />
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-6 lg:px-12 max-w-3xl">
          <p className="eyebrow mb-3 text-center">FAQ</p>
          <h1 className="text-4xl lg:text-5xl font-serif font-bold text-foreground tracking-tight text-center">
            Questions fréquentes
          </h1>
          <p className="mt-4 text-center text-muted-foreground text-base">
            Tout ce que vous devez savoir, en quelques clics.
          </p>

          <div className="mt-14 space-y-10">
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-4">🍽️ Pour les clients</h2>
              <Accordion type="single" collapsible className="space-y-2">
                {clientFaqs.map((faq, i) => (
                  <AccordionItem key={i} value={`client-${i}`} className="bg-card rounded-xl px-5 border border-border">
                    <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline py-4">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground pb-4 leading-relaxed">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>

            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-4">🍳 Pour les chefs</h2>
              <Accordion type="single" collapsible className="space-y-2">
                {chefFaqs.map((faq, i) => (
                  <AccordionItem key={i} value={`chef-${i}`} className="bg-card rounded-xl px-5 border border-border">
                    <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline py-4">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground pb-4 leading-relaxed">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>

            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-4">🎓 Pour les extras</h2>
              <Accordion type="single" collapsible className="space-y-2">
                {extraFaqs.map((faq, i) => (
                  <AccordionItem key={i} value={`extra-${i}`} className="bg-card rounded-xl px-5 border border-border">
                    <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline py-4">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground pb-4 leading-relaxed">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default FAQ;
