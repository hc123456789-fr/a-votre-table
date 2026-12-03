import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Seo from "@/components/Seo";

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Seo
        title="À propos — À Votre Table, chefs privés à domicile"
        description="Découvrez À Votre Table : des chefs privés vérifiés qui cuisinent chez vous à Paris et en Île-de-France, pour les dîners entre proches comme pour les événements professionnels."
        path="/a-propos"
      />
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="max-w-3xl mx-auto">
            {/* Section 1 */}
            <p className="eyebrow mb-4">À propos</p>
            <h1 className="text-4xl lg:text-5xl font-serif font-medium text-foreground tracking-tight">
              Recevoir chez soi devrait être un plaisir, pas du stress
            </h1>
            <p className="mt-8 text-lg text-muted-foreground leading-relaxed">
              Organiser un dîner à la maison peut vite devenir compliqué.
            </p>
            <ul className="mt-4 space-y-2 text-lg text-muted-foreground leading-relaxed">
              <li>Chercher des idées de menu.</li>
              <li>Passer des heures en cuisine.</li>
              <li>Ne pas profiter de ses invités.</li>
            </ul>
            <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
              Et souvent, au moment où la soirée commence vraiment… vous êtes déjà fatigué.
            </p>
            <p className="mt-4 text-lg text-foreground font-medium leading-relaxed">
              Pourtant, les plus beaux moments se vivent autour d'une table.
            </p>

            {/* Section 2 */}
            <div className="mt-16">
              <p className="eyebrow mb-3">C'est pour ça que nous avons créé</p>
              <h2 className="text-3xl lg:text-4xl font-serif font-medium text-foreground tracking-tight">
                À Votre Table
              </h2>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
                À Votre Table vous permet de vivre l'expérience d'un chef privé directement chez vous.
              </p>
              <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
                Nous connectons des chefs talentueux avec des particuliers qui souhaitent organiser un dîner unique à domicile.
              </p>
              <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
                Plus besoin de cuisiner.<br />
                Plus besoin de tout organiser.
              </p>
              <p className="mt-4 text-lg text-foreground font-medium leading-relaxed">
                Un chef s'occupe de tout pendant que vous profitez pleinement de votre soirée.
              </p>
            </div>

            {/* Section 3 - Comment ça fonctionne */}
            <div className="mt-16">
              <h2 className="text-3xl lg:text-4xl font-serif font-medium text-foreground tracking-tight">
                Comment ça fonctionne ?
              </h2>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
                Organiser un dîner avec À Votre Table est simple.
              </p>
              <div className="mt-8 space-y-8">
                <div>
                  <h3 className="text-xl font-serif font-medium text-foreground">1. Vous choisissez votre expérience</h3>
                  <p className="mt-2 text-lg text-muted-foreground leading-relaxed">
                    Sélectionnez le type de cuisine ou l'expérience que vous souhaitez.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-serif font-medium text-foreground">2. Nous trouvons le chef idéal</h3>
                  <p className="mt-2 text-lg text-muted-foreground leading-relaxed">
                    Nous vous mettons en relation avec un chef adapté à votre événement.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-serif font-medium text-foreground">3. Le chef s'occupe de tout</h3>
                  <p className="mt-2 text-lg text-muted-foreground leading-relaxed">
                    Courses, préparation, cuisine, service et nettoyage de la cuisine.
                  </p>
                </div>
              </div>
              <p className="mt-8 text-lg text-foreground font-medium leading-relaxed">
                Votre maison se transforme le temps d'une soirée en restaurant privé.
              </p>
            </div>

            {/* Section 4 - Expérience sur mesure */}
            <div className="mt-16">
              <h2 className="text-3xl lg:text-4xl font-serif font-medium text-foreground tracking-tight">
                Une expérience sur mesure
              </h2>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
                Chaque événement est différent.
              </p>
              <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
                Dîner entre amis, anniversaire, repas de famille ou occasion spéciale : nos chefs créent des menus adaptés à votre événement, avec une cuisine basée sur des produits de saison et de qualité.
              </p>
              <p className="mt-4 text-lg text-foreground font-medium leading-relaxed">
                L'objectif est simple : créer un moment mémorable autour de votre table.
              </p>
            </div>

            {/* Section 5 - Notre vision */}
            <div className="mt-16">
              <h2 className="text-3xl lg:text-4xl font-serif font-medium text-foreground tracking-tight">
                Notre vision
              </h2>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
                Nous pensons que la gastronomie ne devrait pas être réservée aux restaurants.
              </p>
              <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
                Avec À Votre Table, nous voulons rendre l'expérience du chef à domicile plus simple, plus accessible et plus conviviale.
              </p>
              <p className="mt-4 text-lg text-foreground font-medium italic leading-relaxed">
                Parce que parfois, les meilleurs restaurants… sont simplement chez vous.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default About;
