import { supabase } from "@/integrations/supabase/client";

export type Profil = "particulier" | "entreprise" | "extra";
export type RequestType = Profil | "contact";

export const EVENEMENTS_ENTREPRISE = [
  "Déjeuner d’équipe ou de direction", "Cocktail ou soirée", "Séminaire ou journée de travail",
  "Atelier de cuisine en équipe", "Réception de clients", "Autre",
];
export const OCCASIONS = ["Dîner entre amis", "Anniversaire", "Fête de famille", "Mariage ou réception", "Autre"];
export const POSTES = ["Commis", "Mise en place", "Service en salle", "Bar", "Plonge", "Autre"];
export const FORMULES = ["À l’unité", "Pack, sur demande", "Abonnement, sur demande", "Je ne sais pas encore"];

/** Sends a public form to the `submit-request` backend function, which stores it and emails the team. */
export const sendRequest = async (type: RequestType, form: HTMLFormElement) => {
  const values = Object.fromEntries(new FormData(form).entries());
  const { error } = await supabase.functions.invoke("submit-request", { body: { ...values, type } });
  if (error) throw error;
};
