import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { Link } from "react-router-dom";

const Label = ({ id, label, required }: { id: string; label: string; required?: boolean }) => (
  <label htmlFor={id} className="champ-label">
    {label}{!required && <span className="font-normal">, facultatif</span>}
  </label>
);

export const Field = ({ label, ...props }: { label: string } & InputHTMLAttributes<HTMLInputElement>) => {
  const id = useId();
  return <div><Label id={id} label={label} required={props.required} /><input id={id} className="champ" {...props} /></div>;
};

export const Choice = ({ label, name, options, required }: { label: string; name: string; options: string[]; required?: boolean }) => {
  const id = useId();
  return (
    <div>
      <Label id={id} label={label} required={required} />
      <select id={id} name={name} required={required} defaultValue="" className="champ">
        <option value="">Choisir</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
};

/** Several choices under one name; when required, at least one box must be ticked. */
export const Boxes = ({ label, name, options, required }: { label: string; name: string; options: string[]; required?: boolean }) => {
  const first = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const missing = Boolean(required) && picked.length === 0;
  useEffect(() => first.current?.setCustomValidity(missing ? "Cochez au moins une case." : ""), [missing]);
  return (
    <fieldset>
      <legend className="champ-label">{label}{!required && <span className="font-normal">, facultatif</span>}</legend>
      <div className="grid gap-x-5 sm:grid-cols-2">
        {options.map((o, i) => (
          <label key={o} className="flex min-h-[44px] cursor-pointer items-center gap-3 text-base">
            <input
              ref={i === 0 ? first : undefined}
              type="checkbox"
              name={name}
              value={o}
              onChange={(e) => setPicked((all) => (e.target.checked ? [...all, o] : all.filter((x) => x !== o)))}
              className="h-5 w-5 shrink-0 accent-[hsl(var(--bordeaux-vif))]"
            />
            {o}
          </label>
        ))}
      </div>
    </fieldset>
  );
};

export const LongText = ({ label, ...props }: { label: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) => {
  const id = useId();
  return <div><Label id={id} label={label} required={props.required} /><textarea id={id} className="champ block" {...props} /></div>;
};

export const Row = ({ children }: { children: ReactNode }) => <div className="grid items-end gap-5 sm:grid-cols-2">{children}</div>;

/** Consent box plus the hidden anti-robot field, shared by every public form. */
export const ConsentAndTrap = ({ purpose }: { purpose: string }) => {
  const id = useId();
  return (
    <>
      <div className="flex items-start gap-3">
        <input id={id} type="checkbox" name="consentement" value="oui" required className="mt-1 h-5 w-5 shrink-0 accent-[hsl(var(--bordeaux-vif))]" />
        <label htmlFor={id} className="text-base">
          J’accepte qu’À Votre Table utilise ces informations pour {purpose}. Voir la{" "}
          <Link to="/confidentialite" className="underline underline-offset-4">politique de confidentialité</Link>.
        </label>
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>Site web<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
    </>
  );
};

export const SubmitRow = ({ pending, failed, label = "Envoyer ma demande" }: { pending: boolean; failed: boolean; label?: string }) => (
  <div>
    <button type="submit" disabled={pending} className="btn-site btn-pourpre disabled:opacity-60">{pending ? "Envoi en cours…" : label}</button>
    {failed && (
      <p role="alert" className="mt-4 text-base font-semibold text-destructive">
        L’envoi n’a pas abouti. Réessayez, ou écrivez-nous à <a className="underline" href="mailto:avotretable.chefadomicile@gmail.com">avotretable.chefadomicile@gmail.com</a>.
      </p>
    )}
  </div>
);
