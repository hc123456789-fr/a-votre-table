import { useEffect, useState } from "react";

declare global {
  interface Window { Tally?: { loadEmbeds: () => void } }
}

const SCRIPT = "https://tally.so/widgets/embed.js";

/** Formulaire Tally intégré. La hauteur suit le contenu ; Make reçoit la réponse depuis Tally, rien ne passe par le site. */
const TallyForm = ({ formId, title, profil }: { formId: string; title: string; profil?: "Particulier" | "Entreprise" | "Chef ou traiteur" }) => {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const profilQuery = profil ? `profil=${encodeURIComponent(profil)}` : "";

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== "https://tally.so" || typeof e.data !== "string") return;
      if (e.data.includes("Tally.FormLoaded") && e.data.includes(formId)) setLoaded(true);
    };
    window.addEventListener("message", onMessage);

    const load = () => window.Tally?.loadEmbeds();
    const onError = () => setFailed(true);
    let script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT}"]`);
    if (window.Tally) load();
    else {
      if (!script) {
        script = document.createElement("script");
        script.src = SCRIPT;
        script.async = true;
        document.body.appendChild(script);
      }
      script.addEventListener("load", load);
      script.addEventListener("error", onError);
    }
    return () => {
      window.removeEventListener("message", onMessage);
      script?.removeEventListener("load", load);
      script?.removeEventListener("error", onError);
    };
  }, [formId]);

  return (
    <div className="w-full">
      {!loaded && !failed && <p role="status" className="pb-4">Chargement du formulaire…</p>}
      {!failed && (
        <iframe
          data-tally-src={`https://tally.so/embed/${formId}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1${profilQuery ? `&${profilQuery}` : ""}`}
          title={title}
          width="100%"
          height={900}
          className="block w-full border-0"
        />
      )}
      <p className="mt-4 text-base">
        Le formulaire ne s’affiche pas ?{" "}
        <a href={`https://tally.so/r/${formId}${profilQuery ? `?${profilQuery}` : ""}`} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">
          Ouvrez-le dans un nouvel onglet
        </a>.
      </p>
    </div>
  );
};

export default TallyForm;
