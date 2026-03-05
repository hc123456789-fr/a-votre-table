import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Legal = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-6 lg:px-12 max-w-3xl">
          <h1 className="text-4xl font-serif font-bold text-foreground tracking-tight">Mentions légales</h1>
          
          <div className="mt-10 space-y-8 text-sm text-muted-foreground leading-relaxed">
            <section>
              <h2 className="text-lg font-serif font-bold text-foreground mb-3">Éditeur du site</h2>
              <p>
                Le site À Votre Table est édité par la société À Votre Table SAS, au capital de 10 000€,
                immatriculée au Registre du Commerce et des Sociétés de Paris.
              </p>
              <p className="mt-2">
                Siège social : Paris, France<br />
                Email : contact@avotretable.fr
              </p>
            </section>

            <section>
              <h2 className="text-lg font-serif font-bold text-foreground mb-3">Hébergement</h2>
              <p>Le site est hébergé par Vercel Inc., San Francisco, Californie, États-Unis.</p>
            </section>

            <section>
              <h2 className="text-lg font-serif font-bold text-foreground mb-3">Propriété intellectuelle</h2>
              <p>
                L'ensemble du contenu de ce site (textes, images, logos, visuels, marques) est protégé par le droit de la
                propriété intellectuelle. Toute reproduction, représentation ou diffusion, totale ou partielle, est interdite
                sans autorisation écrite préalable.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-serif font-bold text-foreground mb-3">Données personnelles</h2>
              <p>
                Les informations collectées sur ce site font l'objet d'un traitement informatique destiné à la gestion des
                comptes utilisateurs et à l'amélioration de nos services. Conformément au RGPD, vous disposez d'un droit
                d'accès, de rectification et de suppression de vos données. Pour exercer ces droits, contactez-nous à
                contact@avotretable.fr.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Legal;
