import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import SiteLayout from "@/components/site/SiteLayout";
import PageHero from "@/components/site/PageHero";
import Steps from "@/components/site/Steps";
import Questions from "@/components/site/Questions";
import { Boxes, Choice, ConsentAndTrap, Field, LongText, Row, SubmitRow } from "@/components/site/fields";
import Seo from "@/components/Seo";
import { DISPONIBILITES, EXPERIENCES, METIERS, sendRequest } from "@/lib/siteRequest";
import renfort from "@/assets/site/renfort.jpg";

const STEPS = [
  { title: "Présentez-vous", text: "Vos métiers, votre expérience, vos disponibilités et le secteur où vous pouvez travailler." },
  { title: "Nous vous contactons", text: "Quand une mission peut vous correspondre, nous vous donnons la date, le lieu et le poste." },
  { title: "Vous décidez", text: "Vous échangez avec le chef ou le traiteur, puis vous acceptez ou non ses conditions." },
];

const QUESTIONS = [
  { q: "L’inscription est-elle payante ?", a: "Non. La mise en relation est facturée au chef ou au traiteur, jamais à l’extra." },
  { q: "Qui me paie ?", a: "Le chef ou le traiteur, directement, au montant convenu avec vous avant la mission." },
  { q: "Suis-je sûr d’avoir une mission ?", a: "Non. Nous vous contactons quand une demande correspond à vos métiers, à votre secteur et à vos disponibilités." },
  { q: "Dois-je envoyer un CV ?", a: "Ce n’est pas nécessaire pour vous présenter. Si une mission s’y prête, nous vous le demanderons par e-mail." },
];

const CandidateForm = () => {
  const [sent, setSent] = useState(false);
  const send = useMutation({ mutationFn: (form: HTMLFormElement) => sendRequest("candidature", form), onSuccess: () => setSent(true) });

  if (sent) {
    return (
      <div role="status" className="border-t border-foreground/25 py-10">
        <h3 className="site-h3">Candidature bien reçue</h3>
        <p className="mt-3">Nous vous contactons quand une mission peut vous correspondre.</p>
      </div>
    );
  }
  return (
    <form onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); send.mutate(e.currentTarget); }} className="relative flex flex-col gap-6">
      <Boxes label="Vos métiers" name="metiers" options={METIERS} required />
      <Boxes label="Vos disponibilités" name="disponibilites" options={DISPONIBILITES} required />
      <Row>
        <Choice label="Votre expérience" name="experience" options={EXPERIENCES} required />
        <Field label="Secteur où travailler" name="ville" minLength={2} maxLength={100} placeholder="Paris, Hauts-de-Seine…" required />
        <Field label="Votre nom" name="nom" autoComplete="name" minLength={2} maxLength={120} required />
        <Field label="Téléphone" name="telephone" type="tel" autoComplete="tel" minLength={6} maxLength={30} required />
      </Row>
      <Field label="E-mail" name="email" type="email" autoComplete="email" maxLength={255} required />
      <LongText label="Votre parcours" name="message" rows={4} maxLength={2000} placeholder="Les établissements ou événements où vous avez travaillé, vos points forts…" />
      <ConsentAndTrap purpose="étudier ma candidature et me proposer des missions" />
      <SubmitRow pending={send.isPending} failed={send.isError} label="Envoyer ma candidature" />
    </form>
  );
};

const DevenirExtra = () => (
  <SiteLayout>
    <Seo
      title="Devenir extra en cuisine ou en salle à Paris — À Votre Table"
      description="Commis, service, bar ou plonge : présentez-vous et recevez des propositions de missions d’extra à Paris et en Île-de-France. Inscription gratuite."
      path="/devenir-extra"
    />
    <PageHero
      title="Envie de missions en cuisine ou en salle ?"
      text="Rejoignez les équipes de chefs et de traiteurs pour des dîners privés, des réceptions et des événements, à Paris et en Île-de-France."
      image={renfort}
      alt="Un cuisinier tatoué, en bonnet et tablier, travaille sur une planche à découper"
      imagePosition="50% 28%"
    >
      <Link to="/devenir-extra#candidature" className="btn-site btn-creme">Proposer ma candidature</Link>
    </PageHero>

    <Steps heading="Vous vous présentez une fois, nous pensons à vous" steps={STEPS} />

    <section id="candidature" className="fond-creme">
      <div className="site-largeur site-section grid items-start gap-x-24 gap-y-9 lg:grid-cols-2">
        <div>
          <h2 className="site-h2">Votre candidature</h2>
          <p className="site-texte mt-5">L’inscription est gratuite et se fait sans créer de compte.</p>
          <p className="site-texte mt-5">N’indiquez ni numéro de sécurité sociale, ni coordonnées bancaires, ni information sur votre santé.</p>
        </div>
        <CandidateForm />
      </div>
    </section>

    <section className="site-largeur site-section grid items-start gap-x-24 gap-y-9 lg:grid-cols-2">
      <div>
        <h2 className="site-h2">Vos questions</h2>
        <p className="site-texte mt-6">Vous êtes chef ou traiteur et vous cherchez du renfort ? <Link to="/extras" className="font-semibold underline underline-offset-4">Demandez un extra</Link>.</p>
      </div>
      <Questions items={QUESTIONS} />
    </section>
  </SiteLayout>
);

export default DevenirExtra;
