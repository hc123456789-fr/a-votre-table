import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { TextPage } from "@/components/site/SiteLayout";
import { ConsentAndTrap, Field, LongText, SubmitRow } from "@/components/site/fields";
import Seo from "@/components/Seo";
import { sendRequest } from "@/lib/siteRequest";

const EMAIL = "avotretable.chefadomicile@gmail.com";
const SUJETS: Record<string, { occasion: string; title: string; intro: string; placeholder: string }> = {
  chef: { occasion: "Chef ou traiteur", title: "Proposez vos services", intro: "Chef ou traiteur : présentez votre cuisine et le type de prestations que vous acceptez.", placeholder: "Votre parcours, votre cuisine, vos tarifs, les villes où vous vous déplacez…" },
  extra: { occasion: "Extra", title: "Trouvez des missions", intro: "Présentez-vous : nous vous contactons quand une mission vous correspond.", placeholder: "Les postes que vous connaissez, votre expérience, vos disponibilités…" },
  autre: { occasion: "Question", title: "Contactez-nous", intro: "Une question, une demande particulière ? Écrivez-nous.", placeholder: "Votre message…" },
};

const Contact = () => {
  const [params] = useSearchParams();
  const key = params.get("sujet") ?? "autre";
  const sujet = SUJETS[key] ?? SUJETS.autre;
  const [sent, setSent] = useState(false);
  const send = useMutation({ mutationFn: (form: HTMLFormElement) => sendRequest("contact", form), onSuccess: () => setSent(true) });

  return (
    <TextPage title={sujet.title} intro={sujet.intro}>
      <Seo
        title="Contact — À Votre Table"
        description="Une question, un événement, ou envie de travailler avec nous ? Écrivez à À Votre Table, à Paris et en Île-de-France."
        path="/contact"
      />
      <div className="grid items-start gap-x-24 gap-y-10 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="site-h3">Par e-mail</h2>
          <a href={`mailto:${EMAIL}`} className="mt-3 inline-block break-all py-2 underline underline-offset-4">{EMAIL}</a>
        </div>
        {sent ? (
          <div role="status">
            <h2 className="site-h3">Message bien reçu</h2>
            <p className="mt-3">Nous vous répondons par e-mail.</p>
          </div>
        ) : (
          <form key={key} onSubmit={(e) => { e.preventDefault(); send.mutate(e.currentTarget); }} className="relative flex flex-col gap-5">
            <input type="hidden" name="occasion" value={sujet.occasion} />
            <Field label="Votre nom" name="nom" autoComplete="name" minLength={2} maxLength={120} required />
            <Field label="E-mail" name="email" type="email" autoComplete="email" maxLength={255} required />
            <Field label="Téléphone" name="telephone" type="tel" autoComplete="tel" minLength={6} maxLength={30} />
            <LongText label="Message" name="message" rows={6} maxLength={2000} placeholder={sujet.placeholder} required />
            <ConsentAndTrap purpose="me répondre" />
            <SubmitRow pending={send.isPending} failed={send.isError} label="Envoyer mon message" />
          </form>
        )}
      </div>
    </TextPage>
  );
};

export default Contact;
