import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ChefHat, Heart, Users } from "lucide-react";

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="max-w-3xl mx-auto">
            <p className="text-sm font-semibold text-accent uppercase tracking-widest mb-3">Notre histoire</p>
            <h1 className="text-4xl lg:text-5xl font-serif font-bold text-foreground tracking-tight">
              À Votre Table, c'est l'idée que chaque repas à la maison peut devenir extraordinaire.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
              On est partis d'un constat simple : recevoir chez soi, c'est génial. Mais entre les courses, 
              la cuisine, le service et la vaisselle… on finit souvent plus stressé que détendu. Et si quelqu'un 
              s'occupait de tout ?
            </p>
            <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
              À Votre Table connecte des particuliers avec des chefs passionnés qui viennent chez vous pour 
              créer une expérience culinaire sur-mesure. Du marché à la dernière assiette, votre chef gère 
              tout. Vous, vous profitez de vos invités.
            </p>
            <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
              Et parce que la restauration, c'est aussi un écosystème de talents, on a créé un espace 
              dédié où les chefs peuvent trouver des extras motivés — étudiants en cuisine, professionnels 
              en recherche de missions — pour les accompagner lors de leurs prestations.
            </p>
          </div>

          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { icon: Heart, title: "Convivialité", desc: "On croit que les meilleurs moments se passent autour d'une table. On veut les rendre accessibles à tous." },
              { icon: ChefHat, title: "Excellence", desc: "Chaque chef est sélectionné pour sa passion, son savoir-faire et sa capacité à créer des moments uniques." },
              { icon: Users, title: "Communauté", desc: "On construit un réseau de professionnels et de passionnés qui partagent les mêmes valeurs." },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-accent/10 rounded-2xl mb-4 text-accent">
                  <item.icon size={26} strokeWidth={1.5} />
                </div>
                <h3 className="text-lg font-serif font-bold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default About;
