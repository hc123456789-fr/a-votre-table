import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { EVENEMENTS_ENTREPRISE, FORMULES, OCCASIONS, POSTES, sendRequest, type Profil } from "@/lib/siteRequest";
import { Choice, ConsentAndTrap, Field, LongText, Row, SubmitRow } from "./fields";

const PROFILS: { value: Profil; label: string }[] = [
  { value: "particulier", label: "Particulier" },
  { value: "entreprise", label: "Entreprise" },
  { value: "extra", label: "Chef ou traiteur" },
];

interface RequestFormProps {
  profil: Profil;
  /** When given, visitors can switch profile above the form. */
  onProfilChange?: (p: Profil) => void;
  onExtrasChange?: (n: number) => void;
}

const RequestForm = ({ profil, onProfilChange, onExtrasChange }: RequestFormProps) => {
  const [sent, setSent] = useState(false);
  const today = new Date().toLocaleDateString("en-CA");
  const send = useMutation({ mutationFn: (form: HTMLFormElement) => sendRequest(profil, form), onSuccess: () => setSent(true) });

  if (sent) {
    return (
      <div role="status" className="border-t border-foreground/25 py-10">
        <h3 className="site-h3">Demande bien reçue</h3>
        <p className="mt-3">Nous l’étudions et revenons vers vous par e-mail ou par téléphone.</p>
        <button type="button" onClick={() => { setSent(false); send.reset(); }} className="btn-site mt-6 border border-accent text-accent">Envoyer une autre demande</button>
      </div>
    );
  }

  const extra = profil === "extra";
  const entreprise = profil === "entreprise";

  return (
    <div className="flex flex-col gap-6">
      {onProfilChange && (
        <div role="group" aria-label="Votre situation" className="flex flex-wrap gap-2.5">
          {PROFILS.map((p) => (
            <button
              key={p.value}
              type="button"
              aria-pressed={p.value === profil}
              onClick={() => onProfilChange(p.value)}
              className={`btn-site flex-[1_1_150px] border border-accent ${p.value === profil ? "btn-pourpre" : "bg-card text-accent"}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
      <form
        key={profil}
        onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); send.mutate(e.currentTarget); }}
        className="relative flex flex-col gap-5"
      >
        {extra ? (
          <>
            <Row>
              <Choice label="Poste recherché" name="poste" options={POSTES} required />
              <Field label="Nombre d’extras" name="nombre" type="number" min={1} max={50} defaultValue={1} required onChange={(e) => onExtrasChange?.(Math.max(1, parseInt(e.target.value, 10) || 1))} />
              <Field label="Date de la mission" name="date" type="date" min={today} required />
              <Field label="Heure de début" name="heure" type="time" />
              <Field label="Durée (heures)" name="duree" type="number" min={1} max={24} step={0.5} required />
              <Field label="Ville ou code postal" name="ville" minLength={2} maxLength={100} required />
              <Choice label="Formule souhaitée" name="formule" options={FORMULES} required />
              <Field label="Rémunération (€/heure)" name="remuneration" type="number" min={1} max={500} step={0.5} />
            </Row>
            <LongText label="La mission" name="message" rows={4} maxLength={2000} placeholder="Type d’événement, tâches, tenue, expérience attendue…" />
          </>
        ) : (
          <>
            <Row>
              {entreprise && <Field label="Entreprise" name="entreprise" autoComplete="organization" maxLength={160} required />}
              <Choice label={entreprise ? "Type d’événement" : "Occasion"} name="occasion" options={entreprise ? EVENEMENTS_ENTREPRISE : OCCASIONS} required />
              <Field label="Ville ou code postal" name="ville" minLength={2} maxLength={100} required />
              <Field label="Date" name="date" type="date" min={today} />
              <Field label="Nombre de convives" name="nombre" type="number" min={1} max={500} required />
              <Field label="Budget par personne (€)" name="budget" type="number" min={0} max={100000} />
            </Row>
            <LongText label="Allergies ou régimes" name="allergies" rows={2} maxLength={1000} placeholder="Végétarien, sans gluten, halal, casher…" />
            <LongText label={entreprise ? "Votre événement" : "Vos envies"} name="message" rows={4} maxLength={2000} placeholder={entreprise ? "Déroulé, type de cuisine, équipement sur place, service souhaité…" : "Type de cuisine, ambiance, service souhaité…"} />
          </>
        )}
        <Row>
          <Field label="Votre nom" name="nom" autoComplete="name" minLength={2} maxLength={120} required />
          {extra && <Field label="Entreprise" name="entreprise" autoComplete="organization" maxLength={160} />}
          <Field label={entreprise ? "E-mail professionnel" : "E-mail"} name="email" type="email" autoComplete="email" maxLength={255} required />
          <Field label="Téléphone" name="telephone" type="tel" autoComplete="tel" minLength={6} maxLength={30} required />
        </Row>
        <ConsentAndTrap purpose={extra ? "me recontacter et me proposer des extras" : "me recontacter et me proposer des chefs"} />
        <SubmitRow pending={send.isPending} failed={send.isError} />
      </form>
    </div>
  );
};

export default RequestForm;
