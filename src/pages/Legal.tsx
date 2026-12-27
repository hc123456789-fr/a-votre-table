import { Link } from "react-router-dom";
import { TextPage } from "@/components/site/SiteLayout";
import LegalSection from "@/components/site/LegalSection";
import Seo from "@/components/Seo";

const EMAIL = "avotretable.chefadomicile@gmail.com";

const Legal = () => (
  <TextPage title="Mentions légales">
    <Seo title="Mentions légales — À Votre Table" description="Éditeur, hébergeur et informations légales du site À Votre Table." path="/mentions-legales" />
    <LegalSection title="Éditeur du site">
      <p>Le site À Votre Table est édité par Harry Chelly, entrepreneur individuel (EI), exerçant sous le nom commercial À Votre Table.</p>
      <p>
        Adresse : 165 rue de Grenelle, 75007 Paris<br />
        SIRET : 134 154 947 00011<br />
        Immatriculation&nbsp;: Registre national des entreprises (RNE), n° 134 154 947<br />
        TVA non applicable, art. 293 B du CGI<br />
        E-mail : <a href={`mailto:${EMAIL}`} className="[overflow-wrap:anywhere]">{EMAIL}</a><br />
        Directeur de la publication&nbsp;: Harry Chelly
      </p>
    </LegalSection>
    <LegalSection title="Hébergement">
      <p>Le site est hébergé par Lovable Labs Incorporated, 1 Lincoln St, Boston, MA 02111, États-Unis. Contact : <a href="mailto:support@lovable.dev">support@lovable.dev</a>.</p>
    </LegalSection>
    <LegalSection title="Propriété intellectuelle">
      <p>L’ensemble du contenu de ce site (textes, images, logos, visuels, marques) est protégé par le droit de la propriété intellectuelle. Toute reproduction, représentation ou diffusion, totale ou partielle, est interdite sans autorisation écrite préalable.</p>
    </LegalSection>
    <LegalSection title="Données personnelles">
      <p>Les informations envoyées par les formulaires servent uniquement à répondre à votre demande et à vous proposer un chef, un traiteur ou un extra. Vous pouvez demander à les consulter, les corriger ou les supprimer en écrivant à <a href={`mailto:${EMAIL}`} className="[overflow-wrap:anywhere]">{EMAIL}</a>. Le détail figure dans la <Link to="/confidentialite">politique de confidentialité</Link>.</p>
    </LegalSection>
  </TextPage>
);

export default Legal;
