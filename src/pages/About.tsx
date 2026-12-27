import { Link } from "react-router-dom";
import { TextPage } from "@/components/site/SiteLayout";
import Seo from "@/components/Seo";

const About = () => (
  <TextPage title="Recevoir devrait rester un plaisir">
    <Seo
      title="À propos — À Votre Table"
      description="À Votre Table met en relation particuliers et entreprises avec des chefs et traiteurs, et les professionnels avec des extras, à Paris et en Île-de-France."
      path="/a-propos"
    />
    <div className="max-w-[62ch] space-y-6 text-xl">
      <p>Organiser un repas peut vite devenir compliqué : chercher des idées de menu, passer des heures en cuisine, et ne pas profiter de ses invités.</p>
      <p>À Votre Table cherche pour vous le chef ou le traiteur qui convient, chez vous comme au bureau : dîner entre amis, anniversaire, repas de famille, déjeuner d’équipe ou réception de clients.</p>
      <p>Nous aidons aussi les chefs et les traiteurs à compléter leur équipe, en leur trouvant des extras pour leurs prestations.</p>
      <p>Nous pensons que la gastronomie ne devrait pas être réservée aux restaurants.</p>
      <p className="font-serif text-2xl italic">La maison sait recevoir.</p>
    </div>
    <Link to="/#besoin" className="btn-site btn-pourpre mt-10">Décrire mon besoin</Link>
  </TextPage>
);

export default About;
