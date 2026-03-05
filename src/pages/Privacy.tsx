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
              <h2 className="text-lg font-serif font-bold text-foreground mb-3">Cookies</h2>
              <p>
                Ce site utilise des cookies techniques nécessaires à son fonctionnement. Aucun cookie publicitaire ou
                de suivi n'est utilisé sans votre consentement explicite.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Privacy;
