import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Privacy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-6 lg:px-12 max-w-3xl">
          <h1 className="text-4xl font-serif font-bold text-foreground tracking-tight">Politique de confidentialité</h1>
          
          <div className="mt-10 space-y-8 text-sm text-muted-foreground leading-relaxed">
            <section>
              <h2 className="text-lg font-serif font-bold text-foreground mb-3">Collecte des données</h2>
              <p>
                Nous collectons les données que vous nous fournissez volontairement lors de la création de votre compte
                (nom, email, téléphone) ainsi que les données liées à votre utilisation de la plateforme (réservations,
                messages, avis).
              </p>
            </section>

            <section>
              <h2 className="text-lg font-serif font-bold text-foreground mb-3">Utilisation des données</h2>
              <p>Vos données sont utilisées pour :</p>
              <ul className="list-disc pl-5 mt-2 space-y-1">
                <li>Gérer votre compte et vos réservations</li>
                <li>Faciliter la mise en relation entre clients, chefs et extras</li>
                <li>Vous envoyer des notifications liées à vos activités</li>
                <li>Améliorer nos services et votre expérience utilisateur</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-serif font-bold text-foreground mb-3">Demandes de projet sur mesure</h2>
              <p>
                Lorsque vous remplissez le formulaire « Projet sur mesure », nous enregistrons l'occasion, la ville ou le
                code postal, la date souhaitée, le nombre de convives, le budget indicatif, les allergies ou régimes
                alimentaires que vous indiquez, votre message, ainsi que votre nom, votre e-mail et votre téléphone.
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-1">
                <li>Finalité : vous recontacter et vous proposer des chefs adaptés à votre projet.</li>
                <li>Base légale : votre consentement, donné en cochant la case du formulaire. Vous pouvez le retirer à tout moment en nous écrivant.</li>
                <li>Accès : seule l'équipe d'administration d'À Votre Table peut consulter ces demandes.</li>
                <li>Allergies et régimes : ces informations peuvent concerner votre santé ; ne renseignez que ce qui est utile à la préparation du repas.</li>
                <li>Conservation : une demande qui n'aboutit pas à une réservation est supprimée 6 mois après notre dernier échange.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-serif font-bold text-foreground mb-3">Partage des données</h2>
              <p>
                Vos données ne sont jamais vendues à des tiers. Elles peuvent être partagées avec nos prestataires
                techniques (hébergement, paiement) dans le strict cadre de nos services.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-serif font-bold text-foreground mb-3">Vos droits</h2>
              <p>
                Conformément au RGPD, vous disposez d'un droit d'accès, de rectification, de suppression et de portabilité
                de vos données. Vous pouvez exercer ces droits en nous contactant à contact@avotretable.fr.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-serif font-bold text-foreground mb-3">Mesure d'audience</h2>
              <p>
                Nous utilisons la mesure d'audience de Lovable, notre hébergeur. Elle n'utilise aucun cookie, n'enregistre
                rien sur votre appareil, ne conserve pas les adresses IP et ne permet pas de vous identifier. Lovable collecte
                ces données pour nous. <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer" className="underline text-foreground">La politique de confidentialité de Lovable</a> explique comment elle les traite.
              </p>
              <p className="mt-2">
                Elle enregistre les pages visitées, le site d'où vous venez, votre pays, votre navigateur, votre système
                d'exploitation et votre type d'appareil, la durée de visite, la vitesse de chargement des pages, les erreurs,
                ainsi que les boutons et liens sur lesquels vous cliquez. Les données détaillées sont conservées 90 jours et
                les synthèses quotidiennes un an.
              </p>
              <p className="mt-2">
                Nous enregistrons les clics et autres actions pour chaque visiteur, sauf si votre navigateur envoie un signal
                Global Privacy Control. Nous comptons des statistiques de visite de base pour chaque visiteur : pages visitées,
                temps passé sur la page, vitesse des pages et erreurs. Cela n'utilise aucun cookie et ne vous identifie pas.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-serif font-bold text-foreground mb-3">Cookies et stockage dans votre navigateur</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  Notre hébergeur dépose un cookie strictement nécessaire. Il garantit que chaque page chargée provient de la
                  même version du site. Il ne contient aucune information sur vous et expire sous 7 jours.
                </li>
                <li>Lorsque vous êtes connecté, votre session est enregistrée dans votre navigateur pour vous garder connecté.</li>
                <li>
                  Pendant une demande de réservation, le formulaire (date, invités, menu, coordonnées) est gardé dans cet onglet
                  jusqu'à sa fermeture, pour ne pas perdre votre saisie. Aucune donnée de carte bancaire n'y est conservée.
                </li>
                <li>Aucun cookie publicitaire n'est utilisé.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-serif font-bold text-foreground mb-3">Services tiers</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>Stripe traite les paiements : les données de carte sont saisies directement chez Stripe et ne nous sont jamais transmises.</li>
                <li>Google, si vous choisissez « Continuer avec Google », reçoit votre demande de connexion et nous transmet votre nom et votre e-mail.</li>
                <li>Google Fonts fournit les polices du site : votre navigateur les télécharge depuis les serveurs de Google, qui reçoivent alors votre adresse IP.</li>
              </ul>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Privacy;
