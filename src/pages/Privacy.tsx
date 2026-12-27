import { TextPage } from "@/components/site/SiteLayout";
import LegalSection from "@/components/site/LegalSection";
import Seo from "@/components/Seo";

const EMAIL = "avotretable.chefadomicile@gmail.com";

const Privacy = () => (
  <TextPage title="Politique de confidentialité">
    <Seo title="Politique de confidentialité — À Votre Table" description="Quelles données À Votre Table recueille par ses formulaires, pourquoi, et quels sont vos droits." path="/confidentialite" />
    <LegalSection title="Qui est responsable de vos données ?">
      <p>Harry Chelly EI, À Votre Table, 165 rue de Grenelle, 75007 Paris. Pour toute question : <a href={`mailto:${EMAIL}`} className="[overflow-wrap:anywhere]">{EMAIL}</a>.</p>
    </LegalSection>
    <LegalSection title="Quelles données, et pourquoi ?">
      <p>Quand vous remplissez un formulaire, nous enregistrons les informations que vous y indiquez : votre projet, vos coordonnées et votre message. Nous les utilisons uniquement pour répondre à votre demande et vous proposer un chef, un traiteur ou un extra. Les champs facultatifs sont signalés ; les autres sont nécessaires pour vous répondre.</p>
      <p>La base légale est votre consentement, donné en cochant la case du formulaire. Vous pouvez le retirer à tout moment en nous écrivant. Si vous indiquez une allergie ou un régime, limitez-vous à ce qui est utile au repas.</p>
    </LegalSection>
    <LegalSection title="Vous candidatez comme extra ?">
      <p>Nous enregistrons vos coordonnées, vos métiers, votre expérience, vos disponibilités et le secteur où vous pouvez travailler. Ces informations servent uniquement à évaluer votre candidature et à vous proposer des missions. Nous les transmettons à un chef ou à un traiteur seulement pour une mission qui peut vous correspondre.</p>
      <p>Nous gardons votre candidature 2 ans au plus après notre dernier échange, pour vous proposer d’autres missions. Vous pouvez demander sa suppression à tout moment. N’indiquez ni numéro de sécurité sociale, ni coordonnées bancaires, ni information sur votre santé ou votre famille.</p>
    </LegalSection>
    <LegalSection title="Qui reçoit vos données ?">
      <ul>
        <li>Harry Chelly, qui traite les demandes</li>
        <li>Le chef, le traiteur ou l’extra concerné, pour les seules informations utiles à la prestation</li>
        <li>Nos prestataires techniques : Lovable (hébergement, base de données et envoi des e-mails) et Google (messagerie Gmail, polices du site)</li>
      </ul>
      <p>Vos données ne sont jamais vendues.</p>
    </LegalSection>
    <LegalSection title="Vos données sortent-elles de l’Union européenne ?">
      <p>Oui, c’est possible : ces prestataires peuvent traiter des données hors de l’Union européenne, notamment aux États-Unis. Pour Lovable, ces transferts sont encadrés par les clauses contractuelles types de la Commission européenne, incluses dans son <a href="https://lovable.dev/en/data-processing-agreement" target="_blank" rel="noopener noreferrer">accord de traitement des données</a>.</p>
    </LegalSection>
    <LegalSection title="Combien de temps les gardons-nous ?">
      <p>Une demande sans suite est supprimée au plus tard 6 mois après notre dernier échange, dans la base comme dans la messagerie. Vous pouvez demander sa suppression à tout moment. Les documents de facturation sont conservés pendant la durée exigée par la loi.</p>
    </LegalSection>
    <LegalSection title="Quels sont vos droits ?">
      <p>Vous pouvez demander l’accès à vos données, leur correction, leur suppression, leur portabilité ou la limitation de leur utilisation. Écrivez-nous à l’adresse ci-dessus. Vous pouvez aussi adresser une réclamation à la CNIL, sur <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer">cnil.fr</a>.</p>
    </LegalSection>
    <LegalSection title="Mesure d’audience">
      <p>
        Nous utilisons la mesure d'audience de Lovable, notre hébergeur. Elle n'utilise aucun cookie, n'enregistre
        rien sur votre appareil, ne conserve pas les adresses IP et ne permet pas de vous identifier. Lovable collecte
        ces données pour nous. <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer">La politique de confidentialité de Lovable</a> explique comment elle les traite.
      </p>
      <p>
        Elle enregistre les pages visitées, le site d'où vous venez, votre pays, votre navigateur, votre système
        d'exploitation et votre type d'appareil, la durée de visite, la vitesse de chargement des pages, les erreurs,
        ainsi que les boutons et liens sur lesquels vous cliquez. Les données détaillées sont conservées 90 jours et
        les synthèses quotidiennes un an.
      </p>
      <p>
        Nous enregistrons les clics et autres actions pour chaque visiteur, sauf si votre navigateur envoie un signal
        Global Privacy Control. Nous comptons des statistiques de visite de base pour chaque visiteur : pages visitées,
        temps passé sur la page, vitesse des pages et erreurs. Cela n'utilise aucun cookie et ne vous identifie pas.
      </p>
    </LegalSection>
    <LegalSection title="Cookies et polices">
      <p>Notre hébergeur dépose un cookie strictement nécessaire, qui garantit que chaque page provient de la même version du site et expire sous 7 jours. Aucun cookie publicitaire n’est utilisé. Les polices sont téléchargées depuis Google, qui reçoit alors votre adresse IP.</p>
    </LegalSection>
  </TextPage>
);

export default Privacy;
